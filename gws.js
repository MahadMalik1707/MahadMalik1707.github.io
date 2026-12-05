// Glass-weave skew page: angle calculator for theta = atan(0.04 / L) from Kuchy & Loyer (IPC APEX 2008).
// Draws a stylised weave (bundles 20 mils apart) and a differential pair at the computed angle.
(function () {
  const root = document.getElementById("anglecalc");
  if (!root) return;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.getElementById("ac-svg");
  const slider = document.getElementById("ac-l");
  const W = 420, H = 200;
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };

  // background weave: horizontal bundles (the ones the pair runs along) and vertical bundles
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "#0b120f" });
  const pitch = 40; // drawing units per 20 mils
  for (let x = 10; x < W; x += pitch) el("rect", { x, y: 0, width: 22, height: H, fill: "rgba(214,196,160,0.16)" });
  for (let y = 12; y < H; y += pitch) el("rect", { x: 0, y, width: W, height: 22, fill: "rgba(214,196,160,0.34)" });
  el("text", { x: 8, y: H - 8, class: "ac-lbl" }).textContent = "glass bundles 20 mils apart";
  const g = el("g", {});
  const p1 = el("line", { class: "ac-trace" }, g);
  const p2 = el("line", { class: "ac-trace" }, g);
  const arc = el("path", { class: "ac-arc" }, g);
  const th = el("text", { class: "ac-lbl hi" }, g);

  const deg = document.getElementById("ac-deg"), lv = document.getElementById("ac-l-v"), note = document.getElementById("ac-note");
  function render() {
    const L = slider.value / 10;                      // inches
    const theta = Math.atan(0.04 / L);                // radians
    const d = theta * 180 / Math.PI;
    lv.textContent = L.toFixed(1) + " in";
    deg.textContent = (d < 1 ? d.toFixed(2) : d.toFixed(1)) + "°";
    note.textContent = d > 5
      ? "Short traces need a steep angle to cross two bundles."
      : "Less than the up-to-5° the weave itself can be skewed on a real board, which is why a 10° rotation was chosen to cover every case [1].";
    // Draw the pair rising exactly two bundle pitches across the drawing width, so the picture always shows
    // "crossing 2 bundles"; the angle in the drawing is exaggerated for visibility and labelled with the real value.
    const x0 = 30, x1 = W - 20, rise = 2 * pitch, y0 = 150, gap = 10;
    p1.setAttribute("x1", x0); p1.setAttribute("y1", y0); p1.setAttribute("x2", x1); p1.setAttribute("y2", y0 - rise);
    p2.setAttribute("x1", x0); p2.setAttribute("y1", y0 + gap); p2.setAttribute("x2", x1); p2.setAttribute("y2", y0 + gap - rise);
    const a = Math.atan2(rise, x1 - x0), r = 46;
    arc.setAttribute("d", `M${x0 + r},${y0 + gap} A${r},${r} 0 0 0 ${x0 + r * Math.cos(a)},${y0 + gap - r * Math.sin(a)}`);
    th.setAttribute("x", x0 + r + 8); th.setAttribute("y", y0 + gap - 6);
    th.textContent = "θ = " + deg.textContent + " (drawn larger)";
  }
  slider.addEventListener("input", render);
  render();
})();
