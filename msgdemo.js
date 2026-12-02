// Test 5 demo: a simulation that follows test5_message.ino.
//  - calibrate(): laser on 1 s, off 1 s, record levels
//  - each character: 8 bits, most significant bit first, at the demo bit time (60 ms after Test 3)
//  - then one checksum byte: 0xA5 XOR every character
//  - prints "Sending:", the received text as it arrives, then time, chars/s, checksum and wrong-character count
(function () {
  const root = document.getElementById("msgdemo");
  if (!root) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const form = $("msg-form"), input = $("msg-text"), sendBtn = $("msg-send");
  const chEl = $("msg-char"), codeEl = $("msg-code"), txLabel = $("msg-tx-label"), frame = $("msg-frame"), bits = $("msg-bits");
  const prog = $("msg-progress"), screen = $("msg-screen"), countEl = $("msg-count"), nbitsEl = $("msg-nbits"), timeEl = $("msg-time");
  const BIT_MS = 60, CAL_MS = 2000, MAX = 60;
  let speed = 1, run = 0, started = false;

  const cells = [];
  for (let i = 0; i < 8; i++) { const c = document.createElement("span"); c.textContent = "0"; frame.appendChild(c); cells.push(c); }

  root.querySelectorAll("[data-speed]").forEach((b) => b.addEventListener("click", () => {
    speed = Number(b.dataset.speed);
    root.querySelectorAll("[data-speed]").forEach((x) => x.classList.toggle("on", x === b));
  }));

  const wait = (ms) => new Promise((r) => setTimeout(r, ms / speed));
  const printable = (t) => Array.from(t).map((c) => { const n = c.charCodeAt(0); return n >= 32 && n <= 126 ? c : "?"; }).join("");
  function line(text, cls) {
    const d = document.createElement("div");
    if (cls) d.className = cls;
    d.textContent = text;
    screen.appendChild(d);
    return d;
  }
  function showByte(label, glyph, code) {
    const b = code.toString(2).padStart(8, "0");
    txLabel.textContent = label;
    chEl.textContent = glyph;
    codeEl.textContent = `${label === "TX · CHECKSUM" ? "XOR" : "ASCII"} ${code} · 0x${code.toString(16).toUpperCase().padStart(2, "0")}`;
    cells.forEach((c, k) => { c.textContent = b[k]; c.classList.toggle("one", b[k] === "1"); c.classList.remove("cur"); });
    return b;
  }

  async function sendByte(b, id, onBit) {
    for (let k = 0; k < 8; k++) {
      if (id !== run) return false;
      cells.forEach((c, j) => c.classList.toggle("cur", j === k));
      if (b[k] === "1" && !reduce) {
        const p = document.createElement("div");
        p.className = "beam-bit";
        p.addEventListener("animationend", () => p.remove());
        bits.appendChild(p);
      }
      onBit(k, b[k]);
      await wait(BIT_MS);
    }
    cells.forEach((c) => c.classList.remove("cur"));
    return id === run;
  }

  async function send(raw) {
    let text = raw.trim();
    if (!text || text === "0") return;
    text = text.slice(0, MAX);
    const id = ++run;
    screen.innerHTML = "";
    sendBtn.textContent = "Sending…";
    const bytes = text.length + 1, totalBits = bytes * 8;
    let sentBits = 0;
    countEl.textContent = `0/${text.length}`;
    nbitsEl.textContent = `0/${totalBits}`;
    timeEl.textContent = `0.00 s / ${((totalBits * BIT_MS) / 1000).toFixed(2)} s`;

    // calibrate(): laser on 1 s, then off 1 s
    txLabel.textContent = "CALIBRATING";
    chEl.textContent = "◐"; codeEl.textContent = "laser on 1 s, off 1 s";
    prog.textContent = "calibrating on/off levels…";
    await wait(CAL_MS);
    if (id !== run) return;

    line(`Sending:  ${text}`);
    const rx = line("Received: ");
    const cursor = document.createElement("span");
    cursor.className = "msg-cursor";
    rx.appendChild(cursor);
    const rxText = document.createTextNode("");
    rx.insertBefore(rxText, cursor);

    let check = 0xa5;
    const tick = (label) => (k, bit) => {
      sentBits++;
      nbitsEl.textContent = `${sentBits}/${totalBits}`;
      timeEl.textContent = `${((sentBits * BIT_MS) / 1000).toFixed(2)} s / ${((totalBits * BIT_MS) / 1000).toFixed(2)} s`;
      prog.textContent = `${label} · bit ${k + 1}/8 · laser ${bit === "1" ? "ON" : "OFF"}`;
    };
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i) & 0xff;
      check ^= code;
      const b = showByte("TX · LASER", text[i] === " " ? "␣" : text[i], code);
      if (!(await sendByte(b, id, tick(`char ${i + 1}/${text.length}`)))) return;
      rxText.textContent += printable(text[i]);
      countEl.textContent = `${i + 1}/${text.length}`;
    }
    // checksum byte last
    const cb = showByte("TX · CHECKSUM", "✓", check);
    if (!(await sendByte(cb, id, tick("checksum byte")))) return;
    cursor.remove();

    const seconds = (totalBits * BIT_MS) / 1000;
    line(`${text.length} characters in ${seconds.toFixed(1)} s (${(text.length / seconds).toFixed(1)} characters per second)`);
    line("Checksum OK", "ok");
    line("Wrong characters: 0");
    prog.textContent = "done";
    sendBtn.textContent = "Send";
    screen.scrollTop = screen.scrollHeight;
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); started = true; send(input.value); });
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !started) { started = true; send(input.value); }
  }, { threshold: 0.4 });
  io.observe(root);
})();
