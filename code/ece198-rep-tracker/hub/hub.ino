// =====================================================================
//  CCCARE Class Hub  -  ECE 198 Sub-problem 2
//  Board: one ESP32 dev board, plugged into USB power near the instructor.
//
//  - Receives status from every band over ESP-NOW (up to 30 bands)
//  - Runs its own Wi-Fi hotspot so the iPad/tablet can connect (no internet
//    or school Wi-Fi needed)
//  - Serves the instructor dashboard web page and relays instructor
//    commands (exercise settings, calibrate, start set) back to the bands
//
//  iPad: join Wi-Fi "CCCARE-Hub" (password below), open Safari at
//        http://192.168.4.1   (tip: Share > Add to Home Screen)
//
//  Needs only the "esp32" board package. dashboard.h is generated from
//  ../dashboard.html by tools/make_dashboard_header.ps1.
// =====================================================================
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include "protocol.h"
#include "dashboard.h"

#if __has_include(<esp_arduino_version.h>)
#include <esp_arduino_version.h>
#endif
#ifndef ESP_ARDUINO_VERSION_MAJOR
#define ESP_ARDUINO_VERSION_MAJOR 2
#endif

const char *AP_SSID = "CCCARE-Hub";
const char *AP_PASS = "change-me-123";  // at least 8 characters (set your own before flashing)

struct BandSlot {
  StatusPacket pkt;
  uint32_t     lastSeenMs;
  uint32_t     received;
  bool         seen;
};
struct BandConfig {
  uint8_t  ver;  // 0 = never set by instructor (band keeps its defaults)
  uint16_t targetReps, targetRom, minRepMs, maxRepMs, maxSpeedDps;
};

BandSlot   bands[MAX_BAND_ID + 1];
BandConfig configs[MAX_BAND_ID + 1];
portMUX_TYPE bandMux = portMUX_INITIALIZER_UNLOCKED;
uint8_t nextConfigVer = 1, nextCmdSeq = 1;

WebServer server(80);
const uint8_t BROADCAST[6] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

// ----------------------------- radio -----------------------------
#if ESP_ARDUINO_VERSION_MAJOR >= 3
void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
#else
void onRecv(const uint8_t *mac, const uint8_t *data, int len) {
#endif
  if (len != sizeof(StatusPacket)) return;
  const StatusPacket *p = (const StatusPacket *)data;
  if (p->magic != PROTO_MAGIC || p->type != PKT_STATUS) return;
  if (p->bandId < 1 || p->bandId > MAX_BAND_ID) return;
  portENTER_CRITICAL(&bandMux);
  BandSlot &b = bands[p->bandId];
  memcpy(&b.pkt, p, sizeof(StatusPacket));
  b.lastSeenMs = millis();
  b.received++;
  b.seen = true;
  portEXIT_CRITICAL(&bandMux);
}

void sendCommand(uint8_t target, uint8_t cmd, const BandConfig &c, uint8_t seq) {
  CommandPacket p;
  p.magic       = PROTO_MAGIC;
  p.type        = PKT_COMMAND;
  p.target      = target;
  p.cmd         = cmd;
  p.cmdSeq      = seq;
  p.configVer   = c.ver;
  p.targetReps  = c.targetReps;
  p.targetRom   = c.targetRom;
  p.minRepMs    = c.minRepMs;
  p.maxRepMs    = c.maxRepMs;
  p.maxSpeedDps = c.maxSpeedDps;
  esp_now_send(BROADCAST, (const uint8_t *)&p, sizeof(p));
}

// One-shot commands have no acknowledgement, so send them 3 times.
void sendCommandReliable(uint8_t target, uint8_t cmd) {
  uint8_t seq = nextCmdSeq++;
  BandConfig dummy = {0, 0, 0, 0, 0, 0};
  for (int i = 0; i < 3; i++) {
    sendCommand(target, cmd, dummy, seq);
    delay(15);
  }
}

// Bands report which config version they run. If a band rebooted or missed
// a packet, quietly re-send its settings. One band per call to avoid floods.
void syncConfigs() {
  static uint8_t id = 1;
  uint32_t now = millis();
  for (int n = 0; n < MAX_BAND_ID; n++) {
    id = (id % MAX_BAND_ID) + 1;
    BandSlot &b = bands[id];
    if (!b.seen || now - b.lastSeenMs > 3000) continue;
    if (configs[id].ver == 0 || b.pkt.configVer == configs[id].ver) continue;
    sendCommand(id, CMD_CONFIG, configs[id], 0);
    return;
  }
}

// ----------------------------- web -----------------------------
void handleRoot() { server.send_P(200, "text/html", DASHBOARD_HTML); }

void handleData() {
  uint32_t now = millis();
  String out;
  out.reserve(256 + 260 * MAX_BAND_ID);
  out += "{\"t\":";
  out += now;
  out += ",\"bands\":[";
  bool first = true;
  char buf[320];
  for (int id = 1; id <= MAX_BAND_ID; id++) {
    BandSlot b;
    portENTER_CRITICAL(&bandMux);
    memcpy(&b, &bands[id], sizeof(b));
    portEXIT_CRITICAL(&bandMux);
    if (!b.seen) continue;
    const StatusPacket &p = b.pkt;
    snprintf(buf, sizeof(buf),
             "%s{\"id\":%d,\"age\":%lu,\"ang\":%.1f,\"spd\":%d,\"reps\":%u,\"good\":%u,"
             "\"inRep\":%u,\"live\":%u,\"last\":%u,\"hist\":%u,\"hc\":%u,\"pk\":%.1f,"
             "\"dur\":%u,\"pks\":%d,\"tr\":%u,\"rom\":%u,\"cv\":%u,\"want\":%u}",
             first ? "" : ",", id, (unsigned long)(now - b.lastSeenMs), p.angle10 / 10.0f,
             p.speedDps, p.reps, p.goodReps, p.inRep, p.liveFlags, p.lastFlags, p.history,
             p.historyCount, p.lastPeak10 / 10.0f, p.lastDurMs, p.lastPeakSpeed,
             p.targetReps, p.targetRom, p.configVer, configs[id].ver);
    out += buf;
    first = false;
  }
  out += "]}";
  server.sendHeader("Cache-Control", "no-store");
  server.send(200, "application/json", out);
}

// /cmd?c=config|calibrate|start&band=<1..30 or 255>&reps=&rom=&min=&max=&spd=
void handleCmd() {
  String c = server.arg("c");
  int band = server.hasArg("band") ? server.arg("band").toInt() : BAND_ALL;
  if (band != BAND_ALL && (band < 1 || band > MAX_BAND_ID)) {
    server.send(400, "text/plain", "bad band");
    return;
  }
  if (c == "config") {
    BandConfig cfg;
    cfg.ver         = nextConfigVer++;
    if (nextConfigVer == 0) nextConfigVer = 1;  // 0 is reserved
    cfg.targetReps  = constrain(server.arg("reps").toInt(), 1, 500);
    cfg.targetRom   = constrain(server.arg("rom").toInt(), 10, 180);
    cfg.minRepMs    = constrain(server.arg("min").toInt(), 100, 60000);
    cfg.maxRepMs    = constrain(server.arg("max").toInt(), 200, 60000);
    cfg.maxSpeedDps = constrain(server.arg("spd").toInt(), 30, 2000);
    if (band == BAND_ALL) {
      for (int i = 1; i <= MAX_BAND_ID; i++) configs[i] = cfg;
    } else {
      configs[band] = cfg;
    }
    for (int i = 0; i < 2; i++) { sendCommand(band, CMD_CONFIG, cfg, 0); delay(10); }
  } else if (c == "calibrate") {
    sendCommandReliable(band, CMD_CALIBRATE);
  } else if (c == "start") {
    sendCommandReliable(band, CMD_START_SET);
  } else {
    server.send(400, "text/plain", "unknown command");
    return;
  }
  server.send(200, "application/json", "{\"ok\":true}");
}

// ----------------------------- main -----------------------------
void setup() {
  Serial.begin(9600);  // Serial Monitor must be set to 9600 baud
  memset(bands, 0, sizeof(bands));
  memset(configs, 0, sizeof(configs));

  WiFi.mode(WIFI_AP_STA);
  WiFi.softAP(AP_SSID, AP_PASS, ESPNOW_CHANNEL, 0, 4);
  esp_wifi_set_ps(WIFI_PS_NONE);
  Serial.printf("\nHotspot \"%s\" up. Dashboard: http://%s\n", AP_SSID,
                WiFi.softAPIP().toString().c_str());

  if (esp_now_init() != ESP_OK) Serial.println(F("ESP-NOW init failed"));
  esp_now_register_recv_cb(onRecv);
  esp_now_peer_info_t peer;
  memset(&peer, 0, sizeof(peer));
  memcpy(peer.peer_addr, BROADCAST, 6);
  peer.channel = ESPNOW_CHANNEL;
  peer.ifidx = WIFI_IF_AP;
  peer.encrypt = false;
  esp_now_add_peer(&peer);

  server.on("/", handleRoot);
  server.on("/data", handleData);
  server.on("/cmd", handleCmd);
  server.onNotFound(handleRoot);
  server.begin();
}

void loop() {
  server.handleClient();
  static uint32_t lastSync = 0, lastLog = 0;
  if (millis() - lastSync > 200) { lastSync = millis(); syncConfigs(); }
  if (millis() - lastLog > 5000) {
    lastLog = millis();
    int online = 0;
    for (int i = 1; i <= MAX_BAND_ID; i++)
      if (bands[i].seen && millis() - bands[i].lastSeenMs < 3000) online++;
    Serial.printf("bands online: %d, tablets connected: %d\n", online,
                  WiFi.softAPgetStationNum());
  }
}
