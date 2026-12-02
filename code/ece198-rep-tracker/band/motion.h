// motion.h - the movement maths for one band. Plain C++, no Arduino calls,
// so it can be unit-tested on a laptop (see test/test_motion.cpp).
//
//  GravityFilter : fuses gyroscope + accelerometer to know which way "down"
//                  is from the sensor's point of view (complementary filter).
//  angleBetween  : angle between the current "down" and the "down" recorded
//                  at calibration = how far the limb has moved from rest.
//                  This works no matter how the band is strapped on.
//  RepCounter    : turns the angle signal into reps and judges each rep.
#pragma once
#include <math.h>
#include <stdint.h>
#include "protocol.h"

struct Vec3 { float x, y, z; };
inline Vec3  v3(float x, float y, float z) { Vec3 v = {x, y, z}; return v; }
inline Vec3  vadd(Vec3 a, Vec3 b)   { return v3(a.x + b.x, a.y + b.y, a.z + b.z); }
inline Vec3  vscale(Vec3 a, float s){ return v3(a.x * s, a.y * s, a.z * s); }
inline float vdot(Vec3 a, Vec3 b)   { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline Vec3  vcross(Vec3 a, Vec3 b) {
  return v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
}
inline float vnorm(Vec3 a)          { return sqrtf(vdot(a, a)); }
inline Vec3  vnormalize(Vec3 a) {
  float n = vnorm(a);
  return n > 1e-6f ? vscale(a, 1.0f / n) : v3(0, 0, 1);
}

static const float DEG2RAD = 0.017453293f;
static const float RAD2DEG = 57.29578f;

// Angle in degrees between two unit vectors.
inline float angleBetween(Vec3 a, Vec3 b) {
  float d = vdot(a, b);
  if (d > 1.0f) d = 1.0f;
  if (d < -1.0f) d = -1.0f;
  return acosf(d) * RAD2DEG;
}

class GravityFilter {
 public:
  Vec3 g = {0, 0, 1};   // unit "up" vector as seen by the sensor
  float alpha = 0.98f;  // how much to trust the gyro each step (0..1)

  void reset(Vec3 accelG) { g = vnormalize(accelG); }

  // accelG in g, gyroDps in deg/s (bias already removed), dt in seconds
  void update(Vec3 accelG, Vec3 gyroDps, float dt) {
    // A direction fixed in the room, seen from a sensor spinning at w,
    // changes as  dg/dt = g x w.  Integrate the gyro to predict it...
    Vec3 w = vscale(gyroDps, DEG2RAD);
    Vec3 pred = vnormalize(vadd(g, vscale(vcross(g, w), dt)));
    // ...then gently pull toward the accelerometer, but only when the
    // accelerometer is mostly measuring gravity (not a fast swing).
    float an = vnorm(accelG);
    if (an > 0.85f && an < 1.15f) {
      Vec3 meas = vscale(accelG, 1.0f / an);
      g = vnormalize(vadd(vscale(pred, alpha), vscale(meas, 1.0f - alpha)));
    } else {
      g = pred;
    }
  }
};

struct RepConfig {
  uint16_t targetReps  = 10;
  uint16_t targetRom   = 90;    // deg
  uint16_t minRepMs    = 1200;  // see note on duration in RepCounter
  uint16_t maxRepMs    = 6000;
  uint16_t maxSpeedDps = 300;
};

// Rep state machine with hysteresis:
//
//   angle ^          peak
//         |          ____
//  start  |- - - - -/- - \- - - - -   rep starts when angle rises past "start"
//  end    |- - - - / - - -\ - - - -   rep ends when angle falls below "end"
//         |______/          \______
//
// Duration is measured from crossing "start" on the way up to crossing "end"
// on the way down, so it is a little shorter than the full movement.
class RepCounter {
 public:
  RepConfig cfg;
  uint16_t reps = 0, goodReps = 0;
  uint8_t  history = 0, historyCount = 0;
  bool     inRep = false;
  bool     setActive = false;      // true after the instructor starts a set
  uint8_t  lastFlags = 0;
  float    lastPeak = 0, lastPeakSpeed = 0;
  uint32_t lastDurMs = 0;
  uint32_t inactiveMs = 20000;     // no rep for this long = "stopped"

  float startThresh() const { return fmaxf(12.0f, cfg.targetRom * 0.30f); }
  float endThresh()   const { return fmaxf(8.0f,  cfg.targetRom * 0.15f); }

  void startSet(uint32_t now) {
    reps = goodReps = 0;
    history = historyCount = 0;
    inRep = false;
    lastFlags = 0; lastPeak = 0; lastPeakSpeed = 0; lastDurMs = 0;
    setActive = true;
    lastActivityMs = now;
  }

  // Feed one sample. Returns true on the sample where a rep finishes.
  bool update(float angleDeg, float speedDps, uint32_t now) {
    if (!inRep) {
      if (angleDeg > startThresh()) {
        inRep = true;
        repStartMs = now;
        peak = angleDeg;
        peakSpeed = speedDps;
        lastActivityMs = now;
      }
      return false;
    }
    if (angleDeg > peak) peak = angleDeg;
    if (speedDps > peakSpeed) peakSpeed = speedDps;
    if (angleDeg >= endThresh()) return false;

    // Back near rest: the rep is over.
    inRep = false;
    uint32_t dur = now - repStartMs;
    if (dur < 250) return false;  // too short to be a real rep (a bump)

    uint8_t f = 0;
    float tooHighAt = cfg.targetRom + fmaxf(40.0f, cfg.targetRom * 0.25f);  // 90 + 40 = 130 deg limit
    if (peak < cfg.targetRom * 0.85f) f |= F_PARTIAL;
    if (peak > tooHighAt)             f |= F_TOO_HIGH;
    if (dur < cfg.minRepMs || peakSpeed > cfg.maxSpeedDps) f |= F_TOO_FAST;
    if (dur > cfg.maxRepMs)           f |= F_TOO_SLOW;

    reps++;
    if (f == 0) goodReps++;
    history = (uint8_t)((history << 1) | (f == 0 ? 1 : 0));
    if (historyCount < 8) historyCount++;
    lastFlags = f;
    lastPeak = peak;
    lastPeakSpeed = peakSpeed;
    lastDurMs = dur;
    lastActivityMs = now;
    return true;
  }

  // Flags about the person right now (not just the last rep).
  uint8_t liveFlags(uint32_t now, bool calibrated) const {
    uint8_t f = 0;
    if (!calibrated) f |= F_NOT_CAL;
    if (cfg.targetReps > 0) {
      if (reps > cfg.targetReps)       f |= F_OVER_REPS;
      else if (reps == cfg.targetReps) f |= F_DONE;
    }
    if (setActive && !inRep && reps < cfg.targetReps &&
        now - lastActivityMs > inactiveMs)
      f |= F_INACTIVE;
    if (inRep && now - repStartMs > 2UL * cfg.maxRepMs) f |= F_TOO_SLOW;  // stuck
    return f;
  }

 private:
  uint32_t repStartMs = 0, lastActivityMs = 0;
  float peak = 0, peakSpeed = 0;
};
