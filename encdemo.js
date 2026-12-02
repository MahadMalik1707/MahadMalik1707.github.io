// Test 4 demo for the Optical Data Link page.
// "Replay my run" plays my real logged values/timestamps; "Try it yourself" lets the visitor turn a
// KY-040-style encoder (20 detents per turn). Each transfer follows test4_encoder_link.ino:
// a 24-bit frame (high byte, low byte, checksum = high ^ low ^ 0xA5), MSB first, 60 ms per bit,
// then a 200 ms pause (about 1.65 s per transfer, matching the log). Shown at ~1.5x speed.
(function () {
  const root = document.getElementById("replay");
  if (!root) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const enc = $("rp-enc"), knob = $("rp-knob"), ticksG = $("rp-ticks");
  const sentEl = $("rp-sent"), recvEl = $("rp-recv"), recvBox = recvEl.closest(".replay-box");
  const bits = $("rp-bits"), frame = $("rp-frame"), serial = $("rp-serial"), countEl = $("rp-count");
  const btn = $("rp-btn"), modeLabel = $("rp-mode-label"), speedEl = $("rp-speed"), hint = $("rp-hint");
  const bReplay = $("rp-mode-replay"), bLive = $("rp-mode-live");

  const LOG = [
    ["22:26:15.734", 0], ["22:26:17.394", 0], ["22:26:19.023", 1], ["22:26:20.668", 2], ["22:26:22.335", 2],
    ["22:26:24.002", 4], ["22:26:25.619", 5], ["22:26:27.285", 7], ["22:26:28.909", 10], ["22:26:30.566", 12],
    ["22:26:32.223", 12], ["22:26:33.825", 14], ["22:26:35.498", 15], ["22:26:37.114", 14], ["22:26:38.780", 11],
    ["22:26:40.434", 7], ["22:26:42.048", 6], ["22:26:43.730", 5], ["22:26:45.336", 3], ["22:26:46.981", 1],
    ["22:26:48.667", 0], ["22:26:50.290", -1], ["22:26:51.957", -2], ["22:26:53.560", -3], ["22:26:55.248", -5],
    ["22:26:56.866", -5], ["22:26:58.518", -6], ["22:27:00.137", -6], ["22:27:01.804", -6], ["22:27:03.428", -3],
    ["22:27:05.099", 0]
  ];
  const DETENT = 18;           // KY-040: 20 detents per revolution
  const CYCLE = 1100;          // (24 x 60 ms + 200 ms) / 1.5
  const FLIGHT = 960;          // 24 bits x 60 ms / 1.5
  const NS = "http://www.w3.org/2000/svg";

  // detent ticks
  for (let i = 0; i < 20; i++) {
    const a = (i * DETENT - 90) * Math.PI / 180;
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x1", 80 + Math.cos(a) * 52); l.setAttribute("y1", 80 + Math.sin(a) * 52);
    l.setAttribute("x2", 80 + Math.cos(a) * 58); l.setAttribute("y2", 80 + Math.sin(a) * 58);
    l.setAttribute("class", "enc-tick");
    ticksG.appendChild(l);
  }
  // frame cells: 3 bytes (high, low, checksum)
  const cells = [];
  ["HIGH", "LOW", "CHECK"].forEach((name) => {
    const g = document.createElement("div"); g.className = "byte";
    const row = document.createElement("div"); row.className = "byte-bits";
    for (let i = 0; i < 8; i++) { const c = document.createElement("span"); c.textContent = "0"; row.appendChild(c); cells.push(c); }
    const lab = document.createElement("small"); lab.textContent = name;
    g.appendChild(row); g.appendChild(lab); frame.appendChild(g);
  });
  const frameBits = (v) => {
    const hi = (v >> 8) & 0xff, lo = v & 0xff, ck = hi ^ lo ^ 0xa5;
    return [hi, lo, ck].map((x) => x.toString(2).padStart(8, "0")).join("");
  };

  let value = 0, shownAngle = 0, mode = "replay", playing = false, started = false;
  let logIdx = 0, timer = null, count = 0, flightTimers = [];

  // ----- knob rendering (smoothly follows the detent position) -----
  function drawKnob() {
    const target = value * DETENT;
    shownAngle += (target - shownAngle) * (reduce ? 1 : 0.22);
    if (Math.abs(target - shownAngle) < 0.05) shownAngle = target;
    knob.setAttribute("transform", `rotate(${shownAngle} 80 80)`);
    requestAnimationFrame(drawKnob);
  }
  requestAnimationFrame(drawKnob);

  function setValue(v) {
    value = Math.max(-99, Math.min(99, v));
    sentEl.textContent = value;
    enc.setAttribute("aria-valuenow", value);
    const b = frameBits(value);
    cells.forEach((c, i) => { c.textContent = b[i]; c.classList.toggle("one", b[i] === "1"); c.classList.remove("cur"); });
  }

  // ----- one transfer across the beam -----
  function now() {
    const d = new Date(), p = (n, w = 2) => String(n).padStart(w, "0");
    return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`;
  }
  function transmit(v, ts) {
    flightTimers.forEach(clearTimeout); flightTimers = [];
    const b = frameBits(v);
    recvEl.classList.add("wait"); recvBox.classList.remove("flash");   // keep last value, dimmed, while bits are in flight
    const step = FLIGHT / 24;
    for (let i = 0; i < 24; i++) {
      flightTimers.push(setTimeout(() => {
        cells.forEach((c, k) => c.classList.toggle("cur", k === i));
        if (b[i] === "1" && !reduce) {
          const p = document.createElement("div");
          p.className = "beam-bit";
          p.addEventListener("animationend", () => p.remove());
          bits.appendChild(p);
        }
      }, i * step));
    }
    flightTimers.push(setTimeout(() => {
      cells.forEach((c) => c.classList.remove("cur"));
      recvEl.textContent = v; recvEl.classList.remove("wait"); recvBox.classList.add("flash");
      count++; countEl.textContent = count;
      const line = document.createElement("div");
      line.innerHTML = `<span class="t">${ts} -></span> sent:${v},received:${v},failed:<span class="okv">0</span>`;
      serial.appendChild(line);
      while (serial.children.length > 9) serial.removeChild(serial.firstChild);
    }, FLIGHT + 20));
  }

  // ----- modes -----
  function tick() {
    if (mode === "replay") {
      const [ts, v] = LOG[logIdx];
      setValue(v);
      transmit(v, ts);
      logIdx = (logIdx + 1) % LOG.length;
      if (logIdx === 0) setTimeout(() => { serial.innerHTML = ""; count = 0; }, CYCLE - 60);
    } else {
      transmit(value, now());
    }
  }
  function play() { if (playing) return; playing = true; tick(); timer = setInterval(tick, CYCLE); btn.textContent = "Pause"; }
  function pause() { playing = false; clearInterval(timer); btn.textContent = "Play"; }
  function setMode(m) {
    if (m === mode) return;
    mode = m;
    pause();
    flightTimers.forEach(clearTimeout);
    serial.innerHTML = ""; count = 0; countEl.textContent = 0;
    bReplay.classList.toggle("on", m === "replay"); bLive.classList.toggle("on", m === "live");
    modeLabel.textContent = m === "replay" ? "serial monitor · replay of logged run" : "serial monitor · live simulation";
    speedEl.innerHTML = "speed <b>~1.5× real time</b>";
    if (m === "replay") { logIdx = 0; setValue(0); }
    else { hint.textContent = "drag, scroll or use arrow keys"; }
    play();
  }
  bReplay.addEventListener("click", () => setMode("replay"));
  bLive.addEventListener("click", () => setMode("live"));
  btn.addEventListener("click", () => (playing ? pause() : play()));

  // ----- turning the encoder -----
  function turn(steps) {
    if (!steps) return;
    if (mode !== "live") setMode("live");
    if (!playing) play();
    setValue(value + steps);
    hint.textContent = steps > 0 ? "clockwise → +1 per click" : "counter-clockwise → −1 per click";
  }
  function reset() {
    if (mode !== "live") setMode("live");
    setValue(0);
    hint.textContent = "reset to 0";
  }
  let drag = null;
  const angleAt = (e) => {
    const r = enc.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  enc.addEventListener("pointerdown", (e) => {
    enc.setPointerCapture(e.pointerId);
    drag = { last: angleAt(e), acc: 0, moved: 0, x: e.clientX, y: e.clientY };
    enc.classList.add("grab");
  });
  enc.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const a = angleAt(e);
    let d = a - drag.last;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    drag.last = a; drag.acc += d;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
    const steps = Math.trunc(drag.acc / DETENT);
    if (steps) { drag.acc -= steps * DETENT; turn(steps); }
  });
  const end = () => {
    if (!drag) return;
    if (drag.moved < 5) reset();          // a click without turning = pressing the knob (SW)
    drag = null; enc.classList.remove("grab");
  };
  enc.addEventListener("pointerup", end);
  enc.addEventListener("pointercancel", () => { drag = null; enc.classList.remove("grab"); });
  enc.addEventListener("wheel", (e) => { e.preventDefault(); turn(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  enc.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); turn(1); }
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); turn(-1); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reset(); }
  });

  setValue(0);
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !started) { started = true; play(); }
  }, { threshold: 0.35 });
  io.observe(root);
})();
