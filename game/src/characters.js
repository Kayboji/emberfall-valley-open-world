// characters.js — people and the pony, drawn as soft storybook figures
// with name plates, quest markers and a walk bob. The hero is told apart
// by blue hair, a pink whale-tail ribbon and a warm lantern glow.

import { TAU } from "./world.js";

export function softShadow(ctx, x, y, rx, ry = rx * .32) {
  ctx.fillStyle = "rgba(24,32,18,.30)";
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
}

export function radialGlow(ctx, x, y, r, rgba, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba + a + ")"); g.addColorStop(1, rgba + "0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

/* One villager: robe, sash, face, hair bun, blush — plus a name plate and
   an optional bouncing golden "!" for the current quest giver. */
export function drawPerson(ctx, x, y, opt, t) {
  const s = opt.small ? .72 : 1;
  const bob = Math.abs(Math.sin(opt.bob)) * 3.5;
  softShadow(ctx, x, y + 24 * s, 21 * s);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(opt.dir * s, s);
  ctx.fillStyle = opt.robe; ctx.beginPath();                    // robe
  ctx.moveTo(-15, 24); ctx.quadraticCurveTo(-17, -8, -8, -16); ctx.lineTo(8, -16);
  ctx.quadraticCurveTo(17, -8, 15, 24); ctx.quadraticCurveTo(0, 29, -15, 24); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(-15, 17, 30, 4);   // sash hem
  ctx.fillStyle = "#ffd9b8"; ctx.beginPath(); ctx.arc(0, -27, 13.5, 0, TAU); ctx.fill();
  ctx.fillStyle = opt.hair; ctx.beginPath();                    // hair cap + bun
  ctx.arc(0, -31, 14, Math.PI * .95, Math.PI * 2.05);
  ctx.quadraticCurveTo(0, -38, -14, -31); ctx.fill();
  ctx.beginPath(); ctx.arc(-11, -40, 6.5, 0, TAU); ctx.fill();
  ctx.fillStyle = "#2b2140";                                    // eyes
  ctx.beginPath(); ctx.arc(4.5, -26, 1.9, 0, TAU); ctx.arc(11, -26, 1.9, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#c46a5a"; ctx.lineWidth = 1.8; ctx.beginPath();       // smile
  ctx.arc(7.5, -20.5, 3.4, .25, Math.PI - .6); ctx.stroke();
  ctx.fillStyle = "rgba(255,150,150,.55)";
  ctx.beginPath(); ctx.arc(12.5, -21, 3.2, 0, TAU); ctx.fill();            // blush
  ctx.restore();
  if (opt.name) drawNamePlate(ctx, x, y - 78 * s, opt.name, opt.marker, t);
}

export function drawNamePlate(ctx, x, y, name, marker, t) {
  ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif"; ctx.textAlign = "center";
  const w = ctx.measureText(name).width + 16;
  ctx.fillStyle = "rgba(20,12,44,.55)";
  ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 21, 10); ctx.fill();
  ctx.fillStyle = "#fff3d6"; ctx.fillText(name, x, y + 15);
  if (marker) {
    const my = y - 8 + Math.sin(t * 3.4) * 5;
    ctx.fillStyle = "#ffd23e"; ctx.font = "800 24px sans-serif";
    ctx.strokeStyle = "rgba(90,50,0,.8)"; ctx.lineWidth = 4;
    ctx.strokeText("!", x, my); ctx.fillText("!", x, my);
  }
}

/* Mochi the pony: cream coat, chestnut mane, saddle blanket, trotting legs.
   Drawn under the hero while ridden, grazing with a name plate otherwise. */
export function drawHorse(ctx, horse, t, moving) {
  const bob = moving ? Math.abs(Math.sin(horse.bob)) * 4 : Math.sin(t * 1.6) * 1.2;
  softShadow(ctx, horse.x, horse.y + 26, 44, 13);
  ctx.save(); ctx.translate(horse.x, horse.y - bob); ctx.scale(horse.dir, 1);
  ctx.fillStyle = "#8a5a33";                                    // legs
  const trot = moving ? Math.sin(horse.bob) * 9 : 0;
  for (const [lx, ph] of [[-26, 0], [-14, Math.PI], [18, Math.PI], [30, 0]])
    ctx.fillRect(lx + Math.sin(horse.bob + ph) * (moving ? 6 : 0), 8, 8, 22);
  ctx.fillStyle = "#f3e3c2"; ctx.beginPath();                   // body
  ctx.ellipse(0, 0, 42, 21, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#e4574d"; ctx.fillRect(-16, -22, 34, 14);    // saddle blanket
  ctx.fillStyle = "#ffd696"; ctx.fillRect(-16, -10, 34, 3);
  ctx.fillStyle = "#f3e3c2"; ctx.beginPath();                   // neck + head
  ctx.moveTo(28, -8); ctx.quadraticCurveTo(46, -34, 58, -30);
  ctx.quadraticCurveTo(70, -24, 62, -12); ctx.quadraticCurveTo(48, -4, 36, 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5a33"; ctx.beginPath();                   // mane
  ctx.moveTo(30, -14); ctx.quadraticCurveTo(44, -40, 56, -38);
  ctx.quadraticCurveTo(44, -26, 40, -6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-40, -10);                         // tail
  ctx.quadraticCurveTo(-58, 2, -52, 22); ctx.quadraticCurveTo(-44, 8, -36, 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2b2140";                                    // eye + nostril
  ctx.beginPath(); ctx.arc(54, -24, 2.4, 0, TAU); ctx.arc(64, -15, 1.8, 0, TAU); ctx.fill();
  ctx.restore();
  if (!horse.ridden) drawNamePlate(ctx, horse.x, horse.y - 74, "Mochi 🐴", false, t);
}

/* The hero, seated higher when riding, ribbon streaming behind. */
export function drawHero(ctx, player, horse, t, moving) {
  const lift = horse.ridden ? -34 : 0;
  drawPerson(ctx, player.x, player.y + lift,
    { robe: "#3f7fbf", hair: "#5aa7e8", dir: player.dir,
      bob: moving ? player.walk : t * 2.2 }, t);
  const bob = Math.abs(Math.sin(moving ? player.walk : t * 2.2)) * 3.5;
  ctx.save(); ctx.translate(player.x, player.y + lift - bob); ctx.scale(player.dir, 1);
  ctx.fillStyle = "#ff8fa3"; ctx.beginPath();                   // whale-tail ribbon
  ctx.moveTo(-12, -42); ctx.quadraticCurveTo(-30, -54, -34, -38);
  ctx.quadraticCurveTo(-24, -36, -20, -30); ctx.quadraticCurveTo(-16, -38, -12, -42);
  ctx.fill();
  ctx.fillStyle = "#ffd696"; ctx.fillRect(-11, -15, 22, 6);     // scarf
  ctx.restore();
  radialGlow(ctx, player.x, player.y + lift - 16, 70, "rgba(255,214,150,", .17);
}
