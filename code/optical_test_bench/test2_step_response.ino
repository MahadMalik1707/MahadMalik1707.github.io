// TEST 2: Measure how fast the photoresistor responds when the laser
// turns on and off. Prints one line every few seconds.

// Switch the laser and time how long the reading takes to get from 10% to 90%
// of the way to its new level. Returns milliseconds, or -1 if it never got there.
float measureResponse(bool turnOn) {
  int from = turnOn ? offLevel : onLevel;
  int to = turnOn ? onLevel : offLevel;

  digitalWrite(LASER, turnOn);
  unsigned long start = micros();
  unsigned long time10 = 0;

  while (micros() - start < 2000000UL) {  // give up after 2 seconds
    // How far the reading has moved, as a percentage.
    // Works whether your module's reading rises or falls when lit.
    long progress = (long)(analogRead(LDR) - from) * 100 / (to - from);
    if (time10 == 0 && progress >= 10) time10 = micros();
    if (progress >= 90) return (micros() - time10) / 1000.0;
  }
  return -1;
}

void responseRound() {
  if (!calibrate()) {
    delay(1000);
    return;
  }

  float onTime = measureResponse(true);    // laser turns on
  delay(1000);                             // let it settle fully
  float offTime = measureResponse(false);  // laser turns off
  delay(1000);

  Serial.print("on level: ");
  Serial.print(onLevel);
  Serial.print("  off level: ");
  Serial.print(offLevel);
  Serial.print("  |  turn-on response: ");
  Serial.print(onTime, 1);
  Serial.print(" ms   turn-off response: ");
  Serial.print(offTime, 1);
  Serial.println(" ms");
}
