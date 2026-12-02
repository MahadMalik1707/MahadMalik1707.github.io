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

  /* ---------- Test 1: live readings (line) ---------- */
  const offRise1 = [273, 427, 536, 605, 662, 707, 743, 770, 790, 811, 826, 842, 853, 861, 871, 880, 884, 893, 898, 903, 907, 911, 916, 919, 923, 924, 927, 929, 933];
  const onLevel = [26].concat(Array(26).fill(24));
  const offRise2 = [88, 309];
  const live = [];
  offRise1.forEach((v) => live.push({ laser: 0, v }));
  onLevel.forEach((v) => live.push({ laser: 1023, v }));
  offRise2.forEach((v) => live.push({ laser: 0, v }));

  (function () {
    const c = setup("chart-live", 340, { t: 26, r: 20, b: 44, l: 64 });
    if (!c) return;
    const n = live.length, max = 1023;
    const x = (i) => (i / (n - 1)) * c.iw;
    const y = (v) => c.ih - (v / max) * c.ih;
    const s = offRise1.length, e = s + onLevel.length - 1;
    el("rect", { class: "area", x: x(s) - 3, y: 0, width: x(e) - x(s) + 6, height: c.ih, fill: "rgba(255,90,90,0.08)" }, c.g);
    el("text", { class: "ann", x: (x(s) + x(e)) / 2, y: -8, "text-anchor": "middle" }, c.g).textContent = "Laser ON";
    el("text", { class: "ann", x: x(s) / 2, y: -8, "text-anchor": "middle" }, c.g).textContent = "Laser OFF: slow climb";
    yAxis(c, max, [0, 250, 500, 750, 1000], (v) => v, "ADC reading (0–1023)");
    const ax = el("g", { class: "axis" }, c.g);
    [0, 10, 20, 30, 40, 50].forEach((i) => { el("text", { x: x(i), y: c.ih + 18, "text-anchor": "middle" }, ax).textContent = i + 1; });
    xTitle(c, "Sample number");
    const d = live.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.v)}`).join(" ");
    el("path", { class: "area", d: d + ` L${x(n - 1)},${c.ih} L0,${c.ih} Z`, fill: AREA }, c.g);
    const line = el("path", { class: "line", d, fill: "none", stroke: ACCENT, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, c.g);
    const len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = reduce ? 0 : len;
    c.host.addEventListener("revealed", () => { line.style.strokeDashoffset = 0; });
    el("text", { class: "ann", x: x(s) + 8, y: y(24) - 10 }, c.g).textContent = "drops to 24 in one sample";

    const cross = el("line", { y1: 0, y2: c.ih, stroke: "#93a59d", "stroke-width": 1, opacity: 0 }, c.g);
    const dot = el("circle", { r: 5, fill: ACCENT, stroke: SURFACE, "stroke-width": 2, opacity: 0 }, c.g);
    const hit = el("rect", { x: 0, y: 0, width: c.iw, height: c.ih, fill: "transparent" }, c.g);
    hit.addEventListener("mousemove", (evt) => {
      const pt = c.svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
      const loc = pt.matrixTransform(c.g.getScreenCTM().inverse());
      const i = Math.max(0, Math.min(n - 1, Math.round((loc.x / c.iw) * (n - 1))));
      cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("opacity", 0.6);
      dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(live[i].v)); dot.setAttribute("opacity", 1);
      showTip(c, `<span class="k">sample</span> ${i + 1}<br><span class="k">laser </span> ${live[i].laser ? "ON (1023)" : "OFF (0)"}<br><span class="k">sensor</span> ${live[i].v}`, evt);
    });
    hit.addEventListener("mouseleave", () => { cross.setAttribute("opacity", 0); dot.setAttribute("opacity", 0); hideTip(c); });
  })();

  /* ---------- Test 2: response timing (columns) ---------- */
  const offTimes = [161.5, 159.5, 158.9, 156.4, 157.6, 157.0, 155.6, 155.3, 156.6, 156.0, 155.1, 155.0, 153.5, 153.8, 153.1, 153.4, 154.3, 154.3, 152.5, 151.5, 151.8, 149.3, 151.1, 153.0];
  const onLv = [25, 25, 25, 26, 26, 26, 26, 26, 26, 26, 25, 26, 26, 26, 26, 36, 33, 29, 27, 27, 27, 27, 27, 27];
  const offLv = [975, 977, 978, 978, 979, 979, 979, 980, 980, 980, 980, 980, 980, 980, 980, 980, 981, 981, 981, 981, 981, 980, 980, 981];

  (function () {
    const c = setup("chart-response", 300, { t: 20, r: 20, b: 44, l: 64 });
    if (!c) return;
    const n = offTimes.length, max = 180;
    const band = c.iw / n, w = Math.min(24, band - 2);
    yAxis(c, max, [0, 45, 90, 135, 180], (v) => v + " ms", "Turn-off time");
    const ax = el("g", { class: "axis" }, c.g);
    offTimes.forEach((v, i) => {
      const h = (v / max) * c.ih, bx = i * band + (band - w) / 2;
      const p = el("path", { class: "bar", d: colPath(bx, c.ih - h, w, h, 4), fill: ACCENT }, c.g);
      p.style.transitionDelay = i * 0.03 + "s";
      if (i % 3 === 0 || i === n - 1) el("text", { x: bx + w / 2, y: c.ih + 18, "text-anchor": "middle" }, ax).textContent = i + 1;
      const hit = el("rect", { x: i * band, y: 0, width: band, height: c.ih, fill: "transparent" }, c.g);
      hit.addEventListener("mousemove", (evt) => {
        p.style.opacity = 0.7;
        showTip(c, `<span class="k">trial   </span> ${i + 1}<br><span class="k">turn-off</span> ${v.toFixed(1)} ms<br><span class="k">turn-on </span> 0.2 ms<br><span class="k">on/off  </span> ${onLv[i]} / ${offLv[i]}`, evt);
      });
      hit.addEventListener("mouseleave", () => { p.style.opacity = 1; hideTip(c); });
    });
    const mx = offTimes.indexOf(Math.max(...offTimes)), mn = offTimes.indexOf(Math.min(...offTimes));
    [[mx, "161.5"], [mn, "149.3"]].forEach(([i, txt]) => {
      const h = (offTimes[i] / max) * c.ih;
      el("text", { class: "ann", x: i * band + band / 2, y: c.ih - h - 6, "text-anchor": "middle" }, c.g).textContent = txt;
    });
    xTitle(c, "Trial number");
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
