// ECE 198 rep logic simulation.
// The angle traces are generated (raised-cosine arm movements), but the counting and judging is a
// direct port of RepCounter::update() from band/motion.h, stepped at 100 Hz like the band.
(function () {
  const root = document.getElementById("repsim");
  if (!root) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";

  // ---- RepCounter (band/motion.h) ----
  const F = { PARTIAL: 1, TOO_FAST: 2, TOO_SLOW: 4, TOO_HIGH: 8 };
  const cfg = { targetRom: 90, minRepMs: 1200, maxRepMs: 6000, maxSpeedDps: 300 };
  const startThresh = Math.max(12, cfg.targetRom * 0.3);
  const endThresh = Math.max(8, cfg.targetRom * 0.15);
  const tooHighAt = cfg.targetRom + Math.max(40, cfg.targetRom * 0.25);
  const rc = { reps: 0, good: 0, inRep: false, start: 0, peak: 0, peakSpeed: 0, peakAt: 0 };
  function update(angle, speed, now) {
    if (!rc.inRep) {
      if (angle > startThresh) { rc.inRep = true; rc.start = now; rc.peak = angle; rc.peakSpeed = speed; rc.peakAt = now; }
      return null;
    }
    if (angle > rc.peak) { rc.peak = angle; rc.peakAt = now; }
    if (speed > rc.peakSpeed) rc.peakSpeed = speed;
    if (angle >= endThresh) return null;
    rc.inRep = false;
    const dur = now - rc.start;
    if (dur < 250) return null;
    let f = 0;
    if (rc.peak < cfg.targetRom * 0.85) f |= F.PARTIAL;
    if (rc.peak > tooHighAt) f |= F.TOO_HIGH;
    if (dur < cfg.minRepMs || rc.peakSpeed > cfg.maxSpeedDps) f |= F.TOO_FAST;
    if (dur > cfg.maxRepMs) f |= F.TOO_SLOW;
    rc.reps++;
    if (!f) rc.good++;
    return { n: rc.reps, peak: rc.peak, dur, speed: rc.peakSpeed, flags: f, at: rc.peakAt };
  }
  const flagText = (f) => !f ? "GOOD" : [f & F.PARTIAL && "range too small", f & F.TOO_HIGH && "too far", f & F.TOO_FAST && "too fast", f & F.TOO_SLOW && "too slow"].filter(Boolean).join(", ");

  // ---- movement generator ----
  const SCRIPT = [[92, 3.0], [60, 3.0], [90, 1.1], [150, 3.2], [95, 3.4]];
  const queue = [];   // {peak, period}
  let seg = null;     // current movement
  let t = 0, angle = 1.5, speed = 0, idle = 0, userActed = false;
  function nextAngle(dt) {
    if (!seg && queue.length) { const q = queue.shift(); seg = { peak: q[0], period: q[1], t: 0, rest: 0.8 }; }
    if (seg) {
      seg.t += dt;
      if (seg.t <= seg.period) return 1.5 + (seg.peak - 1.5) * (0.5 - 0.5 * Math.cos((2 * Math.PI * seg.t) / seg.period));
      if (seg.t <= seg.period + seg.rest) return 1.5;
      seg = null;
    }
    return 1.5;
  }

  // ---- chart ----
  const W = 1000, H = 250, M = { l: 44, r: 12, t: 14, b: 26 }, WIN = 15, YMAX = 170;
  const iw = W - M.l - M.r, ih = H - M.t - M.b;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  $("rs-chart").appendChild(svg);
  const el = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };
  const g = el("g", { transform: `translate(${M.l},${M.t})` });
  const y = (v) => ih - (v / YMAX) * ih;
  el("rect", { x: 0, y: y(tooHighAt), width: iw, height: y(cfg.targetRom * 0.85) - y(tooHighAt), class: "rs-zone" }, g);
  [[0, ""], [50, "50°"], [100, "100°"], [150, "150°"]].forEach(([v, l]) => {
    el("line", { x1: 0, x2: iw, y1: y(v), y2: y(v), class: "rs-grid" }, g);
    if (l) el("text", { x: -8, y: y(v) + 4, class: "rs-ax", "text-anchor": "end" }, g).textContent = l;
  });
  [[startThresh, "rep starts 27°"], [endThresh, "rep ends 13.5°"]].forEach(([v, l]) => {
    el("line", { x1: 0, x2: iw, y1: y(v), y2: y(v), class: "rs-thr" }, g);
    el("text", { x: iw - 4, y: y(v) - 4, class: "rs-ax", "text-anchor": "end" }, g).textContent = l;
  });
  el("text", { x: 6, y: y(tooHighAt) + 13, class: "rs-zl" }, g).textContent = "good range: 76.5°–130°";
  const path = el("path", { class: "rs-trace" }, g);
  const labels = el("g", {}, g);
  const dot = el("circle", { r: 4.5, class: "rs-dot" }, g);

  const samples = [];   // [t, angle]
  const marks = [];     // finished reps
  function draw() {
    const t0 = Math.max(0, t - WIN);
    const x = (tt) => ((tt - t0) / WIN) * iw;
    while (samples.length && samples[0][0] < t0 - 0.1) samples.shift();
    let d = "";
    for (let i = 0; i < samples.length; i += 2) d += (d ? "L" : "M") + x(samples[i][0]).toFixed(1) + "," + y(samples[i][1]).toFixed(1);
    path.setAttribute("d", d);
    dot.setAttribute("cx", x(t)); dot.setAttribute("cy", y(angle));
    while (marks.length && marks[0].at / 1000 < t0 - 1) { marks[0].node.remove(); marks.shift(); }
    marks.forEach((m) => m.node.setAttribute("transform", `translate(${x(m.at / 1000)},${Math.max(12, y(m.peak) - 8)})`));
  }
  function addMark(r) {
    const node = el("g", {}, labels);
    const txt = el("text", { class: "rs-lbl " + (r.flags ? "bad" : "ok"), "text-anchor": "middle" }, node);
    txt.textContent = r.flags ? flagText(r.flags) : "GOOD";
    marks.push({ at: r.at, peak: r.peak, node });
  }

  // ---- serial + tally ----
  const serial = $("rs-serial");
  function log(r) {
    const line = document.createElement("div");
    const hex = "0x" + r.flags.toString(16).toUpperCase().padStart(2, "0");
    line.innerHTML = `[rep ${r.n}] peak ${Math.round(r.peak)} deg, ${(r.dur / 1000).toFixed(1)} s, ${Math.round(r.speed)} deg/s, flags ${hex} <span class="${r.flags ? "bad" : "okv"}">// ${flagText(r.flags)}</span>`;
    serial.appendChild(line);
    while (serial.children.length > 8) serial.removeChild(serial.firstChild);
    $("rs-reps").textContent = rc.reps; $("rs-good").textContent = rc.good;
  }

  // ---- controls ----
  const hS = $("rs-h"), tS = $("rs-t");
  const syncLabels = () => { $("rs-h-v").textContent = hS.value + "°"; $("rs-t-v").textContent = (tS.value / 10).toFixed(1) + " s"; };
  hS.addEventListener("input", syncLabels); tS.addEventListener("input", syncLabels); syncLabels();
  $("rs-go").addEventListener("click", () => {
    userActed = true;
    queue.length = 0;
    queue.push([+hS.value, tS.value / 10]);
    if (!running) play();
  });
  let running = false, visible = false, last = 0;
  const btn = $("rs-pause");
  function frame(now) {
    if (!running || !visible) { last = 0; return; }
    let dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    while (dt > 0) {
      const step = Math.min(0.01, dt); dt -= step;     // 100 Hz, like the band
      t += step;
      const a = nextAngle(step) + (Math.random() - 0.5) * 0.6;
      speed = 0.7 * speed + 0.3 * Math.abs((a - angle) / step);   // same smoothing as band.ino
      angle = a;
      samples.push([t, angle]);
      const r = update(angle, speed, Math.round(t * 1000));
      if (r) { log(r); addMark(r); }
      if (!seg && !queue.length) { idle += step; if (idle > (userActed ? 6 : 2.5)) { idle = 0; userActed = false; queue.push(...SCRIPT); } }
      else idle = 0;
    }
    draw();
    requestAnimationFrame(frame);
  }
  function play() { running = true; btn.textContent = "Pause"; requestAnimationFrame(frame); }
  function pause() { running = false; btn.textContent = "Play"; }
  btn.addEventListener("click", () => (running ? pause() : play()));

  queue.push(...SCRIPT);
  if (reduce) {
    // Run the whole script instantly and show the result as a still chart.
    visible = true;
    for (let i = 0; i < 2000 && (queue.length || seg); i++) {
      t += 0.01; const a = nextAngle(0.01); speed = 0.7 * speed + 0.3 * Math.abs((a - angle) / 0.01); angle = a;
      samples.push([t, angle]); const r = update(angle, speed, Math.round(t * 1000)); if (r) { log(r); addMark(r); }
    }
    draw();
    return;
  }
  new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    if (visible && running) requestAnimationFrame(frame);
    if (visible && !running && t === 0) play();
  }, { threshold: 0.2 }).observe(root);
  draw();
})();
