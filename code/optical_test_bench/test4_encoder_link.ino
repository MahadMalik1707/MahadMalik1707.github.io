// TEST 4: Send a rotary encoder's click count over the laser link.
// Turn the knob: each click adds or takes away 1. Press the knob to reset to 0.
// Readable in the Serial Monitor. In Tools > Serial Plotter, "sent" and
// "received" show as two lines that should sit on top of each other.


// ---------- Reading the encoder ----------
// As you turn the knob, the CLK and DT pins switch on and off in a fixed order,
// and the order tells you the direction. This table looks at the last two
// readings and gives +1 (one way), -1 (the other way) or 0 (no movement).
// Contact bounce makes a pin flick back and forth, which gives +1 then -1,
// so the bounce cancels itself out.
const int8_t ENC_TABLE[16] = {0, -1, 1, 0, 1, 0, 0, -1, -1, 0, 0, 1, 0, 1, -1, 0};

byte encState = 0;          // the last two CLK/DT readings, packed into one number
int encSteps = 0;           // the table counts 4 steps for every click

// Steps per click. If the count changes by 2 per click, or only every
// second click, change this to 2.
const int STEPS_PER_CLICK = 4;

void pollEncoder() {
  int now = (digitalRead(ENC_CLK) << 1) | digitalRead(ENC_DT);
  encState = ((encState << 2) | now) & 0x0F;
  encSteps += ENC_TABLE[encState];

  // if (digitalRead(ENC_SW) == LOW) {
  //   encSteps = 0;           // knob pressed: reset the count
  // }
}

int encoderClicks() {
  return encSteps / STEPS_PER_CLICK;
}

// Wait for a number of microseconds while checking the encoder the whole time,
// so no clicks are missed while the laser is busy sending bits.
void waitAndPollEncoder(unsigned long us) {
  unsigned long start = micros();
  while (micros() - start < us) {
    pollEncoder();
  }
}


// ---------- Sending over the laser ----------

int lastGoodValue = 0;      // last value that passed the checksum
int failedFrames = 0;       // how many frames failed the checksum

void startEncoderDemo() {
  Serial.print("Encoder demo at ");
  Serial.print(demoBitTimeUs / 1000.0);
  Serial.println(" ms per bit. Turn the knob, press it to reset. Type 0 to stop.");

  if (!calibrate()) {
    showMenu();
    return;
  }

  // Start the encoder reading from where the knob is now
  encState = (digitalRead(ENC_CLK) << 1) | digitalRead(ENC_DT);
  failedFrames = 0;
}

// Send one bit with the laser and read back what the photoresistor saw
bool sendAndReceiveBit(bool bit) {
  digitalWrite(LASER, bit);
  waitAndPollEncoder(demoBitTimeUs);   // hold the bit for one bit time
  return readBit();
}

// Send 8 bits, most significant bit first, and rebuild the byte that was received
byte sendAndReceiveByte(byte out) {
  byte in = 0;
  for (int i = 7; i >= 0; i--) {
    bool bit = (out >> i) & 1;
    if (sendAndReceiveBit(bit)) {
      in |= (1 << i);
    }
  }
  return in;
}

void encoderFrame() {
  int value = encoderClicks();   // can be negative if you turn it backwards

  // Split the count into two bytes, plus a checksum byte to catch errors.
  // The 0xA5 means a blocked beam (all zeros) fails the check instead of passing.
  byte high = (unsigned int)value >> 8;
  byte low = value & 0xFF;
  byte check = high ^ low ^ 0xA5;

  byte rHigh = sendAndReceiveByte(high);
  byte rLow = sendAndReceiveByte(low);
  byte rCheck = sendAndReceiveByte(check);
  digitalWrite(LASER, LOW);

  if (rCheck == (rHigh ^ rLow ^ 0xA5)) {
    lastGoodValue = (int)(((unsigned int)rHigh << 8) | rLow);
  } else {
    failedFrames++;              // keep showing the last good value
  }

  // "label:value" pairs: readable in the Serial Monitor, graphable in the Serial Plotter
  Serial.print("sent:");
  Serial.print(value);
  Serial.print(",received:");
  Serial.print(lastGoodValue);
  Serial.print(",failed:");
  Serial.println(failedFrames);

  waitAndPollEncoder(200000UL);  // short pause between frames, still counting clicks
}
