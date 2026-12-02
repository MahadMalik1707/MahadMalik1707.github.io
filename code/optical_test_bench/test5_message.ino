// TEST 5: Send a text message over the laser.
// Type a message in the Serial Monitor and press Enter. Each character is sent
// as 8 bits, followed by one checksum byte, and the received text is printed
// one character at a time as it arrives. Type 0 on its own to go back to the menu.
// Uses the same speed as test 4 (100 ms per bit, or whatever test 3 set).

const int MAX_MESSAGE = 60;   // longest message, in characters

void startMessage() {
  Serial.print("Text message test at ");
  Serial.print(demoBitTimeUs / 1000.0);
  Serial.println(" ms per bit.");
  Serial.println("Type a message and press Enter. Type 0 to stop.");

  // Throw away anything left over, such as the Enter after typing 5
  delay(50);
  while (Serial.available()) Serial.read();
}

void messageStep() {
  if (!Serial.available()) return;

  String message = Serial.readStringUntil('\n');
  message.trim();                       // removes the \r and any spaces at the ends
  if (message.length() == 0) return;
  if (message == "0") {
    showMenu();
    return;
  }
  if (message.length() > MAX_MESSAGE) {
    message = message.substring(0, MAX_MESSAGE);
  }

  if (!calibrate()) return;             // measure the on/off levels first

  Serial.print("Sending:  ");
  Serial.println(message);
  Serial.print("Received: ");

  unsigned long start = millis();
  byte sentCheck = 0xA5;                // checksum of what was sent
  byte receivedCheck = 0xA5;            // checksum of what came back
  int wrongChars = 0;

  for (unsigned int i = 0; i < message.length(); i++) {
    byte out = message[i];
    byte in = sendAndReceiveByte(out);  // 8 bits over the laser

    // Show printable characters as they arrive, and '?' for anything else
    if (in >= 32 && in < 127) {
      Serial.write(in);
    } else {
      Serial.write('?');
    }

    if (in != out) wrongChars++;
    sentCheck ^= out;
    receivedCheck ^= in;
  }

  // Send the checksum last, so the receiver can tell whether anything went wrong
  byte checkArrived = sendAndReceiveByte(sentCheck);
  digitalWrite(LASER, LOW);
  bool checksumOK = (checkArrived == receivedCheck);

  float seconds = (millis() - start) / 1000.0;
  Serial.println();
  Serial.print(message.length());
  Serial.print(" characters in ");
  Serial.print(seconds, 1);
  Serial.print(" s (");
  Serial.print(message.length() / seconds, 1);
  Serial.println(" characters per second)");
  Serial.println(checksumOK ? "Checksum OK" : "Checksum FAIL");
  Serial.print("Wrong characters: ");
  Serial.println(wrongChars);
  Serial.println();
  Serial.println("Type another message, or 0 to stop.");
}
