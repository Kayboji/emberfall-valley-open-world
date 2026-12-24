// hud.js — everything the player reads at a glance: the quest card with
// its golden objective arrow and distance, the clock, the minimap, and
// the full valley map (M) with every landmark named.

import { WORLD, TAU, PLACES, RIVER, ROADS, coastX, shards, clamp } from "./world.js";
import { state, QUESTS, objectivePoint } from "./quests.js";

const $ = id => document.getElementById(id);
let toastTimer = 0;

export function toast(msg) {
  const el = $("toast");
  el.textContent = msg; el.style.display = "block";
  toastTimer = 3.2;
}
export function tickToast(dt) {
  toastTimer -= dt;
  if (toastTimer <= 0) $("toast").style.display = "none";
}

export function showQuest(n) {
  $("questTitle").textContent = QUESTS[n].title;
  $("questText").textContent = QUESTS[n].text;
  $("questBar").style.width = (n / 6 * 100) + "%";
}
export function showShards() {
  $("shardLine").textContent = `◆ Ember Shards ${state.shards} / 12`;
}

/* The objective arrow rotates toward the target and counts the paces,
   so the route is never a guess even off-road. */
export function updateObjective(player) {
  const target = objectivePoint(player);
  const arrow = $("objectiveArrow"), text = $("objectiveText");
  if (!target) { text.textContent = "Every shard found — free roam!"; return; }
  const dx = target.x - player.x, dy = target.y - player.y;
  const paces = Math.round(Math.hypot(dx, dy) / 10);
  arrow.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  text.textContent = paces < 9 ? `${target.label} — right here!`
                               : `${target.label} · ${paces} paces`;
}

let clockCache = "";
export function updateClock() {
  const h = Math.floor(state.minutes / 60), m = Math.floor(state.minutes % 60);
  const label = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  if (label === clockCache) return;
  clockCache = label;
  $("clockTime").textContent = label;
  const [icon, phase] =
    h < 5 ? ["🌙", "Night"] : h < 7 ? ["🌅", "Dawn"] : h < 11 ? ["☀️", "Morning"] :
    h < 15 ? ["☀️", "Midday"] : h < 17.5 ? ["🌤️", "Afternoon"] :
    h < 19.5 ? ["🌇", "Sunset"] : h < 21 ? ["🌆", "Dusk"] : ["🌙", "Night"];
  $("clockIcon").textContent = icon;
  $("clockPhase").textContent = phase;
}

/* Shared map painting for the minimap and the big map: sea, coast, river,
   roads, forest, shard glints, named landmarks, quest ring, hero dot. */
function paintMap(c, W, H, t, player, detailed) {
  const sx = W / WORLD.w, sy = H / WORLD.h;
  c.fillStyle = "#3a6fb5"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#69a04e"; c.beginPath(); c.moveTo(W, 0);
  for (let y = 0; y <= WORLD.h; y += 120) c.lineTo(coastX(y) * sx, y * sy);
  c.lineTo(W, H); c.closePath(); c.fill();
  c.fillStyle = "rgba(60,110,60,.85)";                                   // Whisperwood
  c.beginPath();
  c.ellipse(PLACES.forest.x * sx, PLACES.forest.y * sy, W * .11, H * .13, 0, 0, TAU);
  c.fill();
  c.strokeStyle = "rgba(240,214,160,.9)";                                // roads
  c.lineWidth = detailed ? 5 : 2; c.lineCap = "round";
  for (const road of ROADS) {
    c.beginPath();
    road.forEach(([x, y], i) => i ? c.lineTo(x * sx, y * sy) : c.moveTo(x * sx, y * sy));
    c.stroke();
  }
  c.strokeStyle = "#63b8d9"; c.lineWidth = detailed ? 7 : 3;             // river
  c.beginPath();
  RIVER.forEach(([x, y], i) => i ? c.lineTo(x * sx, y * sy) : c.moveTo(x * sx, y * sy));
  c.stroke();
  c.fillStyle = "#ffd696";                                               // shards
  for (const s of shards) {
    if (s.got) continue;
    c.beginPath(); c.arc(s.x * sx, s.y * sy, detailed ? 4.5 : 2, 0, TAU); c.fill();
  }
  c.textAlign = "center";
  for (const p of Object.values(PLACES)) {
    c.font = `${detailed ? 26 : 11}px sans-serif`;
    c.fillText(p.icon, p.x * sx, p.y * sy + (detailed ? 9 : 4));
    if (detailed) {
      c.font = "700 17px 'Segoe UI', system-ui, sans-serif";
      const w = c.measureText(p.name).width + 18;
      c.fillStyle = "rgba(20,12,44,.68)";
      c.beginPath(); c.roundRect(p.x * sx - w / 2, p.y * sy + 16, w, 26, 13); c.fill();
      c.fillStyle = "#fff3d6";
      c.fillText(p.name, p.x * sx, p.y * sy + 34);
    }
  }
  const target = QUESTS[state.quest].target;                             // quest ring
  if (target) {
    const p = PLACES[target], r = (detailed ? 30 : 9) + Math.sin(t * 4) * 3;
    c.strokeStyle = "#ffd23e"; c.lineWidth = detailed ? 4 : 2.4;
    c.beginPath(); c.arc(p.x * sx, p.y * sy, r, 0, TAU); c.stroke();
  }
  c.fillStyle = "#fff"; c.strokeStyle = "#3f7fbf";                       // hero
  c.lineWidth = detailed ? 3.5 : 2;
  c.beginPath();
  c.arc(player.x * sx, player.y * sy, detailed ? 9 : 4.6, 0, TAU);
  c.fill(); c.stroke();
}

export function drawMinimap(player, t) {
  const canvas = $("minimap");
  paintMap(canvas.getContext("2d"), canvas.width, canvas.height, t, player, false);
}
export function drawBigMap(player, t) {
  const canvas = $("bigmap");
  paintMap(canvas.getContext("2d"), canvas.width, canvas.height, t, player, true);
}
export function setMapOpen(open) {
  state.mapOpen = open;
  $("mapOverlay").style.display = open ? "flex" : "none";
}
export function setPrompt(html) {
  const el = $("prompt");
  if (html) { el.innerHTML = html; el.style.display = "block"; }
  else el.style.display = "none";
}
export function setStamina(v) {
  $("staminaBar").style.width = clamp(v, 0, 100) + "%";
}
