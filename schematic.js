// Interactive AutoCAD schematics: hover/tap a hotspot to see a part's pins, wire numbers and job.
// Every <figure class="schem" data-schem="KEY"> on a page uses SCHEMATICS[KEY].
// Hotspot buttons: <button class="hs" data-part="TAG" style="left/top/width/height in %">.
// Matching BOM rows: <tr data-tag="TAG"> inside an element with data-bom="KEY".
(function () {
  const SCHEMATICS = {
    optical: {
        A101: { name: "Arduino Nano", part: "Nano Type-C · ATmega328P", job: "The controller. It reads the encoder, switches the laser to send each bit, samples the photoresistor with its 10-bit ADC, decodes the bits and prints the results over USB serial.",
          pins: [["5V", "100", "+5 V rail to ENC101 and PE106"], ["GND", "100A", "ground rail"], ["D2", "101", "ENC101 CLK"], ["D4", "102", "ENC101 DT"], ["D5", "103", "ENC101 SW"], ["laser pin", "104", "LSR104 signal"], ["A0", "106", "PE106 signal (ADC)"]] },
        ENC101: { name: "Rotary encoder", part: "KY-040", job: "The data source. Turning the knob changes the click count that gets sent across the beam.",
          pins: [["+", "100", "+5 V"], ["GND", "100A", "ground"], ["CLK", "101", "Nano D2"], ["DT", "102", "Nano D4"], ["SW", "103", "Nano D5"]] },
        LSR104: { name: "Laser diode module", part: "KY-008", job: "The transmitter. The Nano switches it on and off to send each bit as light.",
          pins: [["S", "104", "Nano laser pin"], ["−", "100A", "ground"]] },
        PE106: { name: "Photoresistor module", part: "KY-018 (LDR)", job: "The receiver. Its output voltage changes with light and is read on A0: about 25 when the beam hits it, about 980 in the dark. Its slow turn-off (~155 ms) is what limits the V1 bit rate.",
          pins: [["+", "100", "+5 V"], ["−", "100A", "ground"], ["S", "106", "Nano A0"]] },
        R100: { name: "Wire 100: +5 V rail", part: "Net 100", job: "The positive supply rail, fed from the Nano's 5 V pin. I measured it slightly under 5 V, which explained a gap between my calculated and measured voltages.",
          pins: [["A101", "5V", "source"], ["ENC101", "+", "load"], ["PE106", "+", "load"]] },
        R100A: { name: "Wire 100A: ground rail", part: "Net 100A", job: "The common ground return shared by every module.",
          pins: [["A101", "GND", ""], ["ENC101", "GND", ""], ["LSR104", "−", ""], ["PE106", "−", ""]] },
      },

    motor: {
      R100: { rail: true, label: "100", name: "Wire 100: L1 control rail", part: "Rung source",
        job: "The supply side of the control circuit. Every rung starts here. The contactor coil is rated 110 VAC, so this is the control voltage.",
        pins: [["PB100", "IN", "STOP button"]] },
      PB100: { name: "STOP push button", part: "Allen-Bradley 800H-BR6D2 · red · 1 NC",
        job: "Normally closed, so current flows until it is pressed. Pressing it breaks the rung, de-energizes M100 and stops the motor. Putting STOP first in the rung means it always wins.",
        pins: [["IN", "100", "L1 rail"], ["OUT", "100B", "to START and the seal-in contact"]] },
      PB100A: { name: "START push button", part: "Allen-Bradley 800H-BR1A · green · NO used",
        job: "Momentary and normally open. Pressing it completes the rung so coil M100 energizes. It only needs to be held for an instant because the seal-in contact takes over.",
        pins: [["IN", "100B", "after STOP"], ["OUT", "100C", "to coil A1"]] },
      M100AUX: { label: "M100", name: "M100 auxiliary contact (seal-in)", part: "NO aux contact on the 100-C contactor",
        job: "Wired in parallel with START. When the coil energizes this contact closes, so the rung stays complete after START is released. This is the 3-wire \"memory\": the motor keeps running until STOP or an overload breaks the rung.",
        pins: [["IN", "100B", "parallel with START"], ["OUT", "100C", "parallel with START"]] },
      M100: { name: "Contactor coil M100", part: "Allen-Bradley 100-C60KD10 · 110 VAC coil",
        job: "When energized it pulls in the contactor, closing its 3 power poles to run the conveyor motor and its auxiliary contact for the seal-in. The power circuit isn't on this sheet.",
        pins: [["A1", "100C", "from START / seal-in"], ["A2", "100D", "to overload contact"]] },
      OL100: { name: "Overload contact OL100", part: "Normally closed · motor overload relay",
        job: "Opens if the motor draws too much current for too long, dropping out M100 to protect the motor. It sits last in the rung, between the coil and the return rail.",
        pins: [["IN", "100D", "from coil A2"], ["OUT", "100A", "return rail"]] },
      R100A: { rail: true, label: "100A", name: "Wire 100A: return rail", part: "Rung return",
        job: "The return side of the control circuit that closes the loop.",
        pins: [["OL100", "OUT", "overload contact"]] },
    },
  };

  document.querySelectorAll("figure.schem[data-schem]").forEach((fig) => {
    const PARTS = SCHEMATICS[fig.dataset.schem];
    const stage = fig.querySelector(".schem-stage");
    const panel = fig.querySelector(".schem-panel");
    if (!PARTS || !stage || !panel) return;
    const rows = () => document.querySelectorAll(`[data-bom="${fig.dataset.schem}"] tr[data-tag]`);
    const hint = '<p class="hint"><i></i>Hover or tap a component on the drawing (or a rail) to inspect it.</p>';
    panel.innerHTML = hint;
    const spots = stage.querySelectorAll(".hs");
    let locked = null;
    function show(key) {
      const p = PARTS[key];
      if (!p) return;
      spots.forEach((b) => b.classList.toggle("on", b.dataset.part === key));
      stage.classList.add("dim");
      rows().forEach((r) => r.classList.toggle("hit", r.dataset.tag === key));
      const isRail = p.rail || (key.startsWith("R") && fig.dataset.schem === "optical");
      const ref = p.label || (isRail ? key.slice(1) : key);
      const pins = p.pins.map(([a, b, c], i) =>
        `<span class="sp-pin" style="animation-delay:${i * 0.04}s">${isRail ? `<b>${a}</b>.${b}` : `<b>${a}</b> → wire ${b}`}${c ? ` <span>· ${c}</span>` : ""}</span>`).join("");
      panel.innerHTML = `<div class="sp-head"><span class="ref">${ref}</span><strong>${p.name}</strong><span class="part">${p.part}</span></div>
        <p class="sp-job">${p.job}</p><div class="sp-pins">${pins}</div>`;
    }
    function clear() {
      spots.forEach((b) => b.classList.remove("on"));
      stage.classList.remove("dim");
      rows().forEach((r) => r.classList.remove("hit"));
      panel.innerHTML = hint;
    }
    spots.forEach((b) => {
      b.addEventListener("mouseenter", () => show(b.dataset.part));
      b.addEventListener("focus", () => show(b.dataset.part));
      b.addEventListener("mouseleave", () => (locked ? show(locked) : clear()));
      b.addEventListener("blur", () => (locked ? show(locked) : clear()));
      b.addEventListener("click", () => { locked = locked === b.dataset.part ? null : b.dataset.part; locked ? show(locked) : clear(); });
    });
    rows().forEach((r) => {
      r.addEventListener("mouseenter", () => show(r.dataset.tag));
      r.addEventListener("mouseleave", () => (locked ? show(locked) : clear()));
    });
  });
})();
