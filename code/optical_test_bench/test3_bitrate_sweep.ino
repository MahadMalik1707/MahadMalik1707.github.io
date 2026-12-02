// TEST 3: Find the fastest bit rate Version 1 can manage without errors.
// Sends the same 500 random bits at faster and faster speeds and counts
// how many come out wrong at each speed. Takes about 90 seconds.

const int SWEEP_BITS = 500;

// Bit times to test, in microseconds (50000 us = 50 ms per bit)
const unsigned long sweepBitTimesUs[] = {50000, 30000, 25000, 20000, 15000, 10000, 7000,
                                         5000, 3000, 2000, 1000, 500};
const int SWEEP_STEPS = sizeof(sweepBitTimesUs) / sizeof(sweepBitTimesUs[0]);

void runSweep() {
  Serial.println("Bit-rate sweep: 500 bits at each speed. Type 0 to stop early.");
  Serial.println("bit time (ms)\tbit rate (bit/s)\terrors (of 500)");

  unsigned long fastestGoodUs = 0;   // fastest bit time with 0 errors
  float fastestGoodRate = 0;
  bool failedYet = false;

  for (int t = 0; t < SWEEP_STEPS; t++) {
    if (stopRequested()) {
      Serial.println("Sweep stopped.");
      return;
    }
    if (!calibrate()) return;   // re-measure levels before each speed

    randomSeed(42);    // same bit pattern for every speed, so they're comparable
    int errors = 0;
    unsigned long runStart = micros();

    for (int i = 0; i < SWEEP_BITS; i++) {
      bool bit = random(2);
      digitalWrite(LASER, bit);                 // send the bit
      unsigned long bitStart = micros();
      while (micros() - bitStart < sweepBitTimesUs[t]) {
        // hold the bit for one bit time
      }
      if (readBit() != bit) errors++;           // read it at the end of the bit
    }

    // Measured rate, including the time the code itself takes
    float actualRate = SWEEP_BITS * 1000000.0 / (micros() - runStart);
    digitalWrite(LASER, LOW);

    Serial.print(sweepBitTimesUs[t] / 1000.0);
    Serial.print("\t\t");
    Serial.print(actualRate, 0);
    Serial.print("\t\t\t");
    Serial.println(errors);

    // Track the fastest speed that worked before the first failure
    if (errors == 0 && !failedYet) {
      fastestGoodUs = sweepBitTimesUs[t];
      fastestGoodRate = actualRate;
    }
    if (errors > 0) failedYet = true;
  }

  if (fastestGoodUs > 0) {
    demoBitTimeUs = fastestGoodUs * 2;   // double it for a safety margin
    Serial.print("Baseline: ");
    Serial.print(fastestGoodRate, 0);
    Serial.println(" bit/s with 0 errors in 500 bits.");
    Serial.print("Test 4 will now use ");
    Serial.print(demoBitTimeUs / 1000.0);
    Serial.println(" ms per bit.");
  } else {
    Serial.println("No speed was error-free. Check the aim and the light shield.");
  }
}
