# Emberfall Valley — A Tiny Open World

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/Kayboji/emberfall-valley-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/Kayboji/emberfall-valley-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun competition](https://make.fun/api/competitions/best-open-world-game-20261224-0000/badge)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun entrant](https://make.fun/api/competitions/best-open-world-game-20261224-0000/badge?type=entrant)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Entry for [Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000) on make.fun.

The sun is setting over the river, the lighthouse is dark, and the valley's
Ember Shards are scattered from the shrine to the harbor. Roam a complete
little open world on foot — or ride Mochi the pony — help the villagers,
and bring the light back before night falls.

## The world

- **Five named landmarks** joined by dirt roads: Sunset Lighthouse,
  Emberfall Village, Whisperwood Forest, Sky Shrine and Lantern Harbor,
  each with a floating name plate and a spot on the map.
- **A six-step main quest** that tours every landmark, with a golden
  objective arrow, distance in paces, progress bar and shard counter.
- **12 Ember Shards** to collect (5 to relight the lighthouse, all 12 for
  the perfect ending), glowing on pillars of light across every region.
- **Six villagers** with story-aware dialogue, a quest marker, and homes
  they wander around.
- **Mochi the pony**: press `E` beside her to ride — galloping with
  `Shift` is the fast way across the valley.
- **Living sky**: a full day/night cycle from golden sunset to starlit
  night, fireflies, a rotating lighthouse beam, drifting petals and soft
  rain, all with synthesized WebAudio chimes (no audio files).
- **Maps that match the world**: a live minimap plus a full valley map
  (`M`) naming every landmark, road, river and shard.

## Controls

| Key | Action |
| --- | --- |
| `W A S D` / arrows | Roam |
| `Shift` | Sprint / gallop |
| `E` | Talk, ride, light, kindle |
| `M` | Valley map |
| `P` | Pause |
| `N` | Mute |

## Source layout

The game is plain static files under `game/` — no build step, no network
requests, no external assets; every sprite and sound is procedural.

- `game/index.html` — page shell and HUD
- `game/src/world.js` — geography, landmarks, seeded world generation
- `game/src/quests.js` — quest chain, dialogue, shared state
- `game/src/terrain.js` — sea, shore, roads, river, mountains
- `game/src/landmarks.js` — lighthouse, shrine, harbor, village, shards
- `game/src/characters.js` — villagers, the hero, Mochi the pony
- `game/src/hud.js` — quest card, objective arrow, clock, minimap, big map
- `game/src/render.js` — frame composition, sky, weather, particles
- `game/src/audio.js` — synthesized chimes
- `game/src/main.js` — input, movement, interactions, frame loop

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-game.ts` library, unchanged from the competition kit.

MIT licensed — see `LICENSE`.
