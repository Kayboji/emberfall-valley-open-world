// render.js — one frame of the valley: terrain, y-sorted world objects
// (so the hero walks behind trees and roofs), shards, fireflies, then the
// screen-space sky: sunset glow, day/night tint, stars, moon, drifting
// petals or rain, and a soft vignette.

import { TAU, PLACES, trees, rocks, houses, lamps, shards, npcs, horse,
  clamp, lerp, rnd } from "./world.js";
import { state, questTargetNpc } from "./quests.js";
import { drawTerrain } from "./terrain.js";
import { drawTree, drawHouse, drawLighthouse, drawShrine, drawHarbor,
  drawVillageSquare, drawLamp, drawShard, drawPlacePlate } from "./landmarks.js";
import { drawPerson, drawHero, drawHorse, softShadow, radialGlow } from "./characters.js";

/* Day/night tint keyframes: [hour, r, g, b, alpha]. */
const SKY = [[0,16,20,64,.52],[4.5,16,20,64,.52],[6,90,60,110,.34],[7.5,255,170,110,.14],
  [10,255,240,210,0],[15.5,255,240,210,0],[17.5,255,150,80,.20],[18.8,230,90,90,.34],
  [20,40,30,90,.46],[22,16,20,64,.52],[24,16,20,64,.52]];
export function skyAt(hour) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const a = SKY[i], b = SKY[i + 1];
    if (hour >= a[0] && hour <= b[0]) {
      const f = (hour - a[0]) / (b[0] - a[0]);
      return { r: lerp(a[1], b[1], f), g: lerp(a[2], b[2], f),
               b: lerp(a[3], b[3], f), a: lerp(a[4], b[4], f) };
    }
  }
  return { r: 16, g: 20, b: 64, a: .5 };
}
export const nightAmount = () =>
  clamp((skyAt(state.minutes / 60).a - .18) / .34, 0, 1);

/* Celebration bursts and river splashes. */
export const particles = [];
export function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, sp = 40 + rnd() * 220;
    particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      life: .7 + rnd() * .9, t: 0, color, s: 2 + rnd() * 3 });
  }
}
export function tickParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt;
    if (p.t > p.life) particles.splice(i, 1);
  }
}

/* Screen-space weather motes, recycled forever. */
const motes = [];
for (let i = 0; i < 130; i++) motes.push({ x: rnd(), y: rnd(), s: .6 + rnd(), p: rnd() * TAU });

export function renderScene(ctx, view, cam, player, heroMoving, t) {
  const hour = state.minutes / 60;
  const night = nightAmount();
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.save();
  ctx.translate(view.w / 2 - cam.x, view.h / 2 - cam.y);

  const inView = drawTerrain(ctx, cam, view, t);

  const drawables = [];
  for (const tr of trees) if (inView(tr.x, tr.y, 200))
    drawables.push({ y: tr.y, f: () => drawTree(ctx, tr, t) });
  for (const r of rocks) if (inView(r.x, r.y))
    drawables.push({ y: r.y, f: () => {
      softShadow(ctx, r.x, r.y + 8 * r.s, 26 * r.s);
      ctx.fillStyle = "#9a958c"; ctx.beginPath();
      ctx.ellipse(r.x, r.y, 26 * r.s, 18 * r.s, r.a, 0, TAU); ctx.fill();
      ctx.fillStyle = "#b5afa4"; ctx.beginPath();
      ctx.ellipse(r.x - 7 * r.s, r.y - 7 * r.s, 15 * r.s, 10 * r.s, r.a, 0, TAU);
      ctx.fill();
    }});
  for (const h of houses) if (inView(h.x, h.y, 240))
    drawables.push({ y: h.y + 42, f: () => drawHouse(ctx, h, t, night) });
  for (const lamp of lamps) if (inView(lamp.x, lamp.y, 120))
    drawables.push({ y: lamp.y, f: () => drawLamp(ctx, lamp, night) });
  drawables.push({ y: PLACES.lighthouse.y + 16, f: () => drawLighthouse(ctx, t, night) });
  drawables.push({ y: PLACES.shrine.y + 60, f: () => drawShrine(ctx, t, night) });
  drawables.push({ y: PLACES.harbor.y + 60, f: () => drawHarbor(ctx, t, night) });
  drawables.push({ y: PLACES.village.y + 30, f: () => drawVillageSquare(ctx, t, night) });
  drawables.push({ y: horse.y, f: () => drawHorse(ctx, horse, t, heroMoving && horse.ridden) });
  for (const n of npcs)
    drawables.push({ y: n.y, f: () => drawPerson(ctx, n.x, n.y,
      { ...n, name: n.name, marker: questTargetNpc() === n.id }, t) });
  drawables.push({ y: player.y + (horse.ridden ? 30 : 0),
    f: () => drawHero(ctx, player, horse, t, heroMoving) });
  drawables.sort((a, b) => a.y - b.y).forEach(d => d.f());

  for (const s of shards) if (!s.got && inView(s.x, s.y, 200)) drawShard(ctx, s, t);
  for (const p of Object.values(PLACES)) if (inView(p.x, p.y, 420)) drawPlacePlate(ctx, p, t);

  if (night > .12) {                                                     // fireflies
    for (let i = 0; i < 70; i++) {
      const fx = cam.x + Math.sin(i * 37.7 + t * .23) * view.w * .55;
      const fy = cam.y + Math.cos(i * 53.3 + t * .31) * view.h * .55
        + Math.sin(t * 2 + i) * 14;
      const a = night * (.35 + .65 * Math.abs(Math.sin(t * 1.7 + i * 2.4)));
      radialGlow(ctx, fx, fy, 13, "rgba(255,240,170,", .5 * a);
      ctx.fillStyle = `rgba(255,250,200,${a})`;
      ctx.beginPath(); ctx.arc(fx, fy, 2.1, 0, TAU); ctx.fill();
    }
  }
  for (const p of particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  /* ---- screen space: sky, stars, weather, vignette ---- */
  const dusk = clamp(1 - Math.abs(hour - 18.1) / 1.5, 0, 1)
    + clamp(1 - Math.abs(hour - 6.6) / 1.2, 0, 1) * .8;
  if (dusk > 0) {
    const g = ctx.createRadialGradient(view.w * .16, view.h * .1, 0,
      view.w * .16, view.h * .1, view.w * .85);
    g.addColorStop(0, `rgba(255,166,88,${.34 * dusk})`);
    g.addColorStop(.5, `rgba(255,110,90,${.13 * dusk})`);
    g.addColorStop(1, "rgba(255,110,90,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  }
  const sky = skyAt(hour);
  if (sky.a > .01) {
    ctx.fillStyle = `rgba(${sky.r | 0},${sky.g | 0},${sky.b | 0},${sky.a})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  if (night > .25) {
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 110; i++) {
      const sx = (i * 397) % view.w, sy = (i * 211) % (view.h * .62);
      ctx.globalAlpha = night * (.3 + .7 * Math.abs(Math.sin(t * 1.3 + i)));
      ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 2 : 1.2, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    radialGlow(ctx, view.w * .86, view.h * .13, 90, "rgba(220,230,255,", .35 * night);
    ctx.fillStyle = "#f4f1de"; ctx.beginPath();                          // moon
    ctx.arc(view.w * .86, view.h * .13, 24, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(200,198,180,.7)";
    [[-7,-4,5],[8,6,4],[2,-11,3]].forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.arc(view.w * .86 + dx, view.h * .13 + dy, r, 0, TAU);
      ctx.fill();
    });
  }
  if (state.weather === "petals") {
    for (const p of motes) {
      p.y += .0016 * p.s; p.x += Math.sin(t + p.p) * .0006 + .0007;
      if (p.y > 1.02) { p.y = -.02; p.x = rnd(); }
      ctx.save(); ctx.translate(p.x * view.w, p.y * view.h);
      ctx.rotate(t * p.s + p.p);
      ctx.fillStyle = "rgba(255,183,213,.85)"; ctx.beginPath();
      ctx.ellipse(0, 0, 6 * p.s, 3.6 * p.s, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  } else if (state.weather === "rain") {
    ctx.strokeStyle = "rgba(190,220,255,.5)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const p of motes) {
      p.y += .02 * p.s; p.x += .0035;
      if (p.y > 1.02) { p.y = -.02; p.x = rnd(); }
      const x = p.x * view.w, y = p.y * view.h;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17 * p.s);
    }
    ctx.stroke();
  }
  const vg = ctx.createRadialGradient(view.w / 2, view.h / 2,
    Math.min(view.w, view.h) * .42, view.w / 2, view.h / 2,
    Math.max(view.w, view.h) * .78);
  vg.addColorStop(0, "rgba(10,4,28,0)"); vg.addColorStop(1, "rgba(10,4,28,.38)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, view.w, view.h);

  if (state.paused) {
    ctx.fillStyle = "rgba(12,6,32,.45)"; ctx.fillRect(0, 0, view.w, view.h);
    ctx.fillStyle = "#fff3d6";
    ctx.font = "800 42px 'Segoe UI', system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("⏸ Paused", view.w / 2, view.h / 2);
  }
}
