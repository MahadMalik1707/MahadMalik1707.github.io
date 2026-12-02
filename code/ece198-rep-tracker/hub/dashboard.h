// AUTO-GENERATED from dashboard.html by tools/make_dashboard_header.ps1
// Do not edit here - edit dashboard.html and re-run the script.
#pragma once
#include <pgmspace.h>
const char DASHBOARD_HTML[] PROGMEM = R"DASH(<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>Class Monitor</title>
<style>
:root{
  --bg:#f3f4f6;--card:#ffffff;--ink:#14171c;--muted:#5b6472;--line:#dfe3e8;
  --ok:#1f8a4c;--ok-bg:#e6f4ec;--warn:#a86100;--warn-bg:#fff2dc;
  --bad:#c62828;--bad-bg:#fde8e8;--done:#2457c5;--done-bg:#e5edfc;
  --off:#7a828e;--off-bg:#eceef1;--accent:#2457c5;--track:#e7eaee;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){
    --bg:#111418;--card:#1b1f25;--ink:#eef1f5;--muted:#9aa4b2;--line:#2c323b;
    --ok:#4cc27e;--ok-bg:#16301f;--warn:#f0a43a;--warn-bg:#352813;
    --bad:#ff6b6b;--bad-bg:#3a1a1a;--done:#7aa5ff;--done-bg:#18243d;
    --off:#8a929e;--off-bg:#23272e;--accent:#7aa5ff;--track:#2a3038;
  }
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-tap-highlight-color:transparent}
header{position:sticky;top:0;z-index:5;background:var(--card);border-bottom:1px solid var(--line);padding:10px 16px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}
h1{font-size:19px;margin:0;font-weight:700}
.conn{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:13px}
.dot{width:10px;height:10px;border-radius:50%;background:var(--off)}
.dot.on{background:var(--ok)}
.summary{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}
.chip{border-radius:999px;padding:4px 11px;font-weight:600;font-size:13px;white-space:nowrap}
.chip.bad{background:var(--bad-bg);color:var(--bad)} .chip.warn{background:var(--warn-bg);color:var(--warn)}
.chip.ok{background:var(--ok-bg);color:var(--ok)} .chip.done{background:var(--done-bg);color:var(--done)}
.chip.off{background:var(--off-bg);color:var(--off)}
.demo{background:#7c3aed;color:#fff;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:700}
button{font:inherit;font-weight:600;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:9px 14px;cursor:pointer;min-height:42px}
button.primary{background:var(--accent);border-color:var(--accent);color:#fff}
button:active{transform:scale(.98)}
.setup{background:var(--card);border-bottom:1px solid var(--line);padding:10px 16px}
.setup summary{cursor:pointer;font-weight:600;color:var(--muted);padding:4px 0}
.form{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end;margin-top:8px}
.form label{display:flex;flex-direction:column;font-size:12px;color:var(--muted);gap:3px}
.form input,.form select{font:inherit;font-size:16px;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);width:110px}
.form select{width:200px}
.actions{display:flex;gap:8px;flex-wrap:wrap}
#alerts{padding:0 16px}
.alert{margin-top:10px;background:var(--bad-bg);color:var(--bad);border-radius:10px;padding:8px 12px;font-weight:600;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.alert .who{background:var(--card);border:1px solid var(--bad);border-radius:999px;padding:4px 10px;cursor:pointer;font-weight:500;font-size:14px}
main{padding:14px 16px 40px;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-left:6px solid var(--off);border-radius:14px;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;gap:8px;min-width:0}
.card.bad{border-left-color:var(--bad);box-shadow:0 0 0 2px var(--bad) inset}
.card.warn{border-left-color:var(--warn)} .card.ok{border-left-color:var(--ok)}
.card.done{border-left-color:var(--done)} .card.off{opacity:.65}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.name{font-weight:700;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sub{color:var(--muted);font-size:12px}
.reps{display:flex;align-items:baseline;gap:6px}
.reps b{font-size:30px;line-height:1}
.reps span{color:var(--muted)}
.bar{height:8px;background:var(--track);border-radius:4px;overflow:hidden}
.bar>i{display:block;height:100%;background:var(--ok);border-radius:4px;transition:width .3s}
.gauge{position:relative;height:16px;background:var(--track);border-radius:8px;overflow:hidden}
.gauge .zone{position:absolute;top:0;bottom:0;background:var(--ok-bg);border-left:2px solid var(--ok);border-right:2px dashed var(--ok)}
.gauge .fill{position:absolute;left:0;top:4px;bottom:4px;background:var(--accent);border-radius:4px;transition:width .15s linear}
.stats{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);gap:8px}
.stats b{color:var(--ink)} .stats span{white-space:nowrap}
.stats{flex-wrap:wrap}
.issue{font-size:13px;font-weight:600;min-height:18px}
.issue.bad{color:var(--bad)} .issue.warn{color:var(--warn)} .issue.ok{color:var(--ok)}
.hist{display:flex;gap:4px}
.hist i{width:12px;height:12px;border-radius:3px;background:var(--track)}
.hist i.g{background:var(--ok)} .hist i.b{background:var(--bad)}
.empty{grid-column:1/-1;text-align:center;color:var(--muted);padding:60px 10px}
dialog{border:none;border-radius:16px;padding:0;background:var(--card);color:var(--ink);width:min(440px,calc(100vw - 32px))}
dialog::backdrop{background:rgba(0,0,0,.4)}
.dlg{padding:18px;display:flex;flex-direction:column;gap:12px}
.dlg h2{margin:0;font-size:18px}
.dlg .form input{width:100%}
.dlg .form label{flex:1 1 120px}
.note{font-size:12px;color:var(--muted)}
@media (max-width:600px){ .summary{margin-left:0} .form select{width:100%} }
</style>
</head>
<body>
<header>
  <h1>Class Monitor</h1>
  <span id="demoTag" class="demo" hidden>DEMO – simulated bands</span>
  <span class="conn"><span id="connDot" class="dot"></span><span id="connText">Connecting…</span></span>
  <div class="summary" id="summary"></div>
  <button id="chimeBtn" title="Play a sound when someone needs help">🔕 Sound off</button>
</header>

<details class="setup" id="setupBox" open>
  <summary>Exercise setup &amp; class controls</summary>
  <div class="form">
    <label>Exercise
      <select id="preset"></select></label>
    <label>Reps per set <input id="fReps" type="number" min="1" max="500"></label>
    <label>Target angle (°) <input id="fRom" type="number" min="10" max="180"></label>
    <label>Fastest rep (s) <input id="fMin" type="number" step="0.1" min="0.1"></label>
    <label>Slowest rep (s) <input id="fMax" type="number" step="0.1" min="0.2"></label>
    <label>Max speed (°/s) <input id="fSpd" type="number" min="30" max="2000"></label>
    <div class="actions">
      <button class="primary" id="applyBtn">Send to all bands</button>
      <button id="startBtn">Start new set</button>
      <button id="calBtn">Calibrate all</button>
    </div>
  </div>
  <p class="note">Calibrate: everyone holds the limb still at the starting position for 2 seconds. Start new set: resets everyone's rep count to 0.</p>
</details>

<div id="alerts"></div>
<main id="grid"><div class="empty">Waiting for bands… make sure they are switched on.</div></main>

<dialog id="dlg">
  <form method="dialog" class="dlg" id="dlgForm">
    <h2 id="dlgTitle">Band</h2>
    <div class="form">
      <label>Participant name <input id="dName" type="text" maxlength="24" autocomplete="off"></label>
    </div>
    <div class="form">
      <label>Their reps (dose) <input id="dReps" type="number" min="1" max="500" placeholder="class default"></label>
      <label>Their target angle (°) <input id="dRom" type="number" min="10" max="180" placeholder="class default"></label>
    </div>
    <p class="note">Leave blank to use the class settings. Names stay on this tablet only.</p>
    <div class="actions">
      <button type="button" class="primary" id="dSave">Save</button>
      <button type="button" id="dCal">Calibrate band</button>
      <button type="button" id="dStart">Restart their set</button>
      <button value="cancel">Close</button>
    </div>
  </form>
</dialog>

<script>
"use strict";
// ---------- flags (must match protocol.h) ----------
const F = {PARTIAL:1, TOO_FAST:2, TOO_SLOW:4, TOO_HIGH:8, OVER_REPS:16, INACTIVE:32, NOT_CAL:64, DONE:128};
const REP_BAD = F.PARTIAL|F.TOO_FAST|F.TOO_SLOW|F.TOO_HIGH;
const OFFLINE_MS = 3000;     // no packet for this long = band offline
const BAD_STREAK_ALERT = 2;  // this many bad reps in a row = needs help

const PRESETS = [
  {name:"Front arm raise",           reps:10, rom:90,  min:1.2, max:6, spd:250},
  {name:"Side (lateral) arm raise",  reps:10, rom:80,  min:1.2, max:6, spd:250},
  {name:"Bicep curl",                reps:12, rom:110, min:1.0, max:6, spd:300},
  {name:"Seated knee extension",     reps:10, rom:70,  min:1.2, max:6, spd:250},
  {name:"Standing leg raise (side)", reps:10, rom:35,  min:1.0, max:6, spd:200},
  {name:"Custom",                    reps:10, rom:90,  min:1.2, max:6, spd:300},
];

// ---------- small storage helpers (tablet-only) ----------
function load(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } }
function save(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
let people = load("cc.people", {});   // id -> {name, reps, rom}
let setup  = load("cc.setup", {preset:0, ...PRESETS[0]});
let chime  = false;

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const personName = id => (people[id] && people[id].name) || ("Band " + id);

// ---------- transport: real hub or simulator ----------
const DEMO = location.protocol === "file:" || new URLSearchParams(location.search).has("demo");
const hub = DEMO ? makeSimulator() : {
  data: () => fetch("/data", {cache:"no-store"}).then(r => { if(!r.ok) throw 0; return r.json(); }),
  cmd:  q  => fetch("/cmd?" + new URLSearchParams(q)).then(r => { if(!r.ok) throw 0; }),
};
$("demoTag").hidden = !DEMO;

// ---------- deciding who needs attention ----------
function badStreak(b){ let n = 0; for(let i=0;i<b.hc;i++){ if(b.hist>>i & 1) break; n++; } return n; }

function describeRep(flags, b){
  const out = [];
  if(flags & F.PARTIAL)  out.push(`Not reaching full range (${Math.round(b.pk)}° of ${b.rom}°)`);
  if(flags & F.TOO_HIGH) out.push(`Going past safe range (${Math.round(b.pk)}°)`);
  if(flags & F.TOO_FAST) out.push(`Moving too fast (${(b.dur/1000).toFixed(1)} s rep)`);
  if(flags & F.TOO_SLOW) out.push("Moving too slowly / stuck mid-rep");
  return out.join(" · ");
}

function shortReason(flags){
  return flags & F.PARTIAL ? "range too small" : flags & F.TOO_HIGH ? "going too far"
       : flags & F.TOO_FAST ? "too fast" : "too slow";
}
function assess(b){
  if(b.age > OFFLINE_MS) return {level:"off", label:"Offline", text:"No signal – check band battery / range"};
  if(b.live & F.NOT_CAL) return {level:"bad", label:"Needs help", short:"not calibrated", text:"Band not calibrated – tap to calibrate"};
  if(b.live & F.OVER_REPS) return {level:"bad", label:"Needs help", short:"too many reps", text:`Over-doing it: ${b.reps} of ${b.tr} reps`};
  const streak = badStreak(b);
  if(streak >= BAD_STREAK_ALERT) return {level:"bad", label:"Needs help", short:shortReason(b.last), text:`${streak} bad reps in a row: ${describeRep(b.last, b)}`};
  if((b.live & F.TOO_SLOW) && b.inRep) return {level:"bad", label:"Needs help", short:"stuck mid-rep", text:"Stuck mid-rep for a long time"};
  if(b.live & F.INACTIVE) return {level:"bad", label:"Needs help", short:"stopped", text:"Stopped exercising before finishing"};
  if(b.live & F.DONE) return {level:"done", label:"Done", text:"Set complete ✓"};
  if(streak === 1) return {level:"warn", label:"Watch", text:describeRep(b.last, b)};
  if(b.reps === 0) return {level:"ok", label:"Ready", text:"Waiting for first rep"};
  return {level:"ok", label:"On track", text:"Good form"};
}

// ---------- rendering ----------
let lastLevels = {}, lastData = null;

function render(data){
  lastData = data;
  const bands = data.bands.map(b => ({...b, a: assess(b)}));
  const rank = {bad:0, warn:1, ok:2, done:3, off:4};
  bands.sort((x,y) => rank[x.a.level]-rank[y.a.level] || x.id-y.id);

  const count = {bad:0, warn:0, ok:0, done:0, off:0};
  bands.forEach(b => count[b.a.level]++);
  $("summary").innerHTML =
    (count.bad  ? `<span class="chip bad">${count.bad} need help</span>` : "") +
    (count.warn ? `<span class="chip warn">${count.warn} to watch</span>` : "") +
    `<span class="chip ok">${count.ok} on track</span>` +
    (count.done ? `<span class="chip done">${count.done} done</span>` : "") +
    (count.off  ? `<span class="chip off">${count.off} offline</span>` : "");

  const bad = bands.filter(b => b.a.level === "bad");
  $("alerts").innerHTML = bad.length ? `<div class="alert">⚠ Go help: ` + bad.map(b =>
    `<span class="who" data-id="${b.id}"><b>${esc(personName(b.id))}</b> · ${esc(b.a.short)}</span>`).join("") + `</div>` : "";

  // sound when someone newly needs help
  let newlyBad = false;
  bands.forEach(b => { if(b.a.level === "bad" && lastLevels[b.id] !== "bad") newlyBad = true; lastLevels[b.id] = b.a.level; });
  if(newlyBad && chime) beep();

  if(!bands.length){ $("grid").innerHTML = `<div class="empty">Waiting for bands… make sure they are switched on.</div>`; return; }
  $("grid").innerHTML = bands.map(cardHTML).join("");
}

function cardHTML(b){
  const scale = Math.max(b.rom * 1.5, 40);
  const pct = v => Math.max(0, Math.min(100, v / scale * 100));
  const zoneL = pct(b.rom * 0.85), zoneR = pct(b.rom + Math.max(25, b.rom * 0.25));
  const repPct = b.tr ? Math.min(100, b.reps / b.tr * 100) : 0;
  let hist = "";
  for(let i = 7; i >= 0; i--) hist += `<i class="${i < b.hc ? ((b.hist>>i & 1) ? "g" : "b") : ""}"></i>`;
  const issueLevel = b.a.level === "off" ? "" : (b.a.level === "done" ? "ok" : b.a.level);
  const over = b.reps > b.tr;
  return `<div class="card ${b.a.level}" data-id="${b.id}">
    <div class="top">
      <div style="min-width:0"><div class="name">${esc(personName(b.id))}</div>
        <div class="sub">Band ${b.id} · target ${b.rom}°${b.cv !== b.want && b.want ? " · updating…" : ""}</div></div>
      <span class="chip ${b.a.level}">${b.a.label}</span>
    </div>
    <div class="reps"><b>${b.reps}</b><span>/ ${b.tr} reps</span>
      <span style="margin-left:auto">${b.reps ? Math.round(b.good / b.reps * 100) + "% good" : ""}</span></div>
    <div class="bar"><i style="width:${repPct}%;${over ? "background:var(--bad)" : ""}"></i></div>
    <div class="gauge" title="Live angle; green zone = target">
      <div class="zone" style="left:${zoneL}%;width:${zoneR - zoneL}%"></div>
      <div class="fill" style="width:${pct(b.ang)}%"></div>
    </div>
    <div class="stats"><span>Angle <b>${Math.round(b.ang)}°</b></span><span>Speed <b>${b.spd}°/s</b></span>
      <span>Last <b>${b.reps ? Math.round(b.pk) + "° · " + (b.dur/1000).toFixed(1) + "s" : "–"}</b></span></div>
    <div class="hist" title="Last 8 reps (newest right)">${hist}</div>
    <div class="issue ${issueLevel}">${esc(b.a.text)}</div>
  </div>`;
}

let ctx;
function beep(){
  try{
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.2, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    o.start(); o.stop(ctx.currentTime + 0.5);
  }catch(e){}
}

// ---------- polling loop ----------
let failures = 0;
async function poll(){
  try{
    const data = await hub.data();
    failures = 0;
    $("connDot").className = "dot on";
    $("connText").textContent = DEMO ? "Simulated" : "Connected to hub";
    render(data);
  }catch(e){
    if(++failures > 2){
      $("connDot").className = "dot";
      $("connText").textContent = "Hub not reachable – is the iPad on the CCCARE-Hub Wi-Fi?";
    }
  }
  setTimeout(poll, 250);
}

// ---------- class setup ----------
function fillSetup(){
  $("preset").innerHTML = PRESETS.map((p,i) => `<option value="${i}">${esc(p.name)}</option>`).join("");
  $("preset").value = setup.preset;
  $("fReps").value = setup.reps; $("fRom").value = setup.rom;
  $("fMin").value = setup.min;   $("fMax").value = setup.max; $("fSpd").value = setup.spd;
}
function readSetup(){
  setup = {preset:+$("preset").value, reps:+$("fReps").value, rom:+$("fRom").value,
           min:+$("fMin").value, max:+$("fMax").value, spd:+$("fSpd").value};
  save("cc.setup", setup);
}
function cfgQuery(band, over){
  over = over || {};
  return {c:"config", band, reps: over.reps || setup.reps, rom: over.rom || setup.rom,
          min: Math.round(setup.min * 1000), max: Math.round(setup.max * 1000), spd: setup.spd};
}
async function sendAll(){
  readSetup();
  await hub.cmd(cfgQuery(255));
  for(const id in people){                     // personal doses override class settings
    const p = people[id];
    if(p.reps || p.rom) await hub.cmd(cfgQuery(+id, p));
  }
}
$("preset").onchange = () => {
  const p = PRESETS[+$("preset").value];
  Object.assign(setup, p, {preset:+$("preset").value}); delete setup.name;
  fillSetup(); save("cc.setup", setup);
};
["fReps","fRom","fMin","fMax","fSpd"].forEach(id => $(id).onchange = readSetup);
function flash(btn, text){ const t = btn.textContent; btn.textContent = text; setTimeout(() => btn.textContent = t, 1500); }
$("applyBtn").onclick = e => sendAll().then(() => flash(e.target, "Sent ✓"), () => flash(e.target, "Failed"));
$("startBtn").onclick = e => hub.cmd({c:"start", band:255}).then(() => flash(e.target, "Started ✓"), () => flash(e.target, "Failed"));
$("calBtn").onclick = e => { if(confirm("Everyone holds still at the starting position for 2 seconds. Calibrate now?"))
  hub.cmd({c:"calibrate", band:255}).then(() => flash(e.target, "Calibrating…"), () => flash(e.target, "Failed")); };
$("chimeBtn").onclick = () => { chime = !chime; $("chimeBtn").textContent = chime ? "🔔 Sound on" : "🔕 Sound off"; if(chime) beep(); };

// ---------- per-person dialog ----------
let dlgId = 0;
function openPerson(id){
  dlgId = id;
  const p = people[id] || {};
  $("dlgTitle").textContent = "Band " + id;
  $("dName").value = p.name || ""; $("dReps").value = p.reps || ""; $("dRom").value = p.rom || "";
  $("dlg").showModal();
}
document.addEventListener("click", e => {
  const el = e.target.closest(".card, .who");
  if(el) openPerson(+el.dataset.id);
});
$("dSave").onclick = async () => {
  const p = {name: $("dName").value.trim(), reps: +$("dReps").value || 0, rom: +$("dRom").value || 0};
  people[dlgId] = p; save("cc.people", people);
  readSetup();
  try{ await hub.cmd(cfgQuery(dlgId, p)); }catch(e){}
  $("dlg").close(); if(lastData) render(lastData);
};
$("dCal").onclick   = () => hub.cmd({c:"calibrate", band:dlgId}).then(() => flash($("dCal"), "Calibrating…"));
$("dStart").onclick = () => hub.cmd({c:"start", band:dlgId}).then(() => flash($("dStart"), "Restarted ✓"));

// ---------- simulator (demo mode only) ----------
// 12 virtual participants running the same rep logic as the band firmware.
function makeSimulator(){
  const names = ["Margaret","Frank","Doris","Walter","Joan","Harold","Ruth","George","Edna","Albert","Betty","Ernest"];
  const t0 = performance.now();
  const now = () => performance.now() - t0;
  // behaviour: amp = fraction of target reached, period seconds per rep
  const kinds = [{amp:1.0,per:3.2},{amp:1.0,per:3.0},{amp:0.6,per:3.2},{amp:1.0,per:1.0},{amp:1.0,per:3.5},
                 {amp:1.05,per:2.8},{amp:1.0,per:3.0,stopAt:25},{amp:1.0,per:3.3},{amp:1.0,per:2.0,extra:true},
                 {amp:1.0,per:3.1,offAt:40},{amp:1.6,per:3.0},{amp:0.92,per:3.6}];
  const sims = kinds.map((k,i) => ({id:i+1, ...k, cfg:{reps:10, rom:90, min:1200, max:6000, spd:250},
    cv:0, want:0, phase:Math.random()*2, reps:0, good:0, hist:0, hc:0, last:0, pk:0, dur:0, pks:0,
    inRep:false, start:0, peak:0, peakS:0, lastAct:0, active:true, cal:true, prevAng:0}));
  sims.forEach(s => people[s.id] = people[s.id] || {name:names[s.id-1]});
  let ver = 1;
  function step(s, t){
    const c = s.cfg, tSec = t/1000 + s.phase;
    let target = c.rom * s.amp;
    const stopped = (s.stopAt && t/1000 > s.stopAt) || (!s.extra && s.reps >= c.reps);
    let ang = stopped ? 2 : Math.max(0, target * (0.5 - 0.5 * Math.cos(2*Math.PI*tSec/s.per)));
    ang += Math.random()*2;
    const spd = Math.abs(ang - s.prevAng) / 0.05; s.prevAng = ang;  // stepped at 20 Hz
    s.ang = ang; s.spd = Math.round(spd);
    const st = Math.max(12, c.rom*0.3), en = Math.max(8, c.rom*0.15);
    if(!s.inRep){ if(ang > st){ s.inRep = true; s.start = t; s.peak = ang; s.peakS = spd; s.lastAct = t; } return; }
    s.peak = Math.max(s.peak, ang); s.peakS = Math.max(s.peakS, spd);
    if(ang >= en) return;
    s.inRep = false; const dur = t - s.start; if(dur < 250) return;
    let f = 0;
    if(s.peak < c.rom*0.85) f |= F.PARTIAL;
    if(s.peak > c.rom + Math.max(25, c.rom*0.25)) f |= F.TOO_HIGH;
    if(dur < c.min || s.peakS > c.spd) f |= F.TOO_FAST;
    if(dur > c.max) f |= F.TOO_SLOW;
    s.reps++; if(!f) s.good++; s.hist = ((s.hist<<1) | (f?0:1)) & 255; s.hc = Math.min(8, s.hc+1);
    s.last = f; s.pk = s.peak; s.dur = dur; s.pks = s.peakS; s.lastAct = t;
  }
  return {
    data: async () => {
      const t = now();
      return {t, bands: sims.map(s => {
        s.simT = s.simT || 0;
        while(s.simT + 50 <= t){ s.simT += 50; step(s, s.simT); }
        const c = s.cfg; let live = s.cal ? 0 : F.NOT_CAL;
        if(s.reps > c.reps) live |= F.OVER_REPS; else if(s.reps === c.reps) live |= F.DONE;
        if(s.active && !s.inRep && s.reps < c.reps && t - s.lastAct > 20000) live |= F.INACTIVE;
        return {id:s.id, age: s.offAt && t/1000 > s.offAt ? 9999 : 40 + Math.round(Math.random()*80),
          ang:s.ang, spd:s.spd, reps:s.reps, good:s.good, inRep:+s.inRep, live, last:s.last, hist:s.hist,
          hc:s.hc, pk:s.pk, dur:s.dur, pks:s.pks, tr:c.reps, rom:c.rom, cv:s.cv, want:s.want};
      })};
    },
    cmd: async q => {
      const targets = sims.filter(s => +q.band === 255 || s.id === +q.band);
      targets.forEach(s => {
        if(q.c === "config"){ s.cfg = {reps:+q.reps, rom:+q.rom, min:+q.min, max:+q.max, spd:+q.spd}; s.cv = s.want = ver; }
        if(q.c === "start"){ Object.assign(s, {reps:0, good:0, hist:0, hc:0, last:0, inRep:false, lastAct:now(), active:true}); s.stopAt = s.stopAt ? now()/1000 + 15 : 0; }
        if(q.c === "calibrate"){ s.cal = true; }
      });
      if(q.c === "config") ver++;
    },
  };
}

fillSetup();
try{ if(localStorage.getItem("cc.setup")) $("setupBox").open = false; }catch(e){}
poll();
</script>
</body>
</html>
)DASH";
