// Interactive viewer for the ECE 198 rep tracker enclosure, loaded from my Autodesk Fusion STL exports.
// Units are millimetres. The STL files are Z-up and already placed as an assembly (lid closed).
import * as THREE from "three";
import { OrbitControls } from "three/addons/OrbitControls.js";
import { STLLoader } from "three/addons/STLLoader.js";

const host = document.getElementById("case3d");
if (host) {
  let started = false;
  const io = new IntersectionObserver((e) => {
    if (e[0].isIntersecting && !started) { started = true; build(); }
  }, { rootMargin: "200px" });
  io.observe(host);
}

function build() {
  const stage = host.querySelector(".m3-stage");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (err) {
    stage.innerHTML = '<p class="m3-fallback">3D view needs WebGL, which isn\'t available in this browser. The Fusion renders below show the same model.</p>';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0c1511, 260, 600);
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 2000);
  const HOME = new THREE.Vector3(95, 85, 120);
  const TARGET = new THREE.Vector3(0, 12, 0);
  camera.position.copy(HOME);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 60;
  controls.maxDistance = 420;
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 1.1;

  scene.add(new THREE.HemisphereLight(0xe6eeff, 0x1a2420, 1.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(90, 160, 110);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120, near: 10, far: 500 });
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xe8a75a, 0.8);
  rim.position.set(-120, 60, -140);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(900, 64), new THREE.MeshStandardMaterial({ color: 0x1c232b, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(400, 40, 0x3a5045, 0x22302a);
  grid.position.y = 0.05;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  scene.add(grid);

  const caseMat = new THREE.MeshStandardMaterial({ color: 0xb9bec3, roughness: 0.55, metalness: 0.05 });
  const lidMat = new THREE.MeshStandardMaterial({ color: 0xd8dcdf, roughness: 0.5, metalness: 0.05 });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x1e2428, transparent: true, opacity: 0.55 });

  const root = new THREE.Group();
  root.rotation.x = -Math.PI / 2; // STL is Z-up; scene is Y-up
  scene.add(root);

  function addMesh(geo, material) {
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true; mesh.receiveShadow = true;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edgeMat);
    mesh.add(edges);
    return mesh;
  }

  const loader = new STLLoader();
  const load = (url) => new Promise((res, rej) => loader.load(url, res, undefined, rej));
  let lid = null, caseMesh = null;
  Promise.all([load("assets/models/rep-tracker-case.stl"), load("assets/models/rep-tracker-lid.stl")])
    .then(([caseGeo, lidGeo]) => {
      caseMesh = addMesh(caseGeo, caseMat);
      const lidMesh = addMesh(lidGeo, lidMat);
      // hinge the lid about its long edge (x = +16.75 mm, top z = 33.1 mm in STL coordinates)
      lid = new THREE.Group();
      lid.position.set(16.75, 0, 33.1);
      lidMesh.position.set(-16.75, 0, -33.1);
      lid.add(lidMesh);
      root.add(caseMesh, lid);
      host.classList.add("ready");
    })
    .catch(() => { stage.querySelector(".m3-loading").textContent = "Couldn't load the 3D model."; });

  // Lid open/close: lift (STL z) then swing back around the long edge
  let open = 0, openTarget = 0;
  const lidBtn = host.querySelector("[data-act=lid]");
  lidBtn.addEventListener("click", () => {
    openTarget = openTarget ? 0 : 1;
    lidBtn.textContent = openTarget ? "Close lid" : "Open lid";
    controls.autoRotate = false;
    rotBtn.textContent = "Auto-rotate: off";
  });
  const xrayBtn = host.querySelector("[data-act=xray]");
  let xray = false;
  xrayBtn.addEventListener("click", () => {
    xray = !xray;
    [caseMat, lidMat].forEach((m) => { m.transparent = xray; m.opacity = xray ? 0.35 : 1; m.depthWrite = !xray; m.needsUpdate = true; });
    edgeMat.opacity = xray ? 0.9 : 0.55;
    edgeMat.color.setHex(xray ? 0xe8a75a : 0x1e2428);
    xrayBtn.textContent = xray ? "X-ray: on" : "X-ray: off";
  });
  const rotBtn = host.querySelector("[data-act=rotate]");
  rotBtn.textContent = controls.autoRotate ? "Auto-rotate: on" : "Auto-rotate: off";
  rotBtn.addEventListener("click", () => { controls.autoRotate = !controls.autoRotate; rotBtn.textContent = controls.autoRotate ? "Auto-rotate: on" : "Auto-rotate: off"; });
  controls.addEventListener("start", () => { controls.autoRotate = false; rotBtn.textContent = "Auto-rotate: off"; });
  let fly = null;
  host.querySelector("[data-act=reset]").addEventListener("click", () => { fly = { from: camera.position.clone(), fromT: controls.target.clone(), t: 0 }; });

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 560 ? 46 : 34;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  let visible = true, running = false;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) loop(); }).observe(host);
  const clock = new THREE.Clock();
  function loop() {
    if (running) return;
    running = true;
    const tick = () => {
      if (!visible) { running = false; return; }
      const dt = Math.min(0.05, clock.getDelta());
      open += (openTarget - open) * (reduce ? 1 : Math.min(1, dt * 5));
      if (lid) {
        const lift = Math.min(1, open * 2), swing = Math.max(0, open * 2 - 1);
        lid.position.z = 33.1 + lift * 10;            // lift straight up first
        lid.rotation.y = swing * 0.95;                // then swing open about the long edge
      }
      if (fly) {
        fly.t = Math.min(1, fly.t + dt / 0.9);
        const k = 1 - Math.pow(1 - fly.t, 3);
        camera.position.lerpVectors(fly.from, HOME, k);
        controls.target.lerpVectors(fly.fromT, TARGET, k);
        if (fly.t >= 1) fly = null;
      }
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    };
    tick();
  }
  loop();
}
