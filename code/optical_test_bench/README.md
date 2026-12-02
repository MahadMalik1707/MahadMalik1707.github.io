# Optical Data Link V1 · Test Bench firmware

Arduino sketch for my free-space optical data link (V1): an Arduino Nano switches a KY-008 laser and reads a KY-018 photoresistor module on `A0`. One menu-driven program runs five tests.

**Project write-up with results, schematic and demos: [mahadmalik1707.github.io/optical-link.html](https://mahadmalik1707.github.io/optical-link.html)**

## Files

The Arduino IDE joins every `.ino` in this folder into one program, with each test in its own tab. Only the main tab has `setup()` and `loop()`.

| File | What it does |
|---|---|
| `optical_test_bench.ino` | Pins, shared helpers (`calibrate()`, `readBit()`), the serial menu, `setup()` and `loop()` |
| `test1_plot.ino` | **Test 1:** blinks the laser every 300 ms and streams `laser:` / `sensor:` readings every 10 ms for the Serial Plotter |
| `test2_step_response.ino` | **Test 2:** times the 10%→90% response when the laser turns on and off |
| `test3_bitrate_sweep.ino` | **Test 3:** sends the same 500 pseudo-random bits at 12 speeds (50 ms down to 0.5 ms per bit), counts errors, then sets the demo bit time to double the fastest error-free one |
| `test4_encoder_link.ino` | **Test 4:** reads a KY-040 rotary encoder and sends its count as a 24-bit frame (two bytes + XOR checksum) |
| `test5_message.ino` | **Test 5:** sends a typed text message (up to 60 characters) 8 bits per character, then an XOR checksum byte, and reports speed and errors |

## How to run

1. Open `optical_test_bench.ino` in the Arduino IDE (the other tabs open with it).
2. Board: **Arduino Nano**. On a CH340 clone, select **Processor: ATmega328P (Old Bootloader)**.
3. Upload, then open the Serial Monitor at **115200 baud**.
4. Type a test number and press Enter. Type `0` to stop and return to the menu.

Wiring is listed at the top of `optical_test_bench.ino`.

## Results (from my bench)

- Receiver response: **0.2 ms** to turn on, **~155 ms** to turn off (Test 2). The photoresistor's slow turn-off is the bottleneck.
- Error-free up to **33 bit/s** (30 ms per bit), so the demos run at **60 ms per bit** (Test 3).
- Encoder demo: **0 failed transfers** (Test 4).

Version 2 replaces the photoresistor with a BPW34 photodiode and an MCP6002 transimpedance amplifier.
