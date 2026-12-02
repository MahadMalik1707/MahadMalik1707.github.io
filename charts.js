// Charts and encoder replay for the Optical Data Link testing section.
// All data below is transcribed from the logged serial-monitor output of each test.
(function () {
  const ACCENT = "#fed34c";
  const MUTED_FILL = "rgba(254, 211, 76, 0.10)";
  const NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Column with a 4px rounded top and a square base.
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
    ticks.forEach(t => {
      const y = c.ih - (t / max) * c.ih;
      el("line", { x1: 0, x2: c.iw, y1: y, y2: y }, grid);
      const tx = el("text", { x: -10, y: y + 4, "text-anchor": "end" }, axis);
      tx.textContent = fmt(t);
    });
    if (title) {
      const t = el("text", { class: "axis-title", transform: `translate(${-c.margin.l + 14},${c.ih / 2}) rotate(-90)`, "text-anchor": "middle" }, c.g);
      t.textContent = title;
    }
  }

  function xTitle(c, text) {
    const t = el("text", { class: "axis-title", x: c.iw / 2, y: c.ih + c.margin.b - 6, "text-anchor": "middle" }, c.g);
    t.textContent = text;
  }

  /* ---------- Test 1: live readings (line) ---------- */
  const offRise1 = [273, 427, 536, 605, 662, 707, 743, 770, 790, 811, 826, 842, 853, 861, 871, 880, 884, 893, 898, 903, 907, 911, 916, 919, 923, 924, 927, 929, 933];
  const onLevel = [26].concat(Array(26).fill(24));
  const offRise2 = [88, 309];
  const live = [];
  offRise1.forEach(v => live.push({ laser: 0, v }));
  onLevel.forEach(v => live.push({ laser: 1023, v }));
  offRise2.forEach(v => live.push({ laser: 0, v }));

  (function () {
    const c = setup("chart-live", 340, { t: 26, r: 20, b: 44, l: 64 });
    if (!c) return;
    const n = live.length, max = 1023;
    const x = i => (i / (n - 1)) * c.iw;
    const y = v => c.ih - (v / max) * c.ih;

    // Laser-on band
    const s = offRise1.length, e = s + onLevel.length - 1;
    el("rect", { x: x(s) - 3, y: 0, width: x(e) - x(s) + 6, height: c.ih, fill: "rgba(255,90,90,0.08)" }, c.g);
    const bandLbl = el("text", { class: "ann", x: (x(s) + x(e)) / 2, y: -8, "text-anchor": "middle" }, c.g);
    bandLbl.textContent = "Laser ON";
    const offLbl = el("text", { class: "ann", x: x(s) / 2, y: -8, "text-anchor": "middle" }, c.g);
    offLbl.textContent = "Laser OFF: slow climb";

    yAxis(c, max, [0, 250, 500, 750, 1000], v => v, "ADC reading (0–1023)");
    const ax = el("g", { class: "axis" }, c.g);
    [0, 10, 20, 30, 40, 50].forEach(i => {
      const t = el("text", { x: x(i), y: c.ih + 18, "text-anchor": "middle" }, ax);
      t.textContent = i + 1;
    });
    xTitle(c, "Sample number");

    const d = live.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.v)}`).join(" ");
    el("path", { d: d + ` L${x(n - 1)},${c.ih} L0,${c.ih} Z`, fill: MUTED_FILL }, c.g);
    el("path", { d, fill: "none", stroke: ACCENT, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, c.g);

    // Annotations
    const a1 = el("text", { class: "ann", x: x(s) + 8, y: y(24) - 10 }, c.g);
    a1.textContent = "drops to 24 in one sample";

    // Hover crosshair
    const cross = el("line", { y1: 0, y2: c.ih, stroke: "#9aa4b2", "stroke-width": 1, opacity: 0 }, c.g);
    const dot = el("circle", { r: 5, fill: ACCENT, stroke: "#161a21", "stroke-width": 2, opacity: 0 }, c.g);
    const hit = el("rect", { x: 0, y: 0, width: c.iw, height: c.ih, fill: "transparent" }, c.g);
    hit.addEventListener("mousemove", evt => {
      const pt = c.svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
      const loc = pt.matrixTransform(c.g.getScreenCTM().inverse());
      const i = Math.max(0, Math.min(n - 1, Math.round((loc.x / c.iw) * (n - 1))));
      cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("opacity", 0.6);
      dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(live[i].v)); dot.setAttribute("opacity", 1);
      showTip(c, `<span class="k">Sample</span> <b>${i + 1}</b><br><span class="k">Laser</span> <b>${live[i].laser ? "ON (1023)" : "OFF (0)"}</b><br><span class="k">Sensor</span> <b>${live[i].v}</b>`, evt);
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
    yAxis(c, max, [0, 45, 90, 135, 180], v => v + " ms", "Turn-off time");
    const ax = el("g", { class: "axis" }, c.g);
    offTimes.forEach((v, i) => {
      const h = (v / max) * c.ih, bx = i * band + (band - w) / 2;
      const p = el("path", { d: colPath(bx, c.ih - h, w, h, 4), fill: ACCENT }, c.g);
      if (i % 3 === 0 || i === n - 1) {
        const t = el("text", { x: bx + w / 2, y: c.ih + 18, "text-anchor": "middle" }, ax);
        t.textContent = i + 1;
      }
      const hit = el("rect", { x: i * band, y: 0, width: band, height: c.ih, fill: "transparent" }, c.g);
      hit.addEventListener("mousemove", evt => {
        p.setAttribute("opacity", 0.75);
        showTip(c, `<span class="k">Trial</span> <b>${i + 1}</b><br><span class="k">Turn-off</span> <b>${v.toFixed(1)} ms</b><br><span class="k">Turn-on</span> <b>0.2 ms</b><br><span class="k">On / off level</span> <b>${onLv[i]} / ${offLv[i]}</b>`, evt);
      });
      hit.addEventListener("mouseleave", () => { p.setAttribute("opacity", 1); hideTip(c); });
    });
    // label the extremes only
    const mx = offTimes.indexOf(Math.max(...offTimes)), mn = offTimes.indexOf(Math.min(...offTimes));
    [[mx, "161.5"], [mn, "149.3"]].forEach(([i, txt]) => {
      const h = (offTimes[i] / max) * c.ih;
      const t = el("text", { class: "ann", x: i * band + band / 2, y: c.ih - h - 6, "text-anchor": "middle" }, c.g);
      t.textContent = txt;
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
    yAxis(c, max, [0, 15, 30, 45, 60], v => v + "%", "Bit errors");
    // 50% reference
    const y50 = c.ih - (50 / max) * c.ih;
    el("line", { x1: 0, x2: c.iw, y1: y50, y2: y50, stroke: "#9aa4b2", "stroke-width": 1, "stroke-dasharray": "5 4" }, c.g);
    const rl = el("text", { class: "ann", x: 4, y: y50 - 6 }, c.g);
    rl.textContent = "50% = random guessing";

    const ax = el("g", { class: "axis" }, c.g);
    sweep.forEach(([ms, bps, err], i) => {
      const pct = (err / 500) * 100;
      const h = (pct / max) * c.ih, bx = i * band + (band - w) / 2, cx = bx + w / 2;
      let mark;
      if (err === 0) {
        mark = el("circle", { cx, cy: c.ih, r: 5, fill: "#6fdc96", stroke: "#161a21", "stroke-width": 2 }, c.g);
        const z = el("text", { class: "ann", x: cx, y: c.ih - 12, "text-anchor": "middle" }, c.g);
        z.textContent = "0";
      } else {
        mark = el("path", { d: colPath(bx, c.ih - h, w, h, 4), fill: ACCENT }, c.g);
      }
      const t = el("text", { x: cx, y: c.ih + 18, "text-anchor": "middle" }, ax);
      t.textContent = bps;
      const hit = el("rect", { x: i * band, y: 0, width: band, height: c.ih + 24, fill: "transparent" }, c.g);
      hit.addEventListener("mousemove", evt => {
        mark.setAttribute("opacity", 0.75);
        showTip(c, `<span class="k">Bit time</span> <b>${ms.toFixed(2)} ms</b><br><span class="k">Bit rate</span> <b>${bps} bit/s</b><br><span class="k">Errors</span> <b>${err} / 500 (${pct.toFixed(1)}%)</b>`, evt);
      });
      hit.addEventListener("mouseleave", () => { mark.setAttribute("opacity", 1); hideTip(c); });
    });
    // callout on the baseline
    const bx = 1 * band + band / 2;
    const ann = el("text", { class: "ann", x: bx, y: c.ih - 48, "text-anchor": "middle" }, c.g);
    el("tspan", { x: bx, dy: 0 }, ann).textContent = "fastest";
    el("tspan", { x: bx, dy: 14 }, ann).textContent = "error-free";
    xTitle(c, "Bit rate (bit/s), slow → fast");
  })();

  /* ---------- Test 4: encoder replay ---------- */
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
    const sent = document.getElementById("rp-sent");
    if (!sent) return;
    const recv = document.getElementById("rp-recv"), time = document.getElementById("rp-time");
    const bits = document.getElementById("rp-bits"), btn = document.getElementById("rp-btn");
    const status = document.getElementById("rp-status");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0, timer = null, playing = true;
    const STEP = 1100; // ~1.5x real speed (log interval is ~1.65 s)

    function step() {
      const [t, v] = log[i];
      sent.textContent = v;
      time.textContent = t;
      status.textContent = "sending…"; status.className = "";
      if (!reduce) {
        for (let k = 0; k < 4; k++) {
          const b = document.createElement("div");
          b.className = "beam-bit";
          b.style.animationDelay = k * 90 + "ms";
          b.addEventListener("animationend", () => b.remove());
          bits.appendChild(b);
        }
      }
      setTimeout(() => {
        recv.textContent = v;
        status.textContent = "✓ match"; status.className = "ok";
      }, reduce ? 0 : 950);
      i = (i + 1) % log.length;
    }
    function play() { step(); timer = setInterval(step, STEP); playing = true; btn.textContent = "Pause"; }
    function pause() { clearInterval(timer); playing = false; btn.textContent = "Play"; }
    btn.addEventListener("click", () => (playing ? pause() : play()));

    // Start when scrolled into view
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting && !timer) play();
      });
    });
    io.observe(document.getElementById("replay"));
  })();
})();
