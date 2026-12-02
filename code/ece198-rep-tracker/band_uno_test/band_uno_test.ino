// =====================================================================
//  Sensor test for Arduino UNO (no wireless) - ECE 198
//  Uses the SAME rep-counting maths as the real band (motion.h), so you can
//  check the MPU-6050 and the rep logic before you have an ESP32.
//
//  Wiring (MPU-6050 / GY-521 -> UNO):
//     VCC -> 5V      GND -> GND      SDA -> A4      SCL -> A5
//
//  Tools > Serial Monitor at 9600 baud. Type a letter and press Enter:
//     c = calibrate (hold the sensor still)     s = start a new set (reps -> 0)
//  Set PLOT to 1 to watch the angle in Tools > Serial Plotter instead.
// =====================================================================
#include <Wire.h>
#include "motion.h"

#define PLOT 0

const uint8_t  MPU_ADDR  = 0x68;   // 0x69 if AD0 is tied high
const uint32_t SAMPLE_US = 10000;  // 100 Hz

GravityFilter filter;
RepCounter    counter;
Vec3  restUp   = {0, 0, 1};
Vec3  gyroBias = {0, 0, 0};
bool  calibrated = false;
float angleDeg = 0, speedDps = 0;

void mpuWrite(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

bool mpuInit() {
  Wire.begin();
  Wire.setClock(400000);
  Wire.beginTransmission(MPU_ADDR);
  if (Wire.endTransmission() != 0) return false;
  mpuWrite(0x6B, 0x01);  // wake up
  mpuWrite(0x1A, 0x03);  // low-pass filter ~44 Hz
  mpuWrite(0x1B, 0x08);  // gyro  +-500 deg/s
  mpuWrite(0x1C, 0x08);  // accel +-4 g
  delay(50);
  return true;
}

bool mpuRead(Vec3 &acc, Vec3 &gyr) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom(MPU_ADDR, (uint8_t)14) != 14) return false;
  int16_t r[7];
  for (int i = 0; i < 7; i++) {
    uint8_t hi = Wire.read(), lo = Wire.read();
    r[i] = (int16_t)((hi << 8) | lo);
  }
  acc = v3(r[0] / 8192.0f, r[1] / 8192.0f, r[2] / 8192.0f);
  gyr = v3(r[4] / 65.5f, r[5] / 65.5f, r[6] / 65.5f);
  return true;
}

bool calibrate() {
  Serial.println(F("[cal] hold still..."));
  for (int attempt = 0; attempt < 3; attempt++) {
    delay(400);
    Vec3 aSum = {0, 0, 0}, gSum = {0, 0, 0};
    float gMin = 1e9, gMax = -1e9;
    int got = 0;
    for (int i = 0; i < 150; i++) {
      Vec3 a, g;
      if (mpuRead(a, g)) {
        aSum = vadd(aSum, a);
        gSum = vadd(gSum, g);
        float m = vnorm(g);
        if (m < gMin) gMin = m;
        if (m > gMax) gMax = m;
        got++;
      }
      delay(10);
    }
    if (got < 75) continue;
    Vec3 aMean = vscale(aSum, 1.0f / got);
    float aMag = vnorm(aMean);
    if ((gMax - gMin) < 8.0f && aMag > 0.9f && aMag < 1.1f) {
      gyroBias = vscale(gSum, 1.0f / got);
      restUp = vnormalize(aMean);
      filter.reset(aMean);
      Serial.println(F("[cal] OK - now do some reps (tilt ~90 deg and back)"));
      return true;
    }
    Serial.println(F("[cal] moved during calibration, retrying"));
  }
  Serial.println(F("[cal] FAILED - check sensor and keep still"));
  return false;
}

void printFlags(uint8_t f) {
  if (f == 0) { Serial.print(F("GOOD")); return; }
  if (f & F_PARTIAL)  Serial.print(F("range-too-small "));
  if (f & F_TOO_HIGH) Serial.print(F("too-far "));
  if (f & F_TOO_FAST) Serial.print(F("too-fast "));
  if (f & F_TOO_SLOW) Serial.print(F("too-slow "));
}

void setup() {
  Serial.begin(9600);
  Serial.println(F("\nUNO sensor test starting"));
  if (!mpuInit()) {
    Serial.println(F("!! MPU-6050 not found - check wiring (SDA->A4, SCL->A5, VCC->5V)"));
    while (true) delay(1000);
  }
  Serial.println(F("MPU-6050 found"));
  calibrated = calibrate();
  counter.startSet(millis());
}

void loop() {
  static uint32_t lastSampleUs = micros();
  static uint32_t lastPrintMs = 0;

  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'c' || c == 'C') { calibrated = calibrate(); lastSampleUs = micros(); }
    if (c == 's' || c == 'S') { counter.startSet(millis()); Serial.println(F("[set] reps reset to 0")); }
  }

  uint32_t nowUs = micros();
  if (nowUs - lastSampleUs < SAMPLE_US) return;
  float dt = (nowUs - lastSampleUs) * 1e-6f;
  lastSampleUs = nowUs;

  Vec3 a, g;
  if (!mpuRead(a, g)) return;
  g = vadd(g, vscale(gyroBias, -1));
  filter.update(a, g, dt);
  angleDeg = angleBetween(filter.g, restUp);
  speedDps = 0.7f * speedDps + 0.3f * vnorm(g);

  if (counter.update(angleDeg, speedDps, millis())) {
#if !PLOT
    Serial.print(F("[rep "));   Serial.print(counter.reps);
    Serial.print(F("] peak "));  Serial.print(counter.lastPeak, 0);
    Serial.print(F(" deg, "));   Serial.print(counter.lastDurMs / 1000.0f, 1);
    Serial.print(F(" s, "));     Serial.print(counter.lastPeakSpeed, 0);
    Serial.print(F(" deg/s -> ")); printFlags(counter.lastFlags);
    Serial.print(F("   (good "));  Serial.print(counter.goodReps);
    Serial.print(F(" of "));       Serial.print(counter.reps);
    Serial.println(F(")"));
#endif
  }

  if (millis() - lastPrintMs >= (PLOT ? 100 : 1000)) {
    lastPrintMs = millis();
#if PLOT
    Serial.print(F("angle:"));  Serial.print(angleDeg, 1);
    Serial.print(F(" speed:")); Serial.print(speedDps, 0);
    Serial.print(F(" target:")); Serial.println(counter.cfg.targetRom);
#else
    Serial.print(F("angle "));  Serial.print(angleDeg, 0);
    Serial.print(F(" deg, speed ")); Serial.print(speedDps, 0);
    Serial.println(F(" deg/s"));
#endif
  }
}
