// Scroll-driven "How it works" sequence for the Optical Data Link page.
// Timing (60 ms bits) and ADC levels (~25 lit, ~980 dark) come from my V1 measurements;
// the slow recovery uses a time constant fitted by eye to the Test 1 log (~55 ms).
(function () {
  const story = document.getElementById("story");
  if (!story) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";

  const VALUE = 12;
  const BITS = VALUE.toString(2).padStart(8, "0").split("").map(Number); // simplified 8-bit frame
  const BIT_MS = 60, FRAME_MS = BITS.length * BIT_MS, TAU_OFF = 55, LIT = 25, DARK = 980, THR = 500;

  // Pre-compute the ADC reading for every millisecond of the frame.
  const adc = [];
  let v = DARK;
  for (let ms = 0; ms <= FRAME_MS; ms++) {
    const lit = BITS[Math.min(BITS.length - 1, Math.floor(ms / BIT_MS))] === 1;
    v = lit ? LIT + (v - LIT) * Math.exp(-1 / 0.2) : DARK - (DARK - v) * Math.exp(-1 / TAU_OFF);
    adc.push(v);
  }
  const decoded = BITS.map((_, k) => (adc[(k + 1) * BIT_MS - 1] < THR ? 1 : 0));

  // Build bit cells
  const bitsG = $("bits"), rbitsG = $("rbits");
  const cellW = 40, gap = 6, x0 = 290, y0 = 110;
  const cells = [], rcells = [];
  BITS.forEach((b, k) => {
    const x = x0 + k * (cellW + gap);
    const r = document.createElementNS(NS, "rect");
    Object.entries({ x, y: y0, width: cellW, height: 40, rx: 4, fill: b ? "#e8a75a" : "#1a2420", stroke: "#2a4238" }).forEach(([a, val]) => r.setAttribute(a, val));
    const t = document.createElementNS(NS, "text");
    Object.entries({ x: x + cellW / 2, y: y0 + 26, class: "st-mono", "text-anchor": "middle", fill: b ? "#120c05" : "#93a59d" }).forEach(([a, val]) => t.setAttribute(a, val));
    t.style.fill = b ? "#120c05" : "#93a59d";
    t.textContent = b;
    const g = document.createElementNS(NS, "g");
    g.appendChild(r); g.appendChild(t); g.style.opacity = 0;
    bitsG.appendChild(g); cells.push(g);
    const rt = document.createElementNS(NS, "text");
    Object.entries({ x: x + cellW / 2, y: y0 + 64, class: "st-mono", "text-anchor": "middle" }).forEach(([a, val]) => rt.setAttribute(a, val));
    rt.style.fill = "#3ddc97"; rt.style.opacity = 0; rt.textContent = decoded[k];
    rbitsG.appendChild(rt); rcells.push(rt);
  });
  const rLabel = document.createElementNS(NS, "text");
  Object.entries({ x: x0 + BITS.length * (cellW + gap) + 4, y: y0 + 64, class: "st-lbl", "text-anchor": "start" }).forEach(([a, val]) => rLabel.setAttribute(a, val));
  rLabel.textContent = "← received"; rLabel.style.textAnchor = "start"; rLabel.style.opacity = 0; rbitsG.appendChild(rLabel);

  // Helpers
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  // Camera keyframes: [progress, centerX, centerY, scale]
  const CAM = [[0, 520, 300, 1], [0.12, 520, 300, 1], [0.24, 230, 380, 1.9], [0.40, 460, 230, 1.45], [0.56, 640, 270, 1.05],
               [0.72, 900, 270, 1.75], [0.86, 620, 330, 1.0], [1, 560, 300, 0.96]];
  function camera(p) {
    let i = 0;
    while (i < CAM.length - 2 && p > CAM[i + 1][0]) i++;
    const [pa, xa, ya, sa] = CAM[i], [pb, xb, yb, sb] = CAM[i + 1];
    const t = ease(seg(p, pa, pb));
    return [lerp(xa, xb, t), lerp(ya, yb, t), lerp(sa, sb, t)];
  }

  const STEPS = [[0, 0.12], [0.12, 0.32], [0.32, 0.50], [0.50, 0.66], [0.66, 0.84], [0.84, 1.01]];
  const steps = story.querySelectorAll(".step");
  const bars = story.querySelectorAll(".story-progress i");
  const cam = $("cam"), knob = $("knob"), encVal = $("enc-val");
  const wEnc = $("w-enc"), wLas = $("w-las"), wLdr = $("w-ldr");
  const pEnc = $("p-enc"), pLas = $("p-las"), pLdr = $("p-ldr");
  const lenEnc = wEnc.getTotalLength(), lenLas = wLas.getTotalLength(), lenLdr = wLdr.getTotalLength();
  const gBits = $("g-bits"), cursor = $("bit-cursor"), chipGlow = $("chip-glow");
  const beam = $("beam"), beamGlow = $("beam-glow"), lasDot = $("las-dot"), ldrGlow = $("ldr-glow");
  const gAdc = $("g-adc"), adcBar = $("adc-bar"), adcVal = $("adc-val");
  const gSer = $("g-ser"), ser = $("ser-line");
  const SER_TEXT = `sent:${VALUE},received:${VALUE},failed:0`;

  function pulseAt(el, path, len, t, on) {
    if (!on) { el.style.opacity = 0; return; }
    const pt = path.getPointAtLength(len * (t % 1));
    el.setAttribute("cx", pt.x); el.setAttribute("cy", pt.y);
    el.style.opacity = 1;
  }

  function render(p) {
    // camera
    const [cx, cy, s] = camera(p);
    cam.setAttribute("transform", `translate(500 280) scale(${s}) translate(${-cx} ${-cy})`);

    // text steps + progress bars
    steps.forEach((el, i) => el.classList.toggle("on", p >= STEPS[i][0] && p < STEPS[i][1]));
    bars.forEach((b, i) => b.style.setProperty("--f", seg(p, STEPS[i][0], STEPS[i][1])));

    // 1 · input: knob turns, value counts up, pulses run to the Nano
    const turn = ease(seg(p, 0.14, 0.28));
    knob.setAttribute("transform", `rotate(${turn * 300} 135 405)`);
    encVal.textContent = Math.round(turn * VALUE);
    const encT = seg(p, 0.16, 0.33);
    pulseAt(pEnc, wEnc, lenEnc, encT * 3, encT > 0 && encT < 1);

    // 2 · encode: chip glows, bits appear one by one
    chipGlow.setAttribute("opacity", 0.9 * Math.sin(Math.PI * seg(p, 0.30, 0.52)));
    const enc = seg(p, 0.34, 0.48);
    gBits.setAttribute("opacity", clamp(seg(p, 0.32, 0.36) * 1));
    cells.forEach((c, k) => {
      const t = clamp(enc * BITS.length - k);
      c.style.opacity = t;
      c.setAttribute("transform", `translate(0 ${(1 - ease(t)) * -12})`);
    });
    pulseAt(pLas, wLas, lenLas, seg(p, 0.46, 0.53) * 2, p > 0.46 && p < 0.53);

    // 3/4 · transmit + receive over the frame
    const tx = seg(p, 0.52, 0.82);
    const ms = Math.min(FRAME_MS, Math.floor(tx * FRAME_MS));
    const k = Math.min(BITS.length - 1, Math.floor(ms / BIT_MS));
    const sending = tx > 0 && tx < 1;
    const on = sending && BITS[k] === 1;
    cursor.setAttribute("opacity", sending ? 1 : 0);
    cursor.setAttribute("x", x0 + k * (cellW + gap));
    [beam, lasDot, ldrGlow].forEach((el) => el.setAttribute("opacity", on ? 1 : 0));
    beamGlow.setAttribute("opacity", on ? 0.6 : 0);
    const reading = tx > 0 ? adc[ms] : DARK;
    gAdc.setAttribute("opacity", clamp(seg(p, 0.50, 0.56)));
    const h = 194 * (reading / 1023);
    adcBar.setAttribute("y", 163 + (194 - h));
    adcBar.setAttribute("height", h);
    adcVal.textContent = Math.round(reading);
    rcells.forEach((rc, i) => { rc.style.opacity = tx * FRAME_MS >= (i + 1) * BIT_MS - 1 ? 1 : 0; });
    rLabel.style.opacity = tx > 0.05 ? 1 : 0;

    // 5 · verify: data returns to the Nano, serial line types out
    pulseAt(pLdr, wLdr, lenLdr, seg(p, 0.80, 0.90) * 2, p > 0.80 && p < 0.90);
    gSer.setAttribute("opacity", clamp(seg(p, 0.84, 0.88)));
    ser.textContent = SER_TEXT.slice(0, Math.round(seg(p, 0.86, 0.96) * SER_TEXT.length));
  }

  if (reduce) {
    story.classList.add("static");
    render(0.97);
    return;
  }

  // Smoothly follow the scroll position
  let target = 0, current = 0, raf = null;
  function measure() {
    const r = story.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    target = clamp(-r.top / (total || 1));
  }
  function loop() {
    current += (target - current) * 0.14;
    if (Math.abs(target - current) < 0.0005) current = target;
    render(current);
    raf = current !== target ? requestAnimationFrame(loop) : null;
  }
  function onScroll() { measure(); if (!raf) raf = requestAnimationFrame(loop); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  measure(); current = target; render(current);
})();
