// landmarks.js — the places worth walking to: the striped lighthouse with
// its rotating beam, the torii shrine, the lantern harbor with bobbing
// boats, the fountain village, houses with smoking chimneys, roadside
// lanterns and the glowing Ember Shards themselves.

import { PLACES, TAU } from "./world.js";
import { state } from "./quests.js";
import { softShadow, radialGlow, drawNamePlate } from "./characters.js";

export function drawTree(ctx, tr, t) {
  const sway = Math.sin(t * 1.1 + tr.sway) * 3 * tr.s;
  softShadow(ctx, tr.x, tr.y + 6, 30 * tr.s);
  ctx.fillStyle = "#6e4525";
  ctx.fillRect(tr.x - 5 * tr.s, tr.y - 26 * tr.s, 10 * tr.s, 30 * tr.s);
  if (tr.pine) {
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * tr.s, y = tr.y - (26 + i * 30) * tr.s;
      ctx.fillStyle = ["#2c6e49", "#35855a", "#419c68"][i];
      ctx.beginPath();
      ctx.moveTo(tr.x - w + sway * i * .4, y);
      ctx.lineTo(tr.x + sway * (i + 1) * .4, y - 52 * tr.s);
      ctx.lineTo(tr.x + w + sway * i * .4, y);
      ctx.closePath(); ctx.fill();
    }
  } else {
    const cols = tr.tone < .22 ? ["#e8875a", "#f2a65a", "#ffc46b"]
                               : ["#3d8b4f", "#4fae5f", "#79c76f"];
    [[0,-58,42],[-30,-38,30],[30,-38,30],[0,-84,30]].forEach(([dx, dy, r], i) => {
      ctx.fillStyle = cols[i % 3]; ctx.beginPath();
      ctx.arc(tr.x + dx * tr.s + sway, tr.y + dy * tr.s, r * tr.s, 0, TAU); ctx.fill();
    });
    ctx.fillStyle = "rgba(255,255,255,.20)"; ctx.beginPath();
    ctx.arc(tr.x - 14 * tr.s + sway, tr.y - 74 * tr.s, 15 * tr.s, 0, TAU); ctx.fill();
  }
}

export function drawHouse(ctx, h, t, night) {
  const s = h.s;
  softShadow(ctx, h.x, h.y + 40 * s, 74 * s);
  ctx.fillStyle = "#f3e3c2"; ctx.fillRect(h.x - 56*s, h.y - 34*s, 112*s, 76*s);
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(h.x - 56*s, h.y + 26*s, 112*s, 16*s);
  ctx.fillStyle = `hsl(${h.hue} 62% 46%)`; ctx.beginPath();              // roof
  ctx.moveTo(h.x - 68*s, h.y - 30*s); ctx.lineTo(h.x, h.y - 92*s);
  ctx.lineTo(h.x + 68*s, h.y - 30*s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `hsl(${h.hue} 62% 36%)`; ctx.beginPath();
  ctx.moveTo(h.x, h.y - 92*s); ctx.lineTo(h.x + 68*s, h.y - 30*s);
  ctx.lineTo(h.x, h.y - 30*s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a4a28"; ctx.fillRect(h.x - 13*s, h.y - 2*s, 26*s, 44*s);  // door
  ctx.fillStyle = "#ffd696"; ctx.beginPath();
  ctx.arc(h.x + 7*s, h.y + 20*s, 3*s, 0, TAU); ctx.fill();
  for (const dx of [-36, 36]) {                                          // windows
    ctx.fillStyle = night > .25 ? "#ffd76e" : "#a8d4e6";
    ctx.fillRect(h.x + dx*s - 11*s, h.y - 16*s, 22*s, 24*s);
    ctx.strokeStyle = "#7a4a28"; ctx.lineWidth = 3*s;
    ctx.strokeRect(h.x + dx*s - 11*s, h.y - 16*s, 22*s, 24*s);
    ctx.beginPath(); ctx.moveTo(h.x + dx*s, h.y - 16*s);
    ctx.lineTo(h.x + dx*s, h.y + 8*s); ctx.stroke();
    if (night > .25) radialGlow(ctx, h.x + dx*s, h.y - 4*s, 46*s, "rgba(255,190,90,", .30 * night);
  }
  ctx.fillStyle = "#9a8f85"; ctx.fillRect(h.x + 30*s, h.y - 88*s, 16*s, 34*s);  // chimney
  ctx.fillStyle = "rgba(255,255,255,.55)";
  for (let i = 0; i < 3; i++) {
    const f = (t * .24 + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(h.x + 38*s + f * 22, h.y - 94*s - f * 44, (5 + f * 10) * s, 0, TAU);
    ctx.fill();
  }
}

export function drawLighthouse(ctx, t, night) {
  const { x, y } = PLACES.lighthouse;
  softShadow(ctx, x, y + 14, 66, 20);
  ctx.fillStyle = "#8d8578"; ctx.beginPath();
  ctx.ellipse(x, y + 8, 92, 34, 0, 0, TAU); ctx.fill();                  // cliff rock
  for (let i = 0; i < 5; i++) {                                          // striped tower
    const w = 46 - i * 4.5, yy = y - i * 42;
    ctx.fillStyle = i % 2 ? "#e4574d" : "#fdf6ea"; ctx.beginPath();
    ctx.moveTo(x - w, yy); ctx.lineTo(x - w + 4.5, yy - 42);
    ctx.lineTo(x + w - 4.5, yy - 42); ctx.lineTo(x + w, yy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#3a3f5c"; ctx.fillRect(x - 30, y - 228, 60, 20);      // gallery
  const lampOn = state.lighthouseLit || night > .15;
  ctx.fillStyle = lampOn ? "#ffe9a3" : "#5c6478";
  ctx.fillRect(x - 21, y - 262, 42, 36);
  ctx.strokeStyle = "#3a3f5c"; ctx.lineWidth = 4;
  ctx.strokeRect(x - 21, y - 262, 42, 36);
  ctx.fillStyle = "#e4574d"; ctx.beginPath();                            // cap
  ctx.moveTo(x - 32, y - 262); ctx.lineTo(x, y - 300); ctx.lineTo(x + 32, y - 262);
  ctx.closePath(); ctx.fill();
  if (lampOn) {
    radialGlow(ctx, x, y - 244, 130, "rgba(255,214,130,", .5);
    const a = t * .45;                                                   // rotating beam
    for (const dir of [a, a + Math.PI]) {
      const g = ctx.createLinearGradient(x, y - 244,
        x + Math.cos(dir) * 620, y - 244 + Math.sin(dir) * 620);
      g.addColorStop(0, "rgba(255,230,160,.42)");
      g.addColorStop(1, "rgba(255,230,160,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 244);
      ctx.lineTo(x + Math.cos(dir - .11) * 620, y - 244 + Math.sin(dir - .11) * 620);
      ctx.lineTo(x + Math.cos(dir + .11) * 620, y - 244 + Math.sin(dir + .11) * 620);
      ctx.closePath(); ctx.fill();
    }
  }
}

export function drawShrine(ctx, t, night) {
  const { x, y } = PLACES.shrine;
  softShadow(ctx, x, y + 46, 110, 26);
  ctx.fillStyle = "#cfc4ae"; ctx.fillRect(x - 120, y + 18, 240, 34);     // terrace
  ctx.fillStyle = "#bfb298";
  for (let i = 0; i < 3; i++) ctx.fillRect(x - 60 + i * 8, y + 52 + i * 13, 120 - i * 16, 12);
  ctx.fillStyle = "#c8433c";                                             // torii gate
  ctx.fillRect(x - 92, y - 118, 184, 16); ctx.fillRect(x - 74, y - 84, 148, 11);
  ctx.fillRect(x - 78, y - 118, 15, 150); ctx.fillRect(x + 63, y - 118, 15, 150);
  ctx.fillRect(x - 6, y - 102, 12, 34);
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(x - 44, y - 52, 88, 72);       // hall
  ctx.fillStyle = "#4a3b63"; ctx.beginPath();
  ctx.moveTo(x - 62, y - 48); ctx.lineTo(x, y - 96); ctx.lineTo(x + 62, y - 48);
  ctx.closePath(); ctx.fill();
  const flame = state.shrineLit ? 1 : .18 + Math.sin(t * 3) * .05;
  radialGlow(ctx, x, y - 18, 90, "rgba(255,170,90,", .55 * flame);
  ctx.fillStyle = "#ffd76e"; ctx.beginPath();
  ctx.ellipse(x, y - 16 + Math.sin(t * 6) * 2, 9, 15 + Math.sin(t * 9) * 3, 0, 0, TAU);
  ctx.fill();
  for (const dx of [-128, 128]) {                                        // stone lanterns
    ctx.fillStyle = "#9a958c"; ctx.fillRect(x + dx - 6, y - 26, 12, 52);
    ctx.fillStyle = night > .2 || state.shrineLit ? "#ffd76e" : "#cbbfa5";
    ctx.fillRect(x + dx - 11, y - 44, 22, 20);
    ctx.fillStyle = "#7c766c"; ctx.beginPath();
    ctx.moveTo(x + dx - 17, y - 44); ctx.lineTo(x + dx, y - 60);
    ctx.lineTo(x + dx + 17, y - 44); ctx.closePath(); ctx.fill();
    if (night > .2) radialGlow(ctx, x + dx, y - 34, 52, "rgba(255,190,90,", .35 * night);
  }
}

export function drawHarbor(ctx, t, night) {
  const { x, y } = PLACES.harbor;
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(x - 300, y + 66, 340, 30);     // dock
  ctx.fillStyle = "#a06a3c";
  for (let i = 0; i < 16; i++) ctx.fillRect(x - 296 + i * 21, y + 66, 15, 30);
  ctx.fillStyle = "#6e4525";
  for (let i = 0; i < 6; i++) ctx.fillRect(x - 290 + i * 62, y + 92, 10, 26);
  for (const [bx, by, hue, ph] of [[x-230,y+150,8,0],[x-90,y+168,205,2],[x-330,y+8,150,4]]) {
    const bob = Math.sin(t * 1.6 + ph) * 4;
    softShadow(ctx, bx, by + 16 + bob, 58, 13);
    ctx.fillStyle = `hsl(${hue} 58% 44%)`; ctx.beginPath();              // hull
    ctx.moveTo(bx - 58, by + bob); ctx.lineTo(bx + 58, by + bob);
    ctx.lineTo(bx + 36, by + 26 + bob); ctx.lineTo(bx - 36, by + 26 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6e4525"; ctx.fillRect(bx - 3, by - 74 + bob, 6, 76);  // mast
    ctx.fillStyle = "#fdf6ea"; ctx.beginPath();                          // sail
    ctx.moveTo(bx + 5, by - 70 + bob); ctx.lineTo(bx + 5, by - 8 + bob);
    ctx.lineTo(bx + 44 + Math.sin(t * 2 + ph) * 4, by - 8 + bob);
    ctx.closePath(); ctx.fill();
    if (night > .2) radialGlow(ctx, bx, by - 40 + bob, 44, "rgba(255,190,90,", .3 * night);
  }
  for (let i = 0; i < 5; i++) {                                          // dock lanterns
    const lx = x - 270 + i * 74;
    ctx.fillStyle = "#5b3d22"; ctx.fillRect(lx - 3, y + 18, 6, 50);
    const lit = night > .15 || state.quest >= 5;
    ctx.fillStyle = lit ? "#ffd76e" : "#d8c9a8";
    ctx.beginPath(); ctx.arc(lx, y + 12, 9, 0, TAU); ctx.fill();
    if (lit) radialGlow(ctx, lx, y + 12, 56, "rgba(255,190,90,", .38);
  }
  ctx.fillStyle = "#b07a45";                                             // crates
  [[x+120,y+70],[x+158,y+78],[x+138,y+40]].forEach(([cx, cy]) => ctx.fillRect(cx, cy, 34, 34));
  ctx.fillStyle = "#8a5a33";                                             // barrels
  [[x+210,y+84],[x+244,y+88]].forEach(([cx, cy]) => {
    ctx.beginPath(); ctx.ellipse(cx, cy, 17, 20, 0, 0, TAU); ctx.fill();
  });
}

export function drawVillageSquare(ctx, t, night) {
  const { x, y } = PLACES.village;
  softShadow(ctx, x, y + 26, 58, 18);                                    // fountain
  ctx.fillStyle = "#b9c4cc"; ctx.beginPath();
  ctx.ellipse(x, y + 14, 56, 30, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#63b8d9"; ctx.beginPath();
  ctx.ellipse(x, y + 10, 46, 23, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#9fb2bd"; ctx.fillRect(x - 7, y - 46, 14, 58);
  ctx.strokeStyle = "rgba(210,240,255,.85)"; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + t * .4; ctx.beginPath();
    ctx.moveTo(x, y - 48);
    ctx.quadraticCurveTo(x + Math.cos(a) * 30, y - 66, x + Math.cos(a) * 42, y + 6);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {                                          // festival bunting
    const a1 = i / 8 * TAU, a2 = (i + 1) / 8 * TAU;
    const x1 = x + Math.cos(a1) * 190, y1 = y - 96 + Math.sin(a1) * 60;
    const x2 = x + Math.cos(a2) * 190, y2 = y - 96 + Math.sin(a2) * 60;
    ctx.strokeStyle = "rgba(90,60,40,.7)"; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 34, x2, y2);
    ctx.stroke();
    for (let j = 1; j < 6; j++) {
      const f = j / 6;
      const fx = x1 + (x2 - x1) * f, fy = y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * 30;
      ctx.fillStyle = ["#ff8fa3", "#ffd696", "#8fd8c7", "#a8c8ff"][(i + j) % 4];
      ctx.beginPath();
      ctx.moveTo(fx - 7, fy); ctx.lineTo(fx + 7, fy); ctx.lineTo(fx, fy + 15);
      ctx.closePath(); ctx.fill();
    }
  }
  if (night > .2) radialGlow(ctx, x, y - 20, 190, "rgba(255,190,90,", .22 * night);
}

/* A roadside lantern: post, paper globe, warm pool of light at dusk. */
export function drawLamp(ctx, lamp, night) {
  ctx.fillStyle = "#5b3d22"; ctx.fillRect(lamp.x - 3, lamp.y - 44, 6, 48);
  const lit = night > .12;
  ctx.fillStyle = lit ? "#ffd76e" : "#e8dcc0";
  ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 52, 10, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 52, 10, 0, TAU); ctx.stroke();
  if (lit) radialGlow(ctx, lamp.x, lamp.y - 52, 64, "rgba(255,190,90,", .42 * night + .12);
}

/* One Ember Shard: a spinning golden diamond on a pillar of light, so it
   reads from across a field and begs to be collected. */
export function drawShard(ctx, s, t) {
  const bobY = Math.sin(t * 2.4 + s.phase) * 7;
  radialGlow(ctx, s.x, s.y - 24 + bobY, 58, "rgba(255,190,80,", .5);
  const pg = ctx.createLinearGradient(0, s.y - 150, 0, s.y);
  pg.addColorStop(0, "rgba(255,214,130,0)");
  pg.addColorStop(1, "rgba(255,214,130,.28)");
  ctx.fillStyle = pg; ctx.fillRect(s.x - 5, s.y - 150, 10, 150);
  ctx.save(); ctx.translate(s.x, s.y - 26 + bobY);
  ctx.rotate(Math.sin(t * 2 + s.phase) * .35);
  const g = ctx.createLinearGradient(0, -20, 0, 20);
  g.addColorStop(0, "#fff3c4"); g.addColorStop(.55, "#ffb347"); g.addColorStop(1, "#ff7e5f");
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(0, -21); ctx.lineTo(13, 0); ctx.lineTo(0, 21); ctx.lineTo(-13, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath();
  ctx.moveTo(0, -21); ctx.lineTo(6, 0); ctx.lineTo(0, 8); ctx.lineTo(-6, 0);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  softShadow(ctx, s.x, s.y + 8, 15, 5);
}

/* Floating name plate over each landmark, so screenshots always show
   where you are and what the place is called. */
export function drawPlacePlate(ctx, place, t) {
  drawNamePlate(ctx, place.x, place.y + place.plateDy,
    `${place.icon} ${place.name}`, false, t);
}
