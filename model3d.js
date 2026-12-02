// Interactive 3D model of the Optical Data Link V1 bench setup.
// All dimensions are in millimetres and are ESTIMATES based on the typical sizes of these
// standard parts (830-point breadboard, Arduino Nano Type-C clone, KY-008 / KY-018 / KY-040 modules).
import * as THREE from "three";
import { OrbitControls } from "three/addons/OrbitControls.js";

const host = document.getElementById("model3d");
if (host) init();

function init() {
  const stage = host.querySelector(".m3-stage");
  const tip = host.querySelector(".m3-tip");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let started = false;
  const io = new IntersectionObserver((e) => {
    if (e[0].isIntersecting && !started) { started = true; build(); }
  }, { rootMargin: "200px" });
  io.observe(host);

  function build() {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      stage.innerHTML = '<p class="m3-fallback">3D view needs WebGL, which isn\'t available in this browser. The photos below show the real build.</p>';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 1, 3000);
    const HOME = new THREE.Vector3(-89, 150, -255); // viewed from the laser side, so the beam is in front
    const TARGET = new THREE.Vector3(8, 0, -40);
    camera.position.copy(HOME);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 90;
    controls.maxDistance = 650;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 0.7;
    controls.enablePan = true;

    // ---------- lights ----------
    scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x1a2420, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(120, 260, 140);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -220, right: 220, top: 220, bottom: -220, near: 10, far: 700 });
    key.shadow.bias = -0.0005;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe8a75a, 0.6);
    rim.position.set(-200, 120, -200);
    scene.add(rim);

    // ---------- helpers ----------
    const parts = [];
    const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05, ...o });
    function box(w, h, d, m, x = 0, y = 0, z = 0, parent) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y + h / 2, z);
      mesh.castShadow = true; mesh.receiveShadow = true;
      (parent || scene).add(mesh);
      return mesh;
    }
    function cyl(r, h, m, x = 0, y = 0, z = 0, parent, axis = "y", seg = 32) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
      if (axis === "x") mesh.rotation.z = Math.PI / 2;
      if (axis === "z") mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, z);
      mesh.castShadow = true; mesh.receiveShadow = true;
      (parent || scene).add(mesh);
      return mesh;
    }
    function textTexture(lines, w, h, bg, fg, size) {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d");
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = fg; g.font = `600 ${size}px monospace`; g.textAlign = "center"; g.textBaseline = "middle";
      lines.forEach((t, i) => g.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.25));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    }
    function register(group, name, dims, job) {
      group.userData = { name, dims, job };
      group.traverse((o) => { if (o.isMesh) o.userData.part = group; });
      parts.push(group);
      scene.add(group);
      return group;
    }

    // ---------- desk ----------
    scene.fog = new THREE.Fog(0x0c1511, 320, 760);
    const desk = new THREE.Mesh(new THREE.CircleGeometry(1400, 64), mat(0x1c232b, { roughness: 0.9 }));
    desk.rotation.x = -Math.PI / 2;
    desk.receiveShadow = true;
    scene.add(desk);

    // ---------- breadboard: 830 tie points, ~165 x 55 x 10 mm ----------
    const BB = { w: 165, d: 55, h: 10 };
    const bb = new THREE.Group();
    const bbTex = (() => {
      const S = 10, c = document.createElement("canvas");
      c.width = BB.w * S; c.height = BB.d * S;
      const g = c.getContext("2d");
      g.fillStyle = "#f1efe8"; g.fillRect(0, 0, c.width, c.height);
      const pitch = 2.54 * S, x0 = 6 * S;
      const hole = (x, y) => { g.fillStyle = "#3a3a3a"; g.fillRect(x - 5, y - 5, 10, 10); };
      // terminal strips: rows a-e and f-j, 63 columns
      const rowsTop = [13, 15.54, 18.08, 20.62, 23.16], rowsBot = [31.84, 34.38, 36.92, 39.46, 42];
      for (let col = 0; col < 63; col++) [...rowsTop, ...rowsBot].forEach((r) => hole(x0 + col * pitch, r * S));
      // power rails (groups of 5 with gaps)
      [[3.2, 5.74], [49.26, 51.8]].forEach(([r1, r2]) => {
        for (let k = 0; k < 50; k++) { const x = x0 + 4 + (k + Math.floor(k / 5)) * pitch; if (x < c.width - 60) { hole(x, r1 * S); hole(x, r2 * S); } }
      });
      g.fillStyle = "#d84040"; g.fillRect(x0, 1.6 * S, c.width - 2 * x0, 4); g.fillRect(x0, 47.6 * S, c.width - 2 * x0, 4);
      g.fillStyle = "#3a6ad8"; g.fillRect(x0, 7.4 * S, c.width - 2 * x0, 4); g.fillRect(x0, 53.4 * S, c.width - 2 * x0, 4);
      g.fillStyle = "#d9d6cc"; g.fillRect(0, 26.2 * S, c.width, 2.6 * S); // centre trench
      g.fillStyle = "#9a978e"; g.font = "600 22px monospace";
      for (let col = 0; col < 63; col += 5) g.fillText(String(col + 1), x0 + col * pitch - 8, 11 * S);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      return t;
    })();
    const bbSide = mat(0xe9e6dd, { roughness: 0.75 });
    const bbMesh = new THREE.Mesh(new THREE.BoxGeometry(BB.w, BB.h, BB.d),
      [bbSide, bbSide, new THREE.MeshStandardMaterial({ map: bbTex, roughness: 0.75 }), bbSide, bbSide, bbSide]);
    bbMesh.position.y = BB.h / 2; bbMesh.castShadow = true; bbMesh.receiveShadow = true;
    bb.add(bbMesh);
    register(bb, "Solderless breadboard", "≈ 165 × 55 × 10 mm · 830 tie points · 2.54 mm pitch", "Holds the Nano and connects the power rails.");

    // ---------- Arduino Nano (Type-C clone): ~45 x 18 x 1.6 mm PCB ----------
    const nano = new THREE.Group();
    const NX = -48, NY = BB.h + 8.5;
    const blue = mat(0x1f55b8, { roughness: 0.45 });
    const nanoTop = textTexture(["NANO"], 256, 100, "#1f55b8", "#d9e4ff", 40);
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(45, 1.6, 18), [blue, blue, new THREE.MeshStandardMaterial({ map: nanoTop, roughness: 0.45 }), blue, blue, blue]);
    pcb.position.set(NX, NY, 0); pcb.castShadow = true; nano.add(pcb);
    box(38.1, 2.5, 2.5, mat(0x111111), NX + 2, BB.h, 7.62, nano);
    box(38.1, 2.5, 2.5, mat(0x111111), NX + 2, BB.h, -7.62, nano);
    for (let i = 0; i < 15; i++) [7.62, -7.62].forEach((z) => box(0.64, 6, 0.64, mat(0xd8b45a, { metalness: 0.8, roughness: 0.3 }), NX + 2 - 17.78 + i * 2.54, BB.h + 2.5, z, nano));
    box(7, 1.2, 7, mat(0x161616, { roughness: 0.4 }), NX + 4, NY + 0.8, 0, nano).rotation.y = Math.PI / 4;
    box(5, 1, 4, mat(0x161616), NX - 9, NY + 0.8, 2, nano);
    box(9, 3.2, 7.5, mat(0xc9ced2, { metalness: 0.9, roughness: 0.25 }), NX - 21, NY + 0.8, 0, nano);
    box(3.5, 1.2, 1.5, mat(0xbfc3c6, { metalness: 0.8 }), NX + 14, NY + 0.8, -4, nano);
    box(3, 1.5, 3, mat(0xeeeeee), NX + 16, NY + 0.8, 4, nano);
    register(nano, "Arduino Nano (A101)", "≈ 45 × 18 mm PCB · ATmega328P · USB-C · 2 × 15 pins at 2.54 mm", "Reads the encoder, drives the laser, samples the photoresistor on A0 and decodes the bits.");

    // ---------- KY-008 laser module: ~18.5 x 15 mm PCB, 6 mm laser head ----------
    const BEAM_Y = 6.5;
    const laser = new THREE.Group();
    const LX = 70, LZ = -92;
    const black = mat(0x16191c, { roughness: 0.55 });
    box(18.5, 1.6, 15, black, LX, 1.2, LZ, laser);
    const brass = mat(0xc9a24a, { metalness: 0.85, roughness: 0.3 });
    cyl(3, 11, brass, LX - 10, BEAM_Y, LZ, laser, "x");
    const aperture = cyl(1.2, 0.4, mat(0x330000, { emissive: 0x000000 }), LX - 15.7, BEAM_Y, LZ, laser, "x");
    box(2.5, 8.5, 7.6, mat(0x111111), LX + 9.5, 1.2, LZ, laser);
    register(laser, "Laser module (LSR104 · KY-008)", "≈ 18.5 × 15 mm PCB · Ø6 × 11 mm laser head", "The transmitter: the Nano switches it on and off to send each bit.");

    // ---------- KY-018 photoresistor module: ~21 x 15 mm PCB, 5 mm LDR ----------
    const ldr = new THREE.Group();
    const RX = -48, RZ = -92;
    box(21, 1.6, 15, black, RX, 1.2, RZ, ldr);
    [-1.5, 1.5].forEach((dz) => box(9, 0.5, 0.5, mat(0xcccccc, { metalness: 0.9 }), RX + 13, BEAM_Y - 0.3, RZ + dz, ldr));
    const ldrFace = cyl(2.6, 1.8, mat(0xd2876a, { roughness: 0.5 }), RX + 18, BEAM_Y, RZ, ldr, "x");
    box(2.5, 8.5, 7.6, mat(0x111111), RX - 11.5, 1.2, RZ, ldr);
    register(ldr, "Photoresistor module (PE106 · KY-018)", "≈ 21 × 15 mm PCB · Ø5 mm LDR", "The receiver: its reading on A0 drops to ~25 when the beam hits it and recovers to ~980 slowly.");

    // ---------- KY-040 rotary encoder: ~26 x 19 mm PCB, 12 mm body, 6 mm shaft ----------
    const enc = new THREE.Group();
    const EX = 85, EZ = -30;
    box(26, 1.6, 19, black, EX, 1.2, EZ, enc);
    box(12.4, 6.5, 13.2, mat(0x3a3f44, { metalness: 0.6, roughness: 0.35 }), EX + 2, 2.8, EZ, enc);
    cyl(3.5, 6, mat(0xb8bcc0, { metalness: 0.9, roughness: 0.3 }), EX + 2, 12.3, EZ, enc);
    const shaft = new THREE.Group();
    const sh = cyl(3, 15, mat(0xa6aaae, { metalness: 0.9, roughness: 0.25 }), 0, 7.5, 0, shaft);
    box(6.2, 9, 1.2, mat(0x8a8e92, { metalness: 0.9 }), 0, 6, 2.3, shaft);
    shaft.position.set(EX + 2, 15.3, EZ);
    enc.add(shaft);
    box(2.5, 8.5, 12.7, mat(0x111111), EX - 12.5, 1.2, EZ, enc);
    register(enc, "Rotary encoder (ENC101 · KY-040)", "≈ 26 × 19 mm PCB · 12 mm body · Ø6 × 15 mm shaft", "The input: CLK, DT and SW go to D2, D4 and D5. Its position is what gets sent.");

    // ---------- jumper wires ----------
    const wires = new THREE.Group();
    function wire(color, pts, r = 0.75) {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, r, 8, false), mat(color, { roughness: 0.45 }));
      m.castShadow = true;
      wires.add(m);
      [pts[0], pts[pts.length - 1]].forEach((p, i) => {
        const end = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 2.5), mat(0x111111));
        end.position.set(p[0], p[1], p[2]);
        wires.add(end);
      });
    }
    const pinX = (i) => NX + 2 - 17.78 + i * 2.54;
    const TOP = BB.h + 1;
    // Nano -> photoresistor (S, +, -)
    wire(0x8b5a3c, [[pinX(1), TOP, 12], [pinX(1) - 10, 40, -10], [RX - 25, 30, RZ + 10], [RX - 14, 5, RZ - 2.5]]);
    wire(0xf2f2f2, [[pinX(3), TOP, 20], [pinX(3) - 25, 45, 10], [RX - 40, 28, RZ + 5], [RX - 14, 5, RZ]]);
    wire(0x1a1a1a, [[pinX(5), TOP, 22], [pinX(5) - 30, 38, 15], [RX - 45, 22, RZ], [RX - 14, 5, RZ + 2.5]]);
    // Nano -> laser (S, -)
    wire(0xf5c400, [[pinX(9), TOP, -12], [pinX(9), 50, -40], [LX + 30, 30, LZ - 10], [LX + 12, 5, LZ - 1.3]]);
    wire(0x8e2e6a, [[pinX(11), TOP, -14], [pinX(11) + 10, 40, -45], [LX + 35, 22, LZ + 5], [LX + 12, 5, LZ + 1.3]]);
    // Nano -> encoder (CLK, DT, SW, +, GND)
    const encPins = [-5.08, -2.54, 0, 2.54, 5.08];
    [[0xd62b2b, 13], [0xf07a1a, 12], [0xbdbdbd, 7], [0x2f5bd3, 6]].forEach(([c, i], k) => {
      wire(c, [[pinX(i), TOP, k < 2 ? 20 : -20], [pinX(i) + 30, 30 + k * 4, k < 2 ? 25 : -10], [EX - 30, 20, EZ + 10], [EX - 15, 5, EZ + encPins[k]]]);
    });
    // rail jumpers on the board
    wire(0x7a7a7a, [[pinX(4), TOP, 21], [pinX(4), 18, 24], [pinX(4) + 2, TOP, 24.5]], 0.6);
    wire(0xf07a1a, [[pinX(6), TOP, 21], [pinX(6), 16, 24], [pinX(6) + 2, TOP, 24.5]], 0.6);
    register(wires, "Jumper wires", "Dupont jumpers, ~20 cm · colours match the photos", "Carry power, ground and signals between the Nano and each module.");

    // ---------- laser beam ----------
    const beamStart = new THREE.Vector3(LX - 16, BEAM_Y, LZ), beamEnd = new THREE.Vector3(RX + 19, BEAM_Y, RZ);
    const beamLen = beamStart.distanceTo(beamEnd);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, beamLen, 12), new THREE.MeshBasicMaterial({ color: 0xff3b3b }));
    beam.rotation.z = Math.PI / 2;
    beam.position.copy(beamStart.clone().add(beamEnd).multiplyScalar(0.5));
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, beamLen, 16), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.18, depthWrite: false }));
    glow.rotation.z = Math.PI / 2;
    glow.position.copy(beam.position);
    scene.add(beam, glow);
    const beamLight = new THREE.PointLight(0xff3b3b, 0, 60, 2);
    beamLight.position.set(RX + 20, BEAM_Y + 2, RZ);
    scene.add(beamLight);
    let beamOn = true;
    function setBeam(on) {
      beamOn = on;
      beam.visible = glow.visible = on;
      beamLight.intensity = on ? 900 : 0;
      aperture.material.emissive.setHex(on ? 0xff2020 : 0x000000);
      ldrFace.material.emissive.setHex(on ? 0x5a1a10 : 0x000000);
    }
    setBeam(true);

    // ---------- hover highlight + tooltip ----------
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    let hovered = null;
    function highlight(group, on) {
      group.traverse((o) => {
        if (!o.isMesh || o === beam || o === glow) return;
        const m = Array.isArray(o.material) ? o.material : [o.material];
        m.forEach((mm) => { if (mm.emissive && mm !== aperture.material && mm !== ldrFace.material) mm.emissive.setHex(on ? 0x3a2208 : 0x000000); });
      });
    }
    renderer.domElement.addEventListener("pointermove", (e) => {
      const r = renderer.domElement.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(parts, true).find((h) => h.object.userData.part);
      const g = hit ? hit.object.userData.part : null;
      if (g !== hovered) {
        if (hovered) highlight(hovered, false);
        hovered = g;
        if (g) highlight(g, true);
      }
      if (g) {
        const d = g.userData;
        tip.innerHTML = `<b>${d.name}</b><span>${d.dims}</span><em>${d.job}</em>`;
        tip.style.opacity = 1;
        let x = e.clientX - r.left + 16, y = e.clientY - r.top + 16;
        if (x + 280 > r.width) x = e.clientX - r.left - 290;
        if (y + 110 > r.height) y = e.clientY - r.top - 120;
        tip.style.left = x + "px"; tip.style.top = y + "px";
        renderer.domElement.style.cursor = "help";
      } else {
        tip.style.opacity = 0;
        renderer.domElement.style.cursor = "grab";
      }
    });
    renderer.domElement.addEventListener("pointerleave", () => { tip.style.opacity = 0; if (hovered) highlight(hovered, false); hovered = null; });
    controls.addEventListener("start", () => { controls.autoRotate = false; rotBtn.textContent = "Auto-rotate: off"; tip.style.opacity = 0; });

    // ---------- toolbar ----------
    const beamBtn = host.querySelector("[data-act=beam]");
    const rotBtn = host.querySelector("[data-act=rotate]");
    const resetBtn = host.querySelector("[data-act=reset]");
    beamBtn.addEventListener("click", () => { setBeam(!beamOn); beamBtn.textContent = beamOn ? "Laser: on" : "Laser: off"; });
    rotBtn.textContent = controls.autoRotate ? "Auto-rotate: on" : "Auto-rotate: off";
    rotBtn.addEventListener("click", () => { controls.autoRotate = !controls.autoRotate; rotBtn.textContent = controls.autoRotate ? "Auto-rotate: on" : "Auto-rotate: off"; });
    let fly = null;
    resetBtn.addEventListener("click", () => { fly = { from: camera.position.clone(), fromT: controls.target.clone(), t: 0 }; });

    // ---------- resize + loop ----------
    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w < 560 ? 50 : 36;
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(stage);
    resize();

    let visible = true;
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) loop(); }).observe(host);
    const clock = new THREE.Clock();
    let running = false;
    function loop() {
      if (running) return;
      running = true;
      const tick = () => {
        if (!visible) { running = false; return; }
        const dt = clock.getDelta();
        if (fly) {
          fly.t = Math.min(1, fly.t + dt / 0.9);
          const k = 1 - Math.pow(1 - fly.t, 3);
          camera.position.lerpVectors(fly.from, HOME, k);
          controls.target.lerpVectors(fly.fromT, TARGET, k);
          if (fly.t >= 1) fly = null;
        }
        if (!reduce) shaft.rotation.y += dt * 0.6; // slowly "turning the knob"
        if (beamOn) glow.material.opacity = 0.14 + 0.06 * Math.sin(performance.now() / 180);
        controls.update();
        renderer.render(scene, camera);
        requestAnimationFrame(tick);
      };
      tick();
    }
    host.classList.add("ready");
    loop();
  }
}
