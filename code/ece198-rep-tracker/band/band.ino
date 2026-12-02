// =====================================================================
//  CCCARE Exercise Band  -  ECE 198 Sub-problem 2
//  Board : any ESP32 dev board (ESP32 DevKit V1, ESP32-WROOM, etc.)
//  Sensor: MPU-6050 (3-axis accelerometer + 3-axis gyroscope in one chip)
//
//  Wiring (MPU-6050 -> ESP32 DevKit):
//     VCC -> 3V3      GND -> GND      SDA -> GPIO 21      SCL -> GPIO 22
//
//  What it does, 100 times a second:
//     1. read accel + gyro
//     2. work out the limb angle away from the calibrated rest position
//     3. count reps and judge each one (range of motion, speed, over-extension)
//
//  Two ways to connect - pick one with LINK_MODE below:
//     LINK_TANDEM_APP : Bluetooth straight to the Tandem iPhone app (one band,
//                       one phone). Streams the angle 50x a second in the app's
//                       format; the app counts and judges reps itself.
//     LINK_HUB        : ESP-NOW radio to the hub ESP32, which serves the
//                       class dashboard (many bands, one iPad, over Wi-Fi).
//
//  Calibration: hold the limb still at the START position and press the
//  BOOT button (also happens automatically at power-on). ~2 s.
//
//  Before flashing each band: change BAND_ID so every band is unique.
//  Needs only the "esp32" board package (Arduino IDE > Boards Manager).
// =====================================================================
#include <Arduino.h>
#include <Wire.h>
#include "protocol.h"
#include "motion.h"
#include "tandem_link.h"

// ----------------------------- settings -----------------------------
#define LINK_TANDEM_APP 1
#define LINK_HUB        2
#define LINK_MODE    LINK_TANDEM_APP   // <<< LINK_TANDEM_APP or LINK_HUB

#define BAND_ID      1      // <<< CHANGE FOR EACH BAND (1..30)
#define PIN_SDA      21
#define PIN_SCL      22
#define PIN_BUTTON   0      // BOOT button on most ESP32 dev boards
#define PIN_LED      2      // on-board blue LED on the DevKit V1
#define DEBUG_PLOT   0      // 1 = print angle/speed for Arduino Serial Plotter

const uint32_t SAMPLE_US     = 10000;  // 100 Hz
const uint32_t SEND_EVERY_MS = 100;    // 10 Hz to the hub
const uint8_t  MPU_ADDR      = 0x68;   // 0x69 if AD0 pin is tied high

#define STR2(x) #x
#define STR(x)  STR2(x)

#if LINK_MODE == LINK_HUB
#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#if __has_include(<esp_arduino_version.h>)
#include <esp_arduino_version.h>
#endif
#ifndef ESP_ARDUINO_VERSION_MAJOR
#define ESP_ARDUINO_VERSION_MAJOR 2
#endif
#elif LINK_MODE == LINK_TANDEM_APP
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>
#else
#error "LINK_MODE must be LINK_TANDEM_APP or LINK_HUB"
#endif

// ----------------------------- state -----------------------------
GravityFilter filter;
RepCounter    counter;
Vec3   restUp     = {0, 0, 1};
Vec3   gyroBias   = {0, 0, 0};
bool   calibrated = false;
float  angleDeg   = 0, speedDps = 0;

// ----------------------------- LED -----------------------------
// Non-blocking blinker: ledBlink(3, 150, 150) = three quick flashes.
uint8_t  ledBlinksLeft = 0;
uint16_t ledOnMs = 0, ledOffMs = 0;
uint32_t ledNextMs = 0;
bool     ledIsOn = false;

void ledBlink(uint8_t n, uint16_t onMs, uint16_t offMs) {
  ledBlinksLeft = n;
  ledOnMs = onMs;
  ledOffMs = offMs;
  ledIsOn = false;
  digitalWrite(PIN_LED, LOW);
  ledNextMs = millis();
}

void ledService() {
  if (!ledBlinksLeft && !ledIsOn) return;
  if ((int32_t)(millis() - ledNextMs) < 0) return;
  if (ledIsOn) {
    digitalWrite(PIN_LED, LOW);
    ledIsOn = false;
    ledBlinksLeft--;
    ledNextMs = millis() + ledOffMs;
  } else if (ledBlinksLeft) {
    digitalWrite(PIN_LED, HIGH);
    ledIsOn = true;
    ledNextMs = millis() + ledOnMs;
  }
}

// ----------------------------- MPU-6050 -----------------------------
void mpuWrite(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

bool mpuInit() {
  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(400000);
  Wire.beginTransmission(MPU_ADDR);
  if (Wire.endTransmission() != 0) return false;  // nothing answered
  mpuWrite(0x6B, 0x01);  // wake up, use gyro clock
  mpuWrite(0x1A, 0x03);  // digital low-pass filter ~44 Hz
  mpuWrite(0x1B, 0x08);  // gyro  +-500 deg/s  (65.5 LSB per deg/s)
  mpuWrite(0x1C, 0x08);  // accel +-4 g        (8192 LSB per g)
  delay(50);
  return true;
}

// Returns accel in g and gyro in deg/s (raw, bias not removed).
bool mpuRead(Vec3 &acc, Vec3 &gyr) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom((int)MPU_ADDR, 14) != 14) return false;
  int16_t r[7];
  for (int i = 0; i < 7; i++) r[i] = (int16_t)((Wire.read() << 8) | Wire.read());
  acc = v3(r[0] / 8192.0f, r[1] / 8192.0f, r[2] / 8192.0f);
  gyr = v3(r[4] / 65.5f, r[5] / 65.5f, r[6] / 65.5f);  // r[3] = temperature
  return true;
}

// ----------------------------- calibration -----------------------------
// Hold still ~2 s. Records "rest" direction and the gyro's zero offset.
bool calibrate() {
  Serial.println(F("[cal] hold still at the start position..."));
  for (int attempt = 0; attempt < 3; attempt++) {
    digitalWrite(PIN_LED, HIGH);
    delay(400);
    Vec3 aSum = {0, 0, 0}, gSum = {0, 0, 0};
    float gMin = 1e9, gMax = -1e9;
    const int N = 150;
    int got = 0;
    for (int i = 0; i < N; i++) {
      Vec3 a, g;
      if (mpuRead(a, g)) {
        aSum = vadd(aSum, a);
        gSum = vadd(gSum, g);
        float m = vnorm(g);
        gMin = min(gMin, m);
        gMax = max(gMax, m);
        got++;
      }
      delay(10);
    }
    digitalWrite(PIN_LED, LOW);
    if (got < N / 2) continue;
    Vec3 aMean = vscale(aSum, 1.0f / got);
    float aMag = vnorm(aMean);
    bool still = (gMax - gMin) < 8.0f && aMag > 0.9f && aMag < 1.1f;
    if (!still) {
      Serial.println(F("[cal] moved during calibration, retrying"));
      delay(300);
      continue;
    }
    gyroBias = vscale(gSum, 1.0f / got);
    restUp = vnormalize(aMean);
    filter.reset(aMean);
    Serial.println(F("[cal] OK"));
    return true;
  }
  Serial.println(F("[cal] FAILED - check sensor and keep still"));
  return false;
}

#if LINK_MODE == LINK_TANDEM_APP
// =====================================================================
//  Bluetooth link to the Tandem iPhone app
// =====================================================================
BLECharacteristic *chSamples = nullptr;
volatile bool bleConnected = false, bleJustConnected = false, bleRestartAdv = false;
volatile uint8_t pendingCue = 0;
TandemPlanReceiver planRx;
uint16_t appSeq = 0;
uint8_t  appBuf[2 * TANDEM_RECORD_SIZE];
uint8_t  appBufLen = 0, appDecimate = 0;

class TandemServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer *s) { bleConnected = true; bleJustConnected = true; }
  void onDisconnect(BLEServer *s) { bleConnected = false; bleRestartAdv = true; }
};

class TandemCueCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) {
    if (c->getLength() >= 1) pendingCue = c->getData()[0];
  }
};

class TandemPlanCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) { planRx.onChunk(c->getData(), c->getLength(), millis()); }
};

void linkInit() {
  BLEDevice::init("Tandem Band " STR(BAND_ID));
  BLEDevice::setMTU(185);  // lets the app send the exercise plan in fewer chunks
  BLEServer *server = BLEDevice::createServer();
  server->setCallbacks(new TandemServerCallbacks());
  BLEService *svc = server->createService(TANDEM_SERVICE_UUID);

  chSamples = svc->createCharacteristic(TANDEM_SAMPLES_UUID, BLECharacteristic::PROPERTY_NOTIFY);
  chSamples->addDescriptor(new BLE2902());  // lets the phone turn notifications on

  BLECharacteristic *cue =
      svc->createCharacteristic(TANDEM_CUE_UUID, BLECharacteristic::PROPERTY_WRITE_NR);
  cue->setCallbacks(new TandemCueCallbacks());

  BLECharacteristic *plan =
      svc->createCharacteristic(TANDEM_PLAN_UUID, BLECharacteristic::PROPERTY_WRITE);
  plan->setCallbacks(new TandemPlanCallbacks());

  svc->start();
  BLEAdvertising *adv = BLEDevice::getAdvertising();
  adv->addServiceUUID(TANDEM_SERVICE_UUID);  // the app scans for this service
  adv->setScanResponse(true);
  BLEDevice::startAdvertising();
  Serial.println(F("[ble] advertising as \"Tandem Band " STR(BAND_ID) "\" - open the Tandem app and connect"));
}

// Called at 100 Hz after each sensor reading; sends every 2nd one (50 Hz),
// two records per Bluetooth notification.
void linkOnSample() {
  if (++appDecimate < 2) return;
  appDecimate = 0;
  // trunk = 0 and heart rate = 0: this band has no second IMU or pulse sensor
  tandemEncodeRecord(appBuf + appBufLen, appSeq++, angleDeg, 0.0f, 0);
  appBufLen += TANDEM_RECORD_SIZE;
  if (appBufLen < sizeof(appBuf)) return;
  if (bleConnected && chSamples) {
    chSamples->setValue(appBuf, appBufLen);
    chSamples->notify();
  }
  appBufLen = 0;
}

void showCue(uint8_t cue) {
  switch (cue) {
    case CUE_GOOD_REP:  ledBlink(1, 100, 100); break;  // quick flash
    case CUE_DOSE_DONE: ledBlink(3, 150, 150); break;  // three flashes
    case CUE_END_SET:
    case CUE_EASE_OFF:  ledBlink(2, 500, 250); break;  // two long flashes = stop
    default:            ledBlink(1, 600, 100); break;  // one long flash = correct form
  }
}

void linkService(uint32_t now) {
  if (bleJustConnected) {
    bleJustConnected = false;
    planRx.reset();
    appBufLen = 0;
    counter.startSet(now);
    Serial.println(F("[ble] app connected"));
    ledBlink(2, 80, 80);
  }
  if (bleRestartAdv) {
    bleRestartAdv = false;
    Serial.println(F("[ble] app disconnected - advertising again"));
    delay(100);
    BLEDevice::startAdvertising();
  }
  uint8_t cue = pendingCue;
  if (cue) {
    pendingCue = 0;
    Serial.printf("[ble] cue %u from app\n", cue);
    showCue(cue);
  }
  if (planRx.ready) {
    planRx.ready = false;
    // Keep the band's own counter in step with the plan (first exercise).
    float reps = planRx.number("reps", counter.cfg.targetReps);
    float rom  = planRx.number("targetROM", counter.cfg.targetRom);
    if (reps >= 1 && reps <= 500) counter.cfg.targetReps = (uint16_t)reps;
    if (rom >= 10 && rom <= 180)  counter.cfg.targetRom  = (uint16_t)rom;
    counter.startSet(now);
    Serial.printf("[ble] exercise plan received: %u reps, target %u deg\n",
                  counter.cfg.targetReps, counter.cfg.targetRom);
  }
}

void linkOnRep() {}  // the app judges reps and sends cues back

#else
// =====================================================================
//  ESP-NOW link to the hub (class dashboard)
// =====================================================================
uint8_t configVer = 0, lastCmdSeq = 0, txSeq = 0;
bool    haveCmdSeq = false;

// Commands arrive in the Wi-Fi task; hand them to loop() through this box.
volatile bool cmdPending = false;
CommandPacket pendingCmd;
portMUX_TYPE  cmdMux = portMUX_INITIALIZER_UNLOCKED;

const uint8_t BROADCAST[6] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

#if ESP_ARDUINO_VERSION_MAJOR >= 3
void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
#else
void onRecv(const uint8_t *mac, const uint8_t *data, int len) {
#endif
  if (len != sizeof(CommandPacket)) return;  // ignores other bands' status packets
  const CommandPacket *c = (const CommandPacket *)data;
  if (c->magic != PROTO_MAGIC || c->type != PKT_COMMAND) return;
  if (c->target != BAND_ALL && c->target != BAND_ID) return;
  portENTER_CRITICAL(&cmdMux);
  memcpy(&pendingCmd, c, sizeof(CommandPacket));
  cmdPending = true;
  portEXIT_CRITICAL(&cmdMux);
}

void linkInit() {
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  esp_wifi_set_promiscuous(true);
  esp_wifi_set_channel(ESPNOW_CHANNEL, WIFI_SECOND_CHAN_NONE);
  esp_wifi_set_promiscuous(false);
  if (esp_now_init() != ESP_OK) {
    Serial.println(F("ESP-NOW init failed"));
    return;
  }
  esp_now_register_recv_cb(onRecv);
  esp_now_peer_info_t peer;
  memset(&peer, 0, sizeof(peer));
  memcpy(peer.peer_addr, BROADCAST, 6);
  peer.channel = ESPNOW_CHANNEL;
  peer.ifidx = WIFI_IF_STA;
  peer.encrypt = false;
  esp_now_add_peer(&peer);
  Serial.println(F("[hub] ESP-NOW ready - sending to the hub"));
}

void handleCommand(const CommandPacket &c) {
  if (c.cmd == CMD_CONFIG) {
    counter.cfg.targetReps  = c.targetReps;
    counter.cfg.targetRom   = c.targetRom;
    counter.cfg.minRepMs    = c.minRepMs;
    counter.cfg.maxRepMs    = c.maxRepMs;
    counter.cfg.maxSpeedDps = c.maxSpeedDps;
    if (configVer != c.configVer)
      Serial.printf("[cfg] reps=%u angle=%u tempo=%u-%ums maxSpeed=%u\n", c.targetReps,
                    c.targetRom, c.minRepMs, c.maxRepMs, c.maxSpeedDps);
    configVer = c.configVer;
    return;
  }
  // Calibrate / start-set are sent 3x for reliability: act only once.
  if (haveCmdSeq && c.cmdSeq == lastCmdSeq) return;
  haveCmdSeq = true;
  lastCmdSeq = c.cmdSeq;
  if (c.cmd == CMD_CALIBRATE) {
    calibrated = calibrate();
  } else if (c.cmd == CMD_START_SET) {
    counter.startSet(millis());
    Serial.println(F("[set] started - reps reset to 0"));
  }
}

void sendStatus() {
  uint32_t now = millis();
  StatusPacket p;
  p.magic         = PROTO_MAGIC;
  p.type          = PKT_STATUS;
  p.bandId        = BAND_ID;
  p.seq           = txSeq++;
  p.angle10       = (int16_t)(angleDeg * 10);
  p.speedDps      = (int16_t)speedDps;
  p.reps          = counter.reps;
  p.goodReps      = counter.goodReps;
  p.inRep         = counter.inRep;
  p.liveFlags     = counter.liveFlags(now, calibrated);
  p.lastFlags     = counter.lastFlags;
  p.history       = counter.history;
  p.historyCount  = counter.historyCount;
  p.configVer     = configVer;
  p.lastPeak10    = (int16_t)(counter.lastPeak * 10);
  p.lastDurMs     = (uint16_t)min<uint32_t>(counter.lastDurMs, 65535);
  p.lastPeakSpeed = (int16_t)counter.lastPeakSpeed;
  p.targetReps    = counter.cfg.targetReps;
  p.targetRom     = counter.cfg.targetRom;
  p.uptimeMs      = now;
  esp_now_send(BROADCAST, (const uint8_t *)&p, sizeof(p));
}

void linkOnSample() {}

void linkService(uint32_t now) {
  static uint32_t lastSendMs = 0;
  if (cmdPending) {
    CommandPacket c;
    portENTER_CRITICAL(&cmdMux);
    memcpy(&c, &pendingCmd, sizeof(c));
    cmdPending = false;
    portEXIT_CRITICAL(&cmdMux);
    handleCommand(c);
  }
  if (now - lastSendMs >= SEND_EVERY_MS) {
    lastSendMs = now;
    sendStatus();
  }
}

// Blink on each counted rep: short = good, long = something was wrong.
void linkOnRep() { ledBlink(1, counter.lastFlags ? 600 : 120, 50); }
#endif

// ----------------------------- main -----------------------------
void setup() {
  Serial.begin(9600);  // Serial Monitor must be set to 9600 baud
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  Serial.printf("\nCCCARE band #%d starting\n", BAND_ID);

  if (!mpuInit()) Serial.println(F("!! MPU-6050 not found - check wiring (SDA 21, SCL 22)"));
  calibrated = calibrate();  // assumes the limb is at rest when powered on
  counter.startSet(millis());
  linkInit();
}

void loop() {
  static uint32_t lastSampleUs = micros();
  static uint32_t btnDownMs = 0;

  // 1) messages from the app / hub (calibrating can take a moment)
  bool wasCalibrated = calibrated;
  linkService(millis());
  if (calibrated != wasCalibrated) lastSampleUs = micros();

  // 2) BOOT button = recalibrate (debounced: must be held 50 ms)
  if (digitalRead(PIN_BUTTON) == LOW) {
    if (btnDownMs == 0) btnDownMs = millis();
    else if (millis() - btnDownMs > 50) {
      calibrated = calibrate();
      while (digitalRead(PIN_BUTTON) == LOW) delay(10);
      btnDownMs = 0;
      lastSampleUs = micros();
    }
  } else {
    btnDownMs = 0;
  }

  // 3) sample the sensor at a steady 100 Hz
  uint32_t nowUs = micros();
  if (nowUs - lastSampleUs >= SAMPLE_US) {
    float dt = (nowUs - lastSampleUs) * 1e-6f;
    if (dt > 0.05f) dt = 0.05f;  // after a pause (e.g. calibration) don't over-integrate
    lastSampleUs = nowUs;
    Vec3 a, g;
    if (mpuRead(a, g)) {
      g = vadd(g, vscale(gyroBias, -1));
      filter.update(a, g, dt);
      angleDeg = angleBetween(filter.g, restUp);
      speedDps = 0.7f * speedDps + 0.3f * vnorm(g);  // smoothed
      linkOnSample();
      if (counter.update(angleDeg, speedDps, millis())) {
        Serial.printf("[rep %u] peak %.0f deg, %.1f s, %.0f deg/s, flags 0x%02X\n",
                      counter.reps, counter.lastPeak, counter.lastDurMs / 1000.0f,
                      counter.lastPeakSpeed, counter.lastFlags);
        linkOnRep();
      }
#if DEBUG_PLOT
      static uint8_t div = 0;
      if (++div >= 5) {
        div = 0;
        Serial.printf("angle:%.1f speed:%.0f target:%u\n", angleDeg, speedDps,
                      counter.cfg.targetRom);
      }
#endif
    }
  }
  ledService();
}
