// tandem_link.h - Bluetooth format the Tandem iOS app expects from a band.
// Matches TandemGATT in the app's Tandem/Engine/WearableSource.swift and the
// "Bluetooth profile" section of the app's README. Plain C++ (unit-tested).
//
//   Service  7A1D0001-...
//   Samples  7A1D0002-...  notify    8-byte records, little-endian, 50 Hz:
//                                     [0]=0x01 [1..2]=uint16 seq [3..4]=int16 angle*10
//                                     [5..6]=int16 trunk*10 [7]=uint8 heart rate
//   Cue      7A1D0003-...  write-no-response  1 byte (see TandemCue)
//   Plan     7A1D0004-...  write     2-byte LE length + dose-plan JSON, in chunks
#pragma once
#include <stdint.h>
#include <string.h>
#include <stdlib.h>

#define TANDEM_SERVICE_UUID "7A1D0001-5E2B-4D2B-9C1A-A0E1F0007A1D"
#define TANDEM_SAMPLES_UUID "7A1D0002-5E2B-4D2B-9C1A-A0E1F0007A1D"
#define TANDEM_CUE_UUID     "7A1D0003-5E2B-4D2B-9C1A-A0E1F0007A1D"
#define TANDEM_PLAN_UUID    "7A1D0004-5E2B-4D2B-9C1A-A0E1F0007A1D"

const int   TANDEM_RECORD_SIZE = 8;
const float TANDEM_SAMPLE_HZ   = 50.0f;

// Cue codes sent by the app (enum Cue in the app's Models.swift)
enum TandemCue : uint8_t {
  CUE_GOOD_REP = 1, CUE_SLOW_DOWN = 2, CUE_EASE_OFF = 3, CUE_LIFT_HIGHER = 4,
  CUE_END_SET = 5, CUE_DOSE_DONE = 6, CUE_CHECK_POSTURE = 7, CUE_SMOOTHER = 8
};

inline int16_t tandemClamp16(float v) {
  if (v != v) return 0;  // NaN
  float r = v * 10.0f;
  r += (r >= 0 ? 0.5f : -0.5f);  // round to nearest
  if (r > 32767.0f) return 32767;
  if (r < -32768.0f) return -32768;
  return (int16_t)r;
}

// Writes one 8-byte sample record into out[0..7].
inline void tandemEncodeRecord(uint8_t *out, uint16_t seq, float angleDeg, float trunkDeg,
                               uint8_t heartRate) {
  int16_t a = tandemClamp16(angleDeg);
  int16_t t = tandemClamp16(trunkDeg);
  out[0] = 0x01;
  out[1] = (uint8_t)(seq & 0xFF);
  out[2] = (uint8_t)(seq >> 8);
  out[3] = (uint8_t)((uint16_t)a & 0xFF);
  out[4] = (uint8_t)((uint16_t)a >> 8);
  out[5] = (uint8_t)((uint16_t)t & 0xFF);
  out[6] = (uint8_t)((uint16_t)t >> 8);
  out[7] = heartRate;
}

// Reassembles the dose plan sent in several BLE writes.
// First chunk starts with a 2-byte little-endian total length.
class TandemPlanReceiver {
 public:
  char json[1024];
  bool ready = false;

  TandemPlanReceiver() { json[0] = 0; }

  // Feed one BLE write. nowMs is used to drop a half-finished old transfer.
  void onChunk(const uint8_t *d, size_t n, uint32_t nowMs) {
    bool fresh = expected == 0 || received >= expected || nowMs - lastMs > 2000;
    lastMs = nowMs;
    if (fresh) {
      if (n < 2) return;
      expected = (uint16_t)(d[0] | (d[1] << 8));
      received = 0;
      stored = 0;
      ready = false;
      d += 2;
      n -= 2;
    }
    size_t room = sizeof(json) - 1 - stored;
    size_t take = n < room ? n : room;
    memcpy(json + stored, d, take);
    stored += take;
    json[stored] = 0;
    received += n;
    if (received >= expected) ready = true;
  }

  // Reads the first number after "key": in the JSON, or returns fallback.
  float number(const char *key, float fallback) const {
    char pat[40];
    size_t k = strlen(key);
    if (k + 4 > sizeof(pat)) return fallback;
    pat[0] = '"';
    memcpy(pat + 1, key, k);
    pat[k + 1] = '"';
    pat[k + 2] = ':';
    pat[k + 3] = 0;
    const char *p = strstr(json, pat);
    return p ? (float)atof(p + k + 3) : fallback;
  }

  void reset() { expected = received = stored = 0; ready = false; json[0] = 0; }

 private:
  uint16_t expected = 0;
  size_t received = 0, stored = 0;
  uint32_t lastMs = 0;
};
