# Muhammad Mahad Malik · Engineering Portfolio

**Live site: [mahadmalik1707.github.io](https://mahadmalik1707.github.io)**

[![Portfolio preview](assets/og-image.png)](https://mahadmalik1707.github.io)

Portfolio of an Honours Electrical Engineering Co-op student at the University of Waterloo: embedded C++, AutoCAD Electrical schematics, 3D-printed enclosures, and the test data behind them.

## Projects

| | Project | Highlights |
|---|---|---|
| P-01 | [Free-Space Optical Data Link](https://mahadmalik1707.github.io/optical-link.html) | Laser-to-photoresistor link on an Arduino Nano. AutoCAD Electrical schematic, five-test C++ suite: error-free up to 33 bit/s, receiver turn-off 155 ms vs 0.2 ms turn-on, 0 failed transfers in the encoder demo. V2 (photodiode + transimpedance amp) in progress. |
| P-02 | [Wearable Exercise Rep Tracker (ECE 198)](https://mahadmalik1707.github.io/rep-tracker.html) | Team of four. ESP32 + MPU-6050 bands with sensor fusion and rep judging, an ESP-NOW hub with its own Wi-Fi, a live instructor dashboard, and a two-part enclosure designed in Autodesk Fusion. Code in [`code/ece198-rep-tracker/`](code/ece198-rep-tracker/). |
| P-03 | [Start/Stop Motor Control Circuit](https://mahadmalik1707.github.io/motor-control.html) | 3-wire conveyor-motor control with seal-in and overload, drawn as an AutoCAD Electrical ladder diagram with catalog parts. |
| P-04 | Circuits & Instrumentation Labs | A Level Physics practicals with Excel curve fitting and uncertainty analysis. |

## What's on the site

- **Interactive AutoCAD schematic:** hover a component to see its pins, wire numbers and job.
- **Oscilloscope-style test displays** drawn from logged serial data, with cursor readouts.
- **Test 5 message demo:** type a message and watch it cross the link 8 bits per character, with the checksum.
- **Firmware:** the full Arduino test bench is in [`code/optical_test_bench/`](code/optical_test_bench/).
- **ECE 198:** an interactive simulation of the band's rep-judging logic, and the real instructor dashboard running in demo mode.
- **Interactive Test 4 demo:** turn a virtual rotary encoder and watch the value cross the beam bit by bit, or replay the real logged run.
- **Scroll-driven "How it works" sequence** for the optical link.
- **3D viewers:** a rotatable model of the V1 bench setup (estimated dimensions) and the ECE 198 enclosure loaded from the Fusion STL exports (open the lid, X-ray view).

## Built with

Plain HTML, CSS and JavaScript, with no framework or build step, hosted on GitHub Pages.
3D views use [three.js](https://threejs.org) (MIT licence, vendored in `assets/vendor/`).

```
index.html          home
projects.html       all projects
optical-link.html   P-01 · rep-tracker.html  P-02 · motor-control.html  P-03
styles.css          shared styles (PCB / schematic theme)
site.js             scroll reveals, typing line, lightbox, lazy module loading
charts.js           oscilloscope displays, bit-rate sweep chart, schematic hotspots
encdemo.js          interactive Test 4 encoder demo
story.js            scroll-driven "How it works" sequence
model3d.js          3D bench model · case3d.js  3D enclosure viewer
assets/             photos, schematics (PDF + PNG), STL models, resume
```

## Contact

[LinkedIn](https://www.linkedin.com/in/mmahad-malik) · [Email](mailto:mmmalik1707@gmail.com) · [Resume (PDF)](assets/Resume.pdf)
