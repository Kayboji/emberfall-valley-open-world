// main.js — Emberfall Valley's conductor: keyboard input, hero movement
// (on foot and on Mochi), villager wandering, shard collecting, dialogue,
// quest advancement and the frame loop. World, story, art and HUD live in
// their own modules; this file wires them together.

import { WORLD, PLACES, npcs, shards, horse, blocked, riverDist,
  clamp, lerp, dist, rr, rnd } from "./world.js";
import { state, QUESTS, DIALOGUE } from "./quests.js";
import { chime, arpeggio } from "./audio.js";
import { toast, tickToast, showQuest, showShards, updateObjective,
  updateClock, drawMinimap, drawBigMap, setMapOpen, setPrompt,
  setStamina } from "./hud.js";
import { renderScene, burst, tickParticles, particles } from "./render.js";

const $ = id => document.getElementById(id);
const canvas = $("world"), ctx = canvas.getContext("2d");
const view = { w: innerWidth, h: innerHeight, dpr: 1 };
function resize() {
  view.dpr = Math.min(devicePixelRatio || 1, 2);
  view.w = innerWidth; view.h = innerHeight;
  canvas.width = view.w * view.dpr; canvas.height = view.h * view.dpr;
}
addEventListener("resize", resize); resize();

const player = { x: 1020, y: 1010, dir: 1, walk: 0, stamina: 100 };
const cam = { x: player.x, y: player.y };
const keys = {};
let dialogue = null;

/* ---------- quests ---------- */
function setQuest(n) {
  state.quest = n;
  showQuest(n);
  if (n > 0 && n < 6) {
    toast("✦ New quest: " + QUESTS[n].title);
    arpeggio([523, 659, 784], .11);
  }
}
function winGame() {
  state.won = true; setQuest(6);
  const mins = Math.floor(state.elapsed / 60), secs = Math.floor(state.elapsed % 60);
  $("winStats").innerHTML =
    `◆ Ember Shards found: <b>${state.shards} / 12</b><br>` +
    `⏱ Adventure time: <b>${mins}m ${secs}s</b>` +
    (state.shards === 12 ? "<br>🌟 Perfect — every shard recovered!"
                         : "<br>Psst… more shards still glimmer out there.");
  $("winOverlay").style.display = "flex";
  for (let i = 0; i < 5; i++)
    setTimeout(() => burst(player.x + rr(-260, 260), player.y + rr(-260, 60),
      ["#ffd696", "#ff9a9a", "#a8e6ff", "#c3b2ff"][i % 4], 46), i * 220);
  arpeggio([523, 659, 784, 1047], .15, "triangle", .12);
}
$("continueBtn").addEventListener("click", () => $("winOverlay").style.display = "none");

/* ---------- dialogue ---------- */
function showDialogue(name, lines, onDone) {
  dialogue = { name, lines, i: 0, onDone };
  $("dlgName").textContent = name;
  $("dlgText").textContent = lines[0];
  $("dialogue").style.display = "block";
  chime(660, .12, "triangle", .07);
}
function advanceDialogue() {
  if (!dialogue) return false;
  dialogue.i++;
  if (dialogue.i >= dialogue.lines.length) {
    const done = dialogue.onDone; dialogue = null;
    $("dialogue").style.display = "none";
    done && done();
  } else {
    $("dlgText").textContent = dialogue.lines[dialogue.i];
    chime(720, .1, "triangle", .06);
  }
  return true;
}
$("dialogue").addEventListener("click", advanceDialogue);

function talkTo(n) {
  showDialogue(n.name, DIALOGUE[n.id](), () => {
    if (n.id === "elder" && state.quest === 0) setQuest(state.shards >= 5 ? 2 : 1);
    else if (n.id === "elder" && state.quest === 5) winGame();
    else if (n.id === "captain" && state.quest === 4) {
      toast("🏮 The harbor lanterns flare to life!");
      burst(player.x, player.y - 30, "#ffb347", 40);
      arpeggio([587, 740, 880], .12);
      setQuest(5);
    }
  });
}
function lightLighthouse() {
  state.lighthouseLit = true;
  burst(PLACES.lighthouse.x, PLACES.lighthouse.y - 190, "#ffd696", 70);
  toast("🗼 The lighthouse beam sweeps the coast again!");
  arpeggio([392, 523, 659, 784], .13);
  if (state.quest === 2) setQuest(3);
}
function lightShrine() {
  state.shrineLit = true;
  burst(PLACES.shrine.x, PLACES.shrine.y - 60, "#ff9a9a", 60);
  toast("⛩️ Shrine bells ring across the valley!");
  arpeggio([880, 740, 880, 1175], .16, "sine", .1);
  if (state.quest === 3) setQuest(4);
}

/* What can the hero use right now? Pony first, then people, then places. */
function nearestAction() {
  if (horse.ridden)
    return { label: "Hop off Mochi the pony",
      run: () => { horse.ridden = false; toast("🐴 Mochi waits for you here"); } };
  if (dist(player.x, player.y, horse.x, horse.y) < 96)
    return { label: "Ride Mochi the pony — fast travel!",
      run: () => { horse.ridden = true;
        toast("🐴 Riding Mochi — hold Shift to gallop!");
        chime(587, .25, "triangle", .1); } };
  for (const n of npcs)
    if (dist(player.x, player.y, n.x, n.y) < 92)
      return { label: `Talk to ${n.name}`, run: () => talkTo(n) };
  const L = PLACES.lighthouse;
  if (!state.lighthouseLit && dist(player.x, player.y, L.x, L.y) < 140)
    return { label: state.shards >= 5 ? "Light the lighthouse lamp"
        : `The lamp needs 5 shards (you have ${state.shards})`,
      run: () => state.shards >= 5 ? lightLighthouse()
        : toast("◆ You need 5 Ember Shards first") };
  const S = PLACES.shrine;
  if (!state.shrineLit && dist(player.x, player.y, S.x, S.y) < 140)
    return { label: state.lighthouseLit ? "Kindle the shrine flame"
        : "The shrine flame is cold and dark",
      run: () => state.lighthouseLit ? lightShrine()
        : toast("🗼 Light the lighthouse first") };
  return null;
}
function interact() {
  if (!state.started || state.paused || state.mapOpen) return;
  if (advanceDialogue()) return;
  const a = nearestAction();
  if (a) a.run();
}

/* ---------- input ---------- */
addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k))
    e.preventDefault();
  if (k === "e" || e.key === " ") interact();
  if (k === "m" && state.started) setMapOpen(!state.mapOpen);
  if (k === "p" || k === "escape") {
    if (state.mapOpen) setMapOpen(false);
    else if (state.started) {
      state.paused = !state.paused;
      toast(state.paused ? "⏸ Paused — press P to resume" : "▶ Resumed");
    }
  }
  if (k === "n") state.muted = !state.muted;
});
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);
$("playBtn").addEventListener("click", () => {
  state.started = true;
  $("titleOverlay").style.display = "none";
  toast("🌇 Follow the path east to Emberfall Village");
  chime(784, .3, "triangle", .1);
});

/* ---------- simulation ---------- */
let heroMoving = false;
function update(dt) {
  tickToast(dt);
  if (state.paused || state.mapOpen) return;
  state.elapsed += state.started ? dt : 0;
  state.minutes = (state.minutes + dt * 2) % 1440;      // 1s real = 2 game minutes
  state.weatherT -= dt;
  if (state.weatherT <= 0) {
    state.weather = { petals: "clear",
      clear: rnd() < .5 ? "rain" : "petals", rain: "clear" }[state.weather];
    state.weatherT = rr(38, 60);
    if (state.started) toast({ petals: "🌸 Petals drift on the evening breeze",
      rain: "🌧 A soft rain rolls over the valley",
      clear: "✨ The sky clears" }[state.weather]);
  }

  let mx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  let my = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  const mag = Math.hypot(mx, my);
  heroMoving = mag > .1 && !dialogue && state.started;
  const sprinting = keys.shift && heroMoving && player.stamina > 1;
  player.stamina = clamp(player.stamina + (sprinting ? -26 : 15) * dt, 0, 100);
  if (heroMoving) {
    const inRiver = riverDist(player.x, player.y) < 52;
    let speed = (sprinting ? 345 : 215) * (inRiver ? .55 : 1);
    if (horse.ridden) speed = sprinting ? 560 : 385;    // pony beats walking
    mx /= Math.max(mag, 1); my /= Math.max(mag, 1);
    const nx = player.x + mx * speed * dt, ny = player.y + my * speed * dt;
    if (!blocked(nx, player.y)) player.x = nx;
    if (!blocked(player.x, ny)) player.y = ny;
    player.walk += dt * (sprinting ? 13 : 9.5);
    if (Math.abs(mx) > .25) player.dir = Math.sign(mx);
    if (inRiver && rnd() < .3)
      particles.push({ x: player.x + rr(-14, 14), y: player.y + 16,
        vx: rr(-20, 20), vy: rr(-46, -18), life: .5, t: 0,
        color: "#bfe9ff", s: rr(1.6, 3.2) });
  }
  if (horse.ridden) {
    horse.x = player.x; horse.y = player.y + 26; horse.dir = player.dir;
    horse.bob += dt * (heroMoving ? 11 : 2);
  }
  cam.x = lerp(cam.x, clamp(player.x, view.w / 2 - 160, WORLD.w - view.w / 2 + 160),
    1 - Math.pow(.0015, dt));
  cam.y = lerp(cam.y, clamp(player.y, view.h / 2 - 120, WORLD.h - view.h / 2 + 120),
    1 - Math.pow(.0015, dt));

  for (const n of npcs) {                                // villagers wander
    n.bob += dt * 6;
    if (dialogue || dist(player.x, player.y, n.x, n.y) < 110) {
      n.dir = player.x >= n.x ? 1 : -1; continue;
    }
    n.wait -= dt;
    if (n.wait <= 0) {
      n.tx = n.home[0] + rr(-n.wander, n.wander);
      n.ty = n.home[1] + rr(-n.wander * .7, n.wander * .7);
      n.wait = rr(2.5, 6);
    }
    const d = dist(n.x, n.y, n.tx, n.ty);
    if (d > 6) {
      n.x += (n.tx - n.x) / d * 42 * dt;
      n.y += (n.ty - n.y) / d * 42 * dt;
      n.dir = n.tx >= n.x ? 1 : -1;
    }
  }

  for (const s of shards) {                              // shard pickups
    if (s.got || dist(player.x, player.y, s.x, s.y) >= 46) continue;
    s.got = true; state.shards++; showShards();
    burst(s.x, s.y, "#ffd696", 26);
    chime(1047 + state.shards * 40, .3, "sine", .13);
    toast(`◆ Ember Shard collected!  ${state.shards} / 12`);
    if (state.quest === 1 && state.shards >= 5) setQuest(2);
  }
  tickParticles(dt);

  const a = state.started && !dialogue ? nearestAction() : null;
  setPrompt(a ? `<kbd>E</kbd>&nbsp; ${a.label}` : null);
  setStamina(player.stamina);
  updateObjective(player);
}

/* ---------- demo staging (screenshots / trying a scene) ----------
   ?scene=village|lighthouse|shrine|harbor|forest|map jumps the hero to a
   landmark at a photogenic hour; plain play never needs it. */
function stageScene(name) {
  const spots = {
    village:    { x: 1785, y: 1465, minutes: 18 * 60 + 20, quest: 1, shards: 3 },
    lighthouse: { x: 730,  y: 690,  minutes: 18 * 60 + 45, quest: 2, shards: 5, lit: true },
    shrine:     { x: 1850, y: 600,  minutes: 19 * 60 + 40, quest: 3, shards: 7, lit: true, shrine: true },
    harbor:     { x: 920,  y: 1960, minutes: 20 * 60 + 10, quest: 4, shards: 9, lit: true, shrine: true },
    forest:     { x: 2820, y: 900,  minutes: 17 * 60 + 10, quest: 1, shards: 2 },
    ride:       { x: 1500, y: 1240, minutes: 18 * 60 + 5,  quest: 1, shards: 4, ride: true },
    map:        { x: 1660, y: 1420, minutes: 18 * 60 + 20, quest: 2, shards: 5 },
  };
  const spot = spots[name];
  if (!spot) return;
  player.x = spot.x; player.y = spot.y; cam.x = spot.x; cam.y = spot.y;
  state.minutes = spot.minutes;
  state.shards = spot.shards; showShards();
  state.lighthouseLit = !!spot.lit; state.shrineLit = !!spot.shrine;
  if (spot.ride) { horse.ridden = true; horse.x = player.x; horse.y = player.y + 26; }
  setQuest(spot.quest);
  $("playBtn").click();
  $("toast").style.display = "none";       // staging starts with a clean HUD
  if (name === "map") setMapOpen(true);
}
const params = new URLSearchParams(location.search);
if (params.has("autostart")) $("playBtn").click();
if (params.get("scene")) stageScene(params.get("scene"));

/* ---------- frame loop ---------- */
setQuest(0); showShards();
if (params.get("scene")) stageScene(params.get("scene"));  // re-apply after init
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  const t = now / 1000;
  update(dt);
  renderScene(ctx, view, cam, player, heroMoving, t);
  drawMinimap(player, t);
  if (state.mapOpen) drawBigMap(player, t);
  updateClock();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
