// Charts and encoder replay for the Optical Data Link page.
// All data below is transcribed from the logged serial-monitor output of each test.
(function () {
  const ACCENT = "#e8a75a";
  const AREA = "rgba(232, 167, 90, 0.10)";
  const GOOD = "#3ddc97";
  const SURFACE = "#111b17";
  const NS = "http://www.w3.org/2000/svg";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function colPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    if (h <= 0) return "";
    return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
  }
  function setup(id, H, margin) {
    const host = document.getElementById(id);
    if (!host) return null;
    const W = 1000;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMid meet" }, host);
    const tip = document.createElement("div");
    tip.className = "tooltip";
    host.appendChild(tip);
    const iw = W - margin.l - margin.r, ih = H - margin.t - margin.b;
    const g = el("g", { transform: `translate(${margin.l},${margin.t})` }, svg);
    return { host, svg, tip, g, W, H, iw, ih, margin };
  }
  function showTip(c, html, evt) {
    c.tip.innerHTML = html;
    c.tip.style.opacity = 1;
    const rect = c.host.getBoundingClientRect();
    let x = evt.clientX - rect.left + 14, y = evt.clientY - rect.top - 10;
    const tw = c.tip.offsetWidth;
    if (x + tw > rect.width) x = evt.clientX - rect.left - tw - 14;
    c.tip.style.left = x + "px";
    c.tip.style.top = y + "px";
  }
  function hideTip(c) { c.tip.style.opacity = 0; }
  function yAxis(c, max, ticks, fmt, title) {
    const grid = el("g", { class: "grid" }, c.g);
    const axis = el("g", { class: "axis" }, c.g);
    ticks.forEach((t) => {
      const y = c.ih - (t / max) * c.ih;
      el("line", { x1: 0, x2: c.iw, y1: y, y2: y }, grid);
      el("text", { x: -10, y: y + 4, "text-anchor": "end" }, axis).textContent = fmt(t);
    });
    if (title) el("text", { class: "axis-title", transform: `translate(${-c.margin.l + 14},${c.ih / 2}) rotate(-90)`, "text-anchor": "middle" }, c.g).textContent = title;
  }
  function xTitle(c, text) {
    el("text", { class: "axis-title", x: c.iw / 2, y: c.ih + c.margin.b - 6, "text-anchor": "middle" }, c.g).textContent = text;
  }

  /* ---------- Oscilloscope helper ---------- */
  function scopeScreen(rootId, W, H, divX, divY) {
    const root = document.getElementById(rootId);
    if (!root) return null;
    const screen = root.querySelector(".scope-screen");
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMid meet" }, screen);
    const pad = { l: 14, r: 14, t: 14, b: 14 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const g = el("g", { transform: `translate(${pad.l},${pad.t})` }, svg);
    const dx = iw / divX, dy = ih / divY;
    for (let i = 0; i <= divX * 5; i++) { const x = (i * dx) / 5; if (i % 5) el("line", { class: "g-minor", x1: x, x2: x, y1: 0, y2: ih }, g); }
    for (let j = 0; j <= divY * 5; j++) { const y = (j * dy) / 5; if (j % 5) el("line", { class: "g-minor", x1: 0, x2: iw, y1: y, y2: y }, g); }
    for (let i = 0; i <= divX; i++) el("line", { class: i === divX / 2 ? "g-axis" : "g-major", x1: i * dx, x2: i * dx, y1: 0, y2: ih }, g);
    for (let j = 0; j <= divY; j++) el("line", { class: j === divY / 2 ? "g-axis" : "g-major", x1: 0, x2: iw, y1: j * dy, y2: j * dy }, g);
    for (let i = 0; i <= divX * 5; i++) { const x = (i * dx) / 5; el("line", { class: "tick", x1: x, x2: x, y1: ih / 2 - 4, y2: ih / 2 + 4 }, g); }
    for (let j = 0; j <= divY * 5; j++) { const y = (j * dy) / 5; el("line", { class: "tick", x1: iw / 2 - 4, x2: iw / 2 + 4, y1: y, y2: y }, g); }
    return { root, svg, g, iw, ih, cur: root.querySelector(".cur b") };
  }
  function drawIn(path, root) {
    const len = path.getTotalLength();
    path.classList.add("trace-draw");
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = reduce ? 0 : len;
    root.addEventListener("revealed", () => { path.style.strokeDashoffset = 0; });
    if (root.classList.contains("in")) path.style.strokeDashoffset = 0;
  }

  /* ---------- Test 1: live readings on a scope ---------- */
  const offRise1 = [273, 427, 536, 605, 662, 707, 743, 770, 790, 811, 826, 842, 853, 861, 871, 880, 884, 893, 898, 903, 907, 911, 916, 919, 923, 924, 927, 929, 933];
  const onLevel = [26].concat(Array(26).fill(24));
  const offRise2 = [88, 309];
  const live = [];
  offRise1.forEach((v) => live.push({ laser: 0, v }));
  onLevel.forEach((v) => live.push({ laser: 1, v }));
  offRise2.forEach((v) => live.push({ laser: 0, v }));
  const SPAN_MS = 587; // 22:18:26.303 -> 22:18:26.890

  (function () {
    const s = scopeScreen("scope-live", 1000, 420, 10, 8);
    if (!s) return;
    const n = live.length, dt = SPAN_MS / (n - 1);
    const x = (i) => (i / (n - 1)) * s.iw;
    const y1 = (v) => s.ih - (v / 1024) * s.ih;              // CH1: 128 counts/div over 8 div
    const y2 = (on) => (on ? s.ih * 0.12 : s.ih * 0.3);       // CH2: digital trace near top
    // CH2 laser (square wave, steps between samples)
    let d2 = `M0,${y2(live[0].laser)}`;
    live.forEach((p, i) => { if (i) { const xm = (x(i - 1) + x(i)) / 2; d2 += ` H${xm} V${y2(p.laser)}`; } });
    d2 += ` H${s.iw}`;
    const t2 = el("path", { class: "tr2", d: d2 }, s.g);
    // CH1 sensor
    const d1 = live.map((p, i) => `${i ? "L" : "M"}${x(i)},${y1(p.v)}`).join(" ");
    const t1 = el("path", { class: "tr1", d: d1 }, s.g);
    drawIn(t2, s.root); drawIn(t1, s.root);
    // channel markers on the left edge
    el("text", { class: "s-lbl", x: 6, y: y1(0) - 6 }, s.g).textContent = "1 ▸";
    el("text", { class: "s-lbl", x: 6, y: y2(0) + 16 }, s.g).textContent = "2 ▸";
    // annotations
    const iOn = offRise1.length;
    el("line", { class: "ann-line", x1: x(iOn) + 4, x2: x(iOn) + 40, y1: y1(24) - 4, y2: y1(24) - 40 }, s.g);
    el("text", { class: "ann-s", x: x(iOn) + 44, y: y1(24) - 44 }, s.g).textContent = "laser on: falls to 24 in 1 sample";
    el("line", { class: "ann-line", x1: x(6), x2: x(9), y1: y1(707) + 6, y2: y1(560) }, s.g);
    el("text", { class: "ann-s", x: x(9) + 4, y: y1(560) + 14 }, s.g).textContent = "laser off: slow climb (~290 ms)";
    // cursor
    const cl = el("line", { class: "cursor-l", y1: 0, y2: s.ih }, s.g);
    const mk = el("circle", { class: "mark", r: 4.5, opacity: 0 }, s.g);
    const hit = el("rect", { x: 0, y: 0, width: s.iw, height: s.ih, fill: "transparent" }, s.g);
    hit.addEventListener("mousemove", (evt) => {
      const pt = s.svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
      const loc = pt.matrixTransform(s.g.getScreenCTM().inverse());
      const i = Math.max(0, Math.min(n - 1, Math.round((loc.x / s.iw) * (n - 1))));
      cl.setAttribute("x1", x(i)); cl.setAttribute("x2", x(i)); cl.style.opacity = 0.8;
      mk.setAttribute("cx", x(i)); mk.setAttribute("cy", y1(live[i].v)); mk.setAttribute("opacity", 1);
      s.cur.textContent = `t≈${Math.round(i * dt)} ms · CH1 ${live[i].v} · CH2 ${live[i].laser ? "ON" : "OFF"}`;
    });
    hit.addEventListener("mouseleave", () => { cl.style.opacity = 0; mk.setAttribute("opacity", 0); s.cur.textContent = "—"; });
  })();

  /* ---------- Test 2: response timing as a scope trend ---------- */
  const offTimes = [161.5, 159.5, 158.9, 156.4, 157.6, 157.0, 155.6, 155.3, 156.6, 156.0, 155.1, 155.0, 153.5, 153.8, 153.1, 153.4, 154.3, 154.3, 152.5, 151.5, 151.8, 149.3, 151.1, 153.0];
  const onLv = [25, 25, 25, 26, 26, 26, 26, 26, 26, 26, 25, 26, 26, 26, 26, 36, 33, 29, 27, 27, 27, 27, 27, 27];
  const offLv = [975, 977, 978, 978, 979, 979, 979, 980, 980, 980, 980, 980, 980, 980, 980, 980, 981, 981, 981, 981, 981, 980, 980, 981];

  (function () {
    const s = scopeScreen("scope-response", 1000, 360, 12, 8);
    if (!s) return;
    const n = offTimes.length, max = 200; // 25 ms/div x 8 div
    const x = (i) => ((i + 0.5) / n) * s.iw;
    const y = (v) => s.ih - (v / max) * s.ih;
    const d = offTimes.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
    const t = el("path", { class: "tr1", d }, s.g);
    drawIn(t, s.root);
    offTimes.forEach((v, i) => {
      const c = el("circle", { class: "pt", cx: x(i), cy: y(v), r: 3.5 }, s.g);
      c.style.transitionDelay = (0.2 + i * 0.06) + "s";
    });
    // turn-on level (0.2 ms) along the bottom, essentially zero at this scale
    const on = el("path", { class: "tr2", d: `M${x(0)},${y(0.2)} H${x(n - 1)}` }, s.g);
    drawIn(on, s.root);
    el("text", { class: "s-lbl", x: 6, y: y(0) - 8 }, s.g).textContent = "2 ▸ turn-on 0.2 ms";
    el("text", { class: "s-lbl", x: 6, y: y(150) - 46 }, s.g).textContent = "1 ▸ turn-off";
    el("text", { class: "s-lbl", x: s.iw - 6, y: y(150) + 15, "text-anchor": "end" }, s.g).textContent = "150 ms";
    el("text", { class: "s-lbl", x: s.iw - 6, y: y(100) + 15, "text-anchor": "end" }, s.g).textContent = "100 ms";
    el("text", { class: "s-lbl", x: s.iw - 6, y: y(50) + 15, "text-anchor": "end" }, s.g).textContent = "50 ms";
    const cl = el("line", { class: "cursor-l", y1: 0, y2: s.ih }, s.g);
    const mk = el("circle", { class: "mark", r: 5.5, opacity: 0 }, s.g);
    const hit = el("rect", { x: 0, y: 0, width: s.iw, height: s.ih, fill: "transparent" }, s.g);
    hit.addEventListener("mousemove", (evt) => {
      const pt = s.svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
      const loc = pt.matrixTransform(s.g.getScreenCTM().inverse());
      const i = Math.max(0, Math.min(n - 1, Math.floor((loc.x / s.iw) * n)));
      cl.setAttribute("x1", x(i)); cl.setAttribute("x2", x(i)); cl.style.opacity = 0.8;
      mk.setAttribute("cx", x(i)); mk.setAttribute("cy", y(offTimes[i])); mk.setAttribute("opacity", 1);
      s.cur.textContent = `trial ${i + 1} · off ${offTimes[i].toFixed(1)} ms · on 0.2 ms · ADC ${onLv[i]}/${offLv[i]}`;
    });
    hit.addEventListener("mouseleave", () => { cl.style.opacity = 0; mk.setAttribute("opacity", 0); s.cur.textContent = "—"; });
  })();

  /* ---------- Interactive schematic ---------- */
  const PARTS = {
    A101: { name: "Arduino Nano", part: "Nano Type-C · ATmega328P", job: "The controller. It reads the encoder, switches the laser to send each bit, samples the photoresistor with its 10-bit ADC, decodes the bits and prints the results over USB serial.",
      pins: [["5V", "100", "+5 V rail to ENC101 and PE106"], ["GND", "100A", "ground rail"], ["D2", "101", "ENC101 CLK"], ["D4", "102", "ENC101 DT"], ["D5", "103", "ENC101 SW"], ["D3", "104", "LSR104 signal"], ["A0", "106", "PE106 signal (ADC)"]] },
    ENC101: { name: "Rotary encoder", part: "KY-040", job: "The data source. Turning the knob changes the position value that gets sent across the beam; pressing it resets the count to zero.",
      pins: [["+", "100", "+5 V"], ["GND", "100A", "ground"], ["CLK", "101", "Nano D2"], ["DT", "102", "Nano D4"], ["SW", "103", "Nano D5 (push button)"]] },
    LSR104: { name: "Laser diode module", part: "KY-008", job: "The transmitter. The Nano switches it on and off from D3 to send each bit as light.",
      pins: [["S", "104", "Nano D3"], ["−", "100A", "ground"]] },
    PE106: { name: "Photoresistor module", part: "KY-018 (LDR)", job: "The receiver. Its output voltage changes with light and is read on A0: about 25 when the beam hits it, about 980 in the dark. Its slow turn-off (~155 ms) is what limits the V1 bit rate.",
      pins: [["+", "100", "+5 V"], ["−", "100A", "ground"], ["S", "106", "Nano A0"]] },
    R100: { name: "Wire 100: +5 V rail", part: "Net 100", job: "The positive supply rail, fed from the Nano's 5 V pin. I measured it slightly under 5 V, which explained a gap between my calculated and measured voltages.",
      pins: [["A101", "5V", "source"], ["ENC101", "+", "load"], ["PE106", "+", "load"]] },
    R100A: { name: "Wire 100A: ground rail", part: "Net 100A", job: "The common ground return shared by every module.",
      pins: [["A101", "GND", ""], ["ENC101", "GND", ""], ["LSR104", "−", ""], ["PE106", "−", ""]] },
  };
  (function () {
    const stage = document.querySelector(".schem-stage");
    const panel = document.getElementById("schem-panel");
    if (!stage || !panel) return;
    const hint = '<p class="hint"><i></i>Hover or tap a component on the drawing (or a rail) to inspect it.</p>';
    panel.innerHTML = hint;
    const spots = stage.querySelectorAll(".hs");
    let locked = null;
    function show(key) {
      const p = PARTS[key];
      spots.forEach((b) => b.classList.toggle("on", b.dataset.part === key));
      stage.classList.add("dim");
      document.querySelectorAll("tr[data-tag]").forEach((r) => r.classList.toggle("hit", r.dataset.tag === key));
      const isRail = key.startsWith("R");
      const pins = p.pins.map(([a, b, c], i) =>
        `<span class="sp-pin" style="animation-delay:${i * 0.04}s">${isRail ? `<b>${a}</b>.${b}` : `<b>${a}</b> → wire ${b}`}${c ? ` <span>· ${c}</span>` : ""}</span>`).join("");
      panel.innerHTML = `<div class="sp-head"><span class="ref">${isRail ? key.slice(1) : key}</span><strong>${p.name}</strong><span class="part">${p.part}</span></div>
        <p class="sp-job">${p.job}</p><div class="sp-pins">${pins}</div>`;
    }
    function clear() {
      spots.forEach((b) => b.classList.remove("on"));
      stage.classList.remove("dim");
      document.querySelectorAll("tr[data-tag]").forEach((r) => r.classList.remove("hit"));
      panel.innerHTML = hint;
    }
    spots.forEach((b) => {
      b.addEventListener("mouseenter", () => show(b.dataset.part));
      b.addEventListener("focus", () => show(b.dataset.part));
      b.addEventListener("mouseleave", () => (locked ? show(locked) : clear()));
      b.addEventListener("blur", () => (locked ? show(locked) : clear()));
      b.addEventListener("click", () => { locked = locked === b.dataset.part ? null : b.dataset.part; locked ? show(locked) : clear(); });
    });
    document.querySelectorAll("tr[data-tag]").forEach((r) => {
      r.addEventListener("mouseenter", () => show(r.dataset.tag));
      r.addEventListener("mouseleave", () => (locked ? show(locked) : clear()));
    });
  })();

  /* ---------- Test 3: bit-rate sweep (columns) ---------- */
  const sweep = [
    [50.0, 20, 0], [30.0, 33, 0], [25.0, 40, 127], [20.0, 49, 127], [15.0, 66, 127], [10.0, 98, 190],
    [7.0, 139, 217], [5.0, 192, 233], [3.0, 312, 247], [2.0, 454, 247], [1.0, 829, 247], [0.5, 1419, 247]
  ];
  (function () {
    const c = setup("chart-sweep", 330, { t: 26, r: 20, b: 48, l: 64 });
    if (!c) return;
    const n = sweep.length, max = 60;
    const band = c.iw / n, w = Math.min(24, band - 2);
    yAxis(c, max, [0, 15, 30, 45, 60], (v) => v + "%", "Bit errors");
    const y50 = c.ih - (50 / max) * c.ih;
    el("line", { class: "ann", x1: 0, x2: c.iw, y1: y50, y2: y50, stroke: "#93a59d", "stroke-width": 1, "stroke-dasharray": "5 4" }, c.g);
    el("text", { class: "ann", x: 4, y: y50 - 6 }, c.g).textContent = "50% = random guessing";
    const ax = el("g", { class: "axis" }, c.g);
    sweep.forEach(([ms, bps, err], i) => {
      const pct = (err / 500) * 100;
      const h = (pct / max) * c.ih, bx = i * band + (band - w) / 2, cx = bx + w / 2;
      let mark;
      if (err === 0) {
        mark = el("circle", { class: "dot0", cx, cy: c.ih, r: 5, fill: GOOD, stroke: SURFACE, "stroke-width": 2 }, c.g);
        el("text", { class: "ann", x: cx, y: c.ih - 12, "text-anchor": "middle" }, c.g).textContent = "0";
      } else {
        mark = el("path", { class: "bar", d: colPath(bx, c.ih - h, w, h, 4), fill: ACCENT }, c.g);
        mark.style.transitionDelay = i * 0.06 + "s";
      }
      el("text", { x: cx, y: c.ih + 18, "text-anchor": "middle" }, ax).textContent = bps;
      const hit = el("rect", { x: i * band, y: 0, width: band, height: c.ih + 24, fill: "transparent" }, c.g);
      hit.addEventListener("mousemove", (evt) => {
        mark.style.opacity = 0.7;
        showTip(c, `<span class="k">bit time</span> ${ms.toFixed(2)} ms<br><span class="k">bit rate</span> ${bps} bit/s<br><span class="k">errors  </span> ${err}/500 (${pct.toFixed(1)}%)`, evt);
      });
      hit.addEventListener("mouseleave", () => { mark.style.opacity = 1; hideTip(c); });
    });
    const bx = band + band / 2;
    const ann = el("text", { class: "ann", x: bx, y: c.ih - 48, "text-anchor": "middle" }, c.g);
    el("tspan", { x: bx, dy: 0 }, ann).textContent = "fastest";
    el("tspan", { x: bx, dy: 14 }, ann).textContent = "error-free";
    xTitle(c, "Bit rate (bit/s), slow → fast");
  })();

  /* ---------- Test 4: encoder replay (serial-monitor style) ---------- */
  const log = [
    ["22:26:15.734", 0], ["22:26:17.394", 0], ["22:26:19.023", 1], ["22:26:20.668", 2], ["22:26:22.335", 2],
    ["22:26:24.002", 4], ["22:26:25.619", 5], ["22:26:27.285", 7], ["22:26:28.909", 10], ["22:26:30.566", 12],
    ["22:26:32.223", 12], ["22:26:33.825", 14], ["22:26:35.498", 15], ["22:26:37.114", 14], ["22:26:38.780", 11],
    ["22:26:40.434", 7], ["22:26:42.048", 6], ["22:26:43.730", 5], ["22:26:45.336", 3], ["22:26:46.981", 1],
    ["22:26:48.667", 0], ["22:26:50.290", -1], ["22:26:51.957", -2], ["22:26:53.560", -3], ["22:26:55.248", -5],
    ["22:26:56.866", -5], ["22:26:58.518", -6], ["22:27:00.137", -6], ["22:27:01.804", -6], ["22:27:03.428", -3],
    ["22:27:05.099", 0]
  ];
  (function () {
    const root = document.getElementById("replay");
    if (!root) return;
    const sentEl = root.querySelector("#rp-sent"), recvEl = root.querySelector("#rp-recv");
    const recvBox = recvEl.closest(".replay-box");
    const bits = root.querySelector("#rp-bits"), serial = root.querySelector("#rp-serial");
    const countEl = root.querySelector("#rp-count"), btn = root.querySelector("#rp-btn"), restart = root.querySelector("#rp-restart");
    const STEP = 1100, FLIGHT = 900; // ~1.5x real time (log interval is ~1.65 s)
    let i = 0, timer = null, playing = false, started = false;
    const pending = [];

    function addLine(t, v) {
      const d = document.createElement("div");
      d.innerHTML = `<span class="t">${t} -></span> sent:${v},received:${v},failed:<span class="okv">0</span>`;
      serial.appendChild(d);
      while (serial.children.length > 9) serial.removeChild(serial.firstChild);
    }
    function step() {
      const [t, v] = log[i];
      sentEl.textContent = v;
      recvEl.textContent = "…";
      recvEl.classList.add("wait");
      recvBox.classList.remove("flash");
      if (!reduce) {
        for (let k = 0; k < 4; k++) {
          const b = document.createElement("div");
          b.className = "beam-bit";
          b.style.animationDelay = k * 70 + "ms";
          b.addEventListener("animationend", () => b.remove());
          bits.appendChild(b);
        }
      }
      const id = setTimeout(() => {
        recvEl.textContent = v;
        recvEl.classList.remove("wait");
        recvBox.classList.add("flash");
        addLine(t, v);
        countEl.textContent = (i === 0 ? log.length : i);
      }, reduce ? 0 : FLIGHT);
      pending.push(id);
      i = (i + 1) % log.length;
      if (i === 0) setTimeout(() => { serial.innerHTML = ""; }, STEP - 50);
    }
    function play() { if (playing) return; playing = true; step(); timer = setInterval(step, STEP); btn.textContent = "Pause"; }
    function pause() { playing = false; clearInterval(timer); btn.textContent = "Play"; }
    btn.addEventListener("click", () => (playing ? pause() : play()));
    restart.addEventListener("click", () => {
      pause(); pending.forEach(clearTimeout); pending.length = 0;
      i = 0; serial.innerHTML = ""; bits.innerHTML = ""; sentEl.textContent = "0"; recvEl.textContent = "0"; countEl.textContent = "0";
      play();
    });
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !started) { started = true; play(); }
    }, { threshold: 0.4 });
    io.observe(root);
  })();
})();
