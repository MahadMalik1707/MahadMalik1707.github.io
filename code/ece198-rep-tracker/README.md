# ECE 198 · Wearable Exercise Rep Tracker (CCCARE)

Firmware and dashboard for a class exercise monitor: each participant wears an ESP32 + MPU-6050 band that counts reps and judges form, and an ESP32 hub collects every band and serves a live dashboard to the instructor's iPad.

**Project write-up with an interactive rep-logic demo and the live dashboard: [mahadmalik1707.github.io/rep-tracker.html](https://mahadmalik1707.github.io/rep-tracker.html)**

## Folders

| Folder | Board | What it is |
|---|---|---|
| `band/` | ESP32 | One per participant. Reads the MPU-6050 at 100 Hz, fuses gyro + accelerometer to get the limb angle, counts and judges reps, and broadcasts a status packet to the hub 10×/s over ESP-NOW. |
| `hub/` | ESP32 | One per class. Receives up to 30 bands, runs its own Wi-Fi hotspot, serves the dashboard and relays the instructor's settings/calibrate/start-set commands to the bands. |
| `band_uno_test/` | Arduino Uno | Runs the same rep maths with serial output, to test the sensor and logic before the ESP32s were available. |
| `dashboard.html` | browser | The instructor dashboard. `hub/dashboard.h` is the same page embedded in the hub firmware. Open it with `?demo` to run it with 12 simulated bands. |

Shared files: `motion.h` (sensor fusion + `RepCounter`, plain C++) and `protocol.h` (packet formats, identical in every folder).

## How a rep is judged (`motion.h`)

- **Calibrate:** hold still ~2 s to record the rest direction of gravity and the gyro offset.
- **Track:** complementary filter (α = 0.98) on the gravity vector; the limb angle is the angle between current and rest gravity.
- **Count:** a rep starts above max(12°, 30% of target) and ends below max(8°, 15% of target); shorter than 250 ms is ignored.
- **Judge:** range too small (< 85% of target), too far (> target + 40° in `band/`), too fast (< min time or > max deg/s), too slow (> max time).

> Note: `band_uno_test/motion.h` and the dashboard's demo simulator use a +25° over-extension margin; the band firmware uses +40°.

## Running

- **Arduino IDE** with the `esp32` board package. Serial Monitor at **9600** baud.
- `band/band.ino`: set `BAND_ID` (1–30) for each band, and `LINK_MODE` to `LINK_HUB` for use with the hub. The other link mode (`LINK_TANDEM_APP`, with `tandem_link.h`) streams to a teammate's phone app, which isn't included here.
- `hub/hub.ino`: **set your own `AP_PASS`** (the placeholder in this public copy isn't the one used in class). The iPad joins the `CCCARE-Hub` Wi-Fi and opens `http://192.168.4.1`.

Wiring: MPU-6050 VCC → 3V3, GND → GND, SDA → GPIO 21, SCL → GPIO 22 (ESP32); SDA → A4, SCL → A5 (Uno).
