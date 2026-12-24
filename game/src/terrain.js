// terrain.js — the ground itself: animated sea and shore, meadows, dirt
// roads between the landmarks, the sparkling river with wooden bridges,
// snow-capped northern mountains, grass tufts and wildflowers.

import { WORLD, TAU, PLACES, RIVER, ROADS, coastX, flowers, tufts, lerp } from "./world.js";

export function drawTerrain(ctx, cam, view, t) {
  const inView = (x, y, pad = 160) =>
    x > cam.x - view.w / 2 - pad && x < cam.x + view.w / 2 + pad &&
    y > cam.y - view.h / 2 - pad && y < cam.y + view.h / 2 + pad;

  /* Sea first, covering everything; land is painted over its east side. */
  const sea = ctx.createLinearGradient(cam.x - view.w / 2, 0, cam.x + view.w / 2, 0);
  sea.addColorStop(0, "#274b8f"); sea.addColorStop(.55, "#3a6fb5"); sea.addColorStop(1, "#7fc4d8");
  ctx.fillStyle = sea;
  ctx.fillRect(cam.x - view.w / 2 - 40, cam.y - view.h / 2 - 40, view.w + 80, view.h + 80);
  ctx.fillStyle = "rgba(255,255,255,.16)";                               // foam flecks
  for (let i = 0; i < 26; i++) {
    const y = cam.y - view.h / 2 + ((i * 173 + t * 14) % (view.h + 60));
    ctx.beginPath();
    ctx.ellipse(coastX(y) - 60 - (i % 5) * 46, y, 26 + (i % 3) * 12, 3.4, 0, 0, TAU);
    ctx.fill();
  }

  const land = ctx.createLinearGradient(0, 0, 0, WORLD.h);
  land.addColorStop(0, "#7fae56"); land.addColorStop(.45, "#69a04e"); land.addColorStop(1, "#4e7f45");
  ctx.fillStyle = land; ctx.beginPath();
  ctx.moveTo(WORLD.w, -80);
  for (let y = -80; y <= WORLD.h + 80; y += 60) ctx.lineTo(coastX(y), y);
  ctx.lineTo(WORLD.w, WORLD.h + 80); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ecd9a0"; ctx.lineWidth = 30; ctx.beginPath();      // sandy shore
  for (let y = -60; y <= WORLD.h + 60; y += 50) {
    const x = coastX(y) + 8;
    y === -60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();

  for (let i = 0; i < 60; i++) {                                         // meadow patches
    const x = 500 + ((i * 733) % 3000), y = 320 + ((i * 1049) % 2150);
    if (!inView(x, y, 320)) continue;
    ctx.fillStyle = i % 2 ? "rgba(255,226,150,.10)" : "rgba(30,80,40,.12)";
    ctx.beginPath();
    ctx.ellipse(x, y, 190 + (i % 5) * 46, 96 + (i % 4) * 30, i, 0, TAU);
    ctx.fill();
  }

  /* Roads: a wide dusty underlay, then a lighter worn centre. */
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const strokePath = (pts, width, style) => {
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.stroke();
  };
  for (const road of ROADS) strokePath(road, 44, "rgba(222,190,130,.85)");
  for (const road of ROADS) strokePath(road, 29, "rgba(240,214,160,.75)");

  /* River: sandy banks, two blues, moving sparkle, two bridges. */
  strokePath(RIVER, 112, "#e6d29b");
  strokePath(RIVER, 92, "#4d9ec4");
  strokePath(RIVER, 66, "#63b8d9");
  ctx.fillStyle = "rgba(255,255,255,.5)";
  for (let i = 0; i < 46; i++) {
    const seg = i % (RIVER.length - 1), f = (i * .37 + t * .05) % 1;
    const x = lerp(RIVER[seg][0], RIVER[seg + 1][0], f) + Math.sin(i * 9.1) * 22;
    const y = lerp(RIVER[seg][1], RIVER[seg + 1][1], f) + Math.cos(i * 7.3) * 22;
    if (inView(x, y, 40)) {
      ctx.beginPath(); ctx.ellipse(x, y, 9, 2.4, .5, 0, TAU); ctx.fill();
    }
  }
  for (const [bx, by, ang] of [[1760,1245,-.35],[1180,1790,.7]]) {
    if (!inView(bx, by, 220)) continue;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
    ctx.fillStyle = "#8a5a33"; ctx.fillRect(-86, -26, 172, 52);
    ctx.fillStyle = "#a06a3c";
    for (let i = -4; i <= 4; i++) ctx.fillRect(i * 19 - 7, -26, 14, 52);
    ctx.fillStyle = "#6e4525";
    ctx.fillRect(-86, -32, 172, 8); ctx.fillRect(-86, 24, 172, 8);
    ctx.restore();
  }

  /* Northern mountains behind the shrine, snow on every peak. */
  for (let i = 0; i < 9; i++) {
    const x = 900 + i * 300, base = 330, h = 300 + (i % 3) * 90;
    if (!inView(x, 160, 420)) continue;
    const g = ctx.createLinearGradient(x, base - h, x, base);
    g.addColorStop(0, "#8d84b8"); g.addColorStop(1, "#5d568a");
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(x - 260, base); ctx.lineTo(x, base - h); ctx.lineTo(x + 260, base);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,244,230,.92)"; ctx.beginPath();
    ctx.moveTo(x - 62, base - h + 74); ctx.lineTo(x, base - h);
    ctx.lineTo(x + 62, base - h + 74); ctx.lineTo(x + 24, base - h + 56);
    ctx.lineTo(x, base - h + 82); ctx.lineTo(x - 28, base - h + 54);
    ctx.closePath(); ctx.fill();
  }

  ctx.strokeStyle = "rgba(46,110,52,.8)"; ctx.lineWidth = 2;             // grass tufts
  for (const g of tufts) {
    if (!inView(g.x, g.y, 30)) continue;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + g.a * 8, g.y - g.s);
    ctx.moveTo(g.x + 4, g.y); ctx.lineTo(g.x + 4 - g.a * 8, g.y - g.s * .8);
    ctx.stroke();
  }
  for (const f of flowers) {                                             // wildflowers
    if (!inView(f.x, f.y, 30)) continue;
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff3b0"; ctx.beginPath();
    ctx.arc(f.x, f.y, f.s * .42, 0, TAU); ctx.fill();
  }
  return inView;
}
