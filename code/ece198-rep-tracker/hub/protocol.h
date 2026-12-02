// protocol.h - wireless message format shared by the bands and the hub.
// !! band/protocol.h and hub/protocol.h MUST stay identical. !!
//
// Transport: ESP-NOW broadcast on a fixed Wi-Fi channel. No pairing / MAC
// addresses needed - each band just has a unique BAND_ID (1..30).
#pragma once
#include <stdint.h>

#define PROTO_MAGIC     0xB7
#define ESPNOW_CHANNEL  1      // hub's Wi-Fi hotspot runs on this channel too
#define BAND_ALL        0xFF   // "target" value meaning every band
#define MAX_BAND_ID     30     // graduate classes can have up to 30 people

enum PacketType : uint8_t { PKT_STATUS = 1, PKT_COMMAND = 2 };
enum CommandType : uint8_t { CMD_CONFIG = 0, CMD_CALIBRATE = 1, CMD_START_SET = 2 };

// Flag bits (used in StatusPacket.liveFlags and .lastFlags)
enum : uint8_t {
  F_PARTIAL   = 1 << 0,  // rep did not reach the target range of motion
  F_TOO_FAST  = 1 << 1,  // rep was faster than allowed / jerky
  F_TOO_SLOW  = 1 << 2,  // rep took too long (or stuck mid-rep)
  F_TOO_HIGH  = 1 << 3,  // went well past the target angle (over-extension)
  F_OVER_REPS = 1 << 4,  // did more reps than prescribed (over-dosing)
  F_INACTIVE  = 1 << 5,  // stopped exercising before finishing the set
  F_NOT_CAL   = 1 << 6,  // band has not been calibrated successfully
  F_DONE      = 1 << 7,  // completed exactly the prescribed reps
};

// Band -> hub, sent 10 times per second.
typedef struct __attribute__((packed)) {
  uint8_t  magic;         // PROTO_MAGIC
  uint8_t  type;          // PKT_STATUS
  uint8_t  bandId;        // 1..MAX_BAND_ID
  uint8_t  seq;           // increments every packet (lets hub spot packet loss)
  int16_t  angle10;       // current limb angle away from rest position, 0.1 deg
  int16_t  speedDps;      // current angular speed, deg/s
  uint16_t reps;          // reps completed this set
  uint16_t goodReps;      // reps with full range of motion and good tempo
  uint8_t  inRep;         // 1 while a rep is in progress
  uint8_t  liveFlags;     // F_* flags describing the band right now
  uint8_t  lastFlags;     // F_* flags of the most recent rep (0 = perfect)
  uint8_t  history;       // last 8 reps, bit0 = newest, 1 = good, 0 = bad
  uint8_t  historyCount;  // how many bits of history are valid (0..8)
  uint8_t  configVer;     // version of the settings the band is using
  int16_t  lastPeak10;    // peak angle of last rep, 0.1 deg
  uint16_t lastDurMs;     // duration of last rep, ms
  int16_t  lastPeakSpeed; // peak angular speed of last rep, deg/s
  uint16_t targetReps;    // settings currently in use (echoed for the dashboard)
  uint16_t targetRom;
  uint32_t uptimeMs;
} StatusPacket;

// Hub -> band(s)
typedef struct __attribute__((packed)) {
  uint8_t  magic;         // PROTO_MAGIC
  uint8_t  type;          // PKT_COMMAND
  uint8_t  target;        // band id or BAND_ALL
  uint8_t  cmd;           // CommandType
  uint8_t  cmdSeq;        // hub repeats each command 3x; bands ignore repeats
  uint8_t  configVer;
  uint16_t targetReps;    // prescribed reps for this set
  uint16_t targetRom;     // target angle (deg) at the top of each rep
  uint16_t minRepMs;      // faster than this = "too fast"
  uint16_t maxRepMs;      // slower than this = "too slow"
  uint16_t maxSpeedDps;   // peak angular speed above this = "too fast / jerky"
} CommandPacket;
