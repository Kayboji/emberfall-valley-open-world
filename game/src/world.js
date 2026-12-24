// world.js — the valley itself: geography, landmarks and everything that
// grows or stands in it. Generation is seeded, so every visitor explores
// the same hand-tuned valley and the map always matches the world.

export const WORLD = { w: 3600, h: 2600 };
export const TAU = Math.PI * 2;

let seed = 20261224;
export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
export const rr = (a, b) => a + rnd() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

/* The five named places. Quests, the minimap, the big map and the floating
   name plates all read from this one table, so they can never disagree. */
export const PLACES = {
  lighthouse: { x: 500,  y: 600,  name: "Sunset Lighthouse", icon: "🗼", plateDy: -330 },
  village:    { x: 1780, y: 1330, name: "Emberfall Village", icon: "🏡", plateDy: -150 },
  forest:     { x: 2920, y: 780,  name: "Whisperwood Forest", icon: "🌲", plateDy: -170 },
  shrine:     { x: 1850, y: 380,  name: "Sky Shrine", icon: "⛩️", plateDy: -170 },
  harbor:     { x: 660,  y: 2090, name: "Lantern Harbor", icon: "⚓", plateDy: -170 },
};

/* The river runs from the shrine, past the village, down to the sea. */
export const RIVER = [[1850,300],[1720,620],[1880,940],[1700,1260],[1460,1560],
  [1120,1820],[820,2030],[560,2160],[330,2260]];

export function riverDist(x, y) {
  let best = 1e9;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    best = Math.min(best, dist(x, y, ax + dx * t, ay + dy * t));
  }
  return best;
}

/* The western coastline: sea to the left of this line, land to the right. */
export const coastX = y => 330 + Math.sin(y * 0.004) * 70 + Math.sin(y * 0.011) * 26;

/* Dirt roads: every landmark is reachable by following a road from the
   village, which is the route the quest arrow and the map both suggest. */
export const ROADS = [
  [[560,690],[1020,1010],[1420,1180],[1780,1330]],          // lighthouse -> village
  [[1780,1330],[1840,900],[1850,500]],                       // village -> shrine
  [[1780,1330],[2380,1080],[2860,820]],                      // village -> forest
  [[1700,1410],[1300,1720],[980,1980],[740,2090]],           // village -> harbor
];

/* Village and harbor houses, placed by hand around their squares. */
export const houses = [];
function addHouse(x, y, hue, scale = 1) { houses.push({ x, y, hue, s: scale, r: 52 * scale }); }
[[-190,-120,18],[-60,-170,32],[90,-140,8],[210,-70,42],[-230,60,26],[230,80,14],[-90,190,36],[120,200,22]]
  .forEach(([dx, dy, hue]) => addHouse(PLACES.village.x + dx, PLACES.village.y + dy, hue, rr(.9, 1.15)));
addHouse(PLACES.harbor.x + 150, PLACES.harbor.y - 130, 200, 1.05);
addHouse(PLACES.harbor.x + 260, PLACES.harbor.y + 30, 185, .95);
addHouse(PLACES.lighthouse.x + 150, PLACES.lighthouse.y + 120, 210, .85);

/* Scattered nature. clearOf keeps roads, water and squares readable. */
export const trees = [], rocks = [], flowers = [], tufts = [], lamps = [];
function clearOf(x, y, pad) {
  if (x < coastX(y) + 60 || riverDist(x, y) < 95 + pad) return false;
  for (const p of Object.values(PLACES)) if (dist(x, y, p.x, p.y) < 190 + pad) return false;
  for (const h of houses) if (dist(x, y, h.x, h.y) < 95 + pad) return false;
  return true;
}
for (let i = 0; i < 2600 && trees.length < 520; i++) {
  const x = rnd() < .45 ? rr(2350, 3520) : rr(420, 3520);   // denser in Whisperwood
  const y = rnd() < .3 ? rr(300, 1100) : rr(280, 2520);     // and on the north slopes
  if (clearOf(x, y, 0)) trees.push({ x, y, s: rr(.75, 1.5), tone: rnd(), pine: rnd() < .55, sway: rr(0, TAU) });
}
for (let i = 0; i < 130; i++) {
  const x = rr(400, 3520), y = rr(300, 2520);
  if (clearOf(x, y, -40)) rocks.push({ x, y, s: rr(.5, 1.4), a: rr(0, TAU) });
}
for (let i = 0; i < 900; i++) {
  const x = rr(380, 3540), y = rr(280, 2540);
  if (x > coastX(y) + 30 && riverDist(x, y) > 62)
    flowers.push({ x, y, c: ["#ffb7d5","#ffd696","#c3b2ff","#ffffff","#ff9a9a"][i % 5], s: rr(2, 4.2) });
}
for (let i = 0; i < 1100; i++) {
  const x = rr(380, 3540), y = rr(280, 2540);
  if (x > coastX(y) + 20 && riverDist(x, y) > 58) tufts.push({ x, y, s: rr(6, 13), a: rr(-.4, .4) });
}
/* Roadside lanterns along the two busiest roads, lit from dusk. */
for (const road of [ROADS[0], ROADS[3]])
  for (let i = 0; i < road.length - 1; i++)
    for (const f of [.25, .55, .85])
      lamps.push({ x: lerp(road[i][0], road[i+1][0], f) + 34,
                   y: lerp(road[i][1], road[i+1][1], f) - 10 });

/* The twelve Ember Shards: five are needed for the quest, all twelve are
   the completionist's prize. Spread so every region hides at least one. */
const SHARD_SPOTS = [[760,420],[1180,760],[2380,520],[3050,980],[3260,1620],[2620,1980],
  [2050,2240],[1280,2080],[920,1420],[1420,1020],[2280,1180],[2720,330]];
export const shards = SHARD_SPOTS.map(([x, y], i) => ({ x, y, got: false, phase: i * 1.7 }));

/* Villagers with homes they wander around and return to. */
export const npcs = [
  { id:"elder",   name:"Elder Mira",       x:1750, y:1370, robe:"#8e5bb5", hair:"#e8e4f5", wander:70 },
  { id:"keeper",  name:"Keeper Jun",       x:595,  y:670,  robe:"#2e6f8e", hair:"#3a2c22", wander:55 },
  { id:"maiden",  name:"Sora of the Shrine", x:1920, y:475, robe:"#d95f6e", hair:"#2b2140", wander:45 },
  { id:"captain", name:"Captain Rowan",    x:720,  y:2120, robe:"#31572c", hair:"#6b4a2b", wander:80 },
  { id:"child",   name:"Pip",              x:1930, y:1480, robe:"#f2b134", hair:"#4a3220", wander:150, small:true },
  { id:"fisher",  name:"Old Bram",         x:570,  y:2210, robe:"#5b7a99", hair:"#d9d9d9", wander:35 },
];
npcs.forEach(n => { n.home = [n.x, n.y]; n.tx = n.x; n.ty = n.y;
  n.wait = rr(0, 3); n.dir = 1; n.bob = rr(0, TAU); });

/* Mochi the pony waits by the village fountain. Riding her is the fast
   way across the valley; she stays where you leave her. */
export const horse = { x: PLACES.village.x - 150, y: PLACES.village.y + 120,
  dir: 1, bob: 0, ridden: false, name: "Mochi" };

/* Can the hero stand here? Sea, houses, the lighthouse and shrine block;
   the river slows you instead of stopping you (see main.js). */
export function blocked(x, y) {
  if (x < 60 || y < 150 || x > WORLD.w - 60 || y > WORLD.h - 60) return true;
  if (x < coastX(y) + 26 && !(y > 1980 && y < 2220 && x > coastX(y) - 130)) return true;
  for (const h of houses) if (dist(x, y, h.x, h.y + 10) < h.r) return true;
  if (dist(x, y, PLACES.lighthouse.x, PLACES.lighthouse.y) < 58) return true;
  if (dist(x, y, PLACES.shrine.x, PLACES.shrine.y) < 66) return true;
  for (const t of trees)
    if (Math.abs(t.x - x) < 26 && Math.abs(t.y - y) < 26 && dist(x, y, t.x, t.y) < 15 * t.s) return true;
  return false;
}
