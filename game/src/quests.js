// quests.js — the story spine: a six-step main quest that tours every
// landmark, the villagers' dialogue, and the shared game state.

import { PLACES, shards } from "./world.js";

export const state = {
  started: false, paused: false, mapOpen: false, won: false,
  quest: 0, shards: 0, elapsed: 0,
  minutes: 17 * 60 + 35,                    // the story begins at golden sunset
  weather: "petals", weatherT: 40,          // petals -> clear -> rain -> clear
  lighthouseLit: false, shrineLit: false, muted: false,
};

/* Each quest names its destination so the HUD arrow, the minimap ring and
   the big map can all point at the same place. */
export const QUESTS = [
  { title: "A Village at Dusk", target: "village",
    text: "Follow the path east and speak with Elder Mira in Emberfall Village." },
  { title: "Gather the Ember Shards", target: null,
    text: "Collect 5 glowing Ember Shards scattered across the valley." },
  { title: "Relight the Lighthouse", target: "lighthouse",
    text: "Bring the shards to Sunset Lighthouse on the western coast and light the lamp." },
  { title: "Bells of the Sky Shrine", target: "shrine",
    text: "Carry the flame north to the Sky Shrine beneath the mountains." },
  { title: "Lanterns for the Harbor", target: "harbor",
    text: "Help Captain Rowan at Lantern Harbor, far to the south-west." },
  { title: "The Valley Glows Again", target: "village",
    text: "Return to Elder Mira and celebrate with the village." },
  { title: "Free Roam", target: null,
    text: "The valley is yours. Find all 12 Ember Shards and enjoy the view." },
];

/* Who wears the golden "!" right now. */
export function questTargetNpc() {
  return { 0: "elder", 4: "captain", 5: "elder" }[state.quest] || null;
}

/* Where the objective arrow points: the quest place, or during the shard
   hunt the nearest shard still glimmering. */
export function objectivePoint(player) {
  const target = QUESTS[state.quest].target;
  if (target) return { ...PLACES[target], label: PLACES[target].name };
  let best = null, bestD = 1e9;
  for (const s of shards) {
    if (s.got) continue;
    const d = Math.hypot(s.x - player.x, s.y - player.y);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best ? { x: best.x, y: best.y, label: "Nearest Ember Shard" } : null;
}

/* Dialogue changes with the story, so revisiting people feels alive. */
export const DIALOGUE = {
  elder: () => state.quest === 0 ? [
      "Oh! A traveler, and just before dark. Welcome to Emberfall, dear.",
      "Our Ember Shards — the little lights that power the lighthouse, shrine and harbor — were scattered by last night's storm.",
      "Gather 5 of them, then relight the lighthouse first. The ships are counting on you. Follow the golden arrow, and take Mochi the pony if your feet tire!"]
    : state.quest === 5 ? [
      "Look at that beam sweeping the coast… and the shrine bells! You did it, traveler.",
      "Tonight Emberfall glows because of you. Stay as long as you like — the valley is your home now."]
    : ["The valley feels safer already. Keep exploring — there are 12 shards in all, if you're the curious sort."],
  keeper: () => state.lighthouseLit ? ["She's shining again! Every ship on the coast thanks you."]
    : ["The lamp's gone cold since the storm. Bring me 5 Ember Shards and we'll wake her up."],
  maiden: () => state.shrineLit ? ["The bells sing again. May the mountain wind carry you safely."]
    : ["The shrine flame sleeps. Light the lighthouse first, then bring its fire to me."],
  captain: () => state.quest >= 5 ? ["Harbor lanterns lit, tide coming in, not a worry in the world. Fine work!"]
    : ["Evening! Mind the docks. If you're the one relighting the valley, our lanterns could use you last."],
  child: () => ["I saw a glowing shard in Whisperwood! And one by the river! Race you there!",
    "When I grow up I'll explore the WHOLE valley. Even the forest. Even at night!"],
  fisher: () => ["Fish bite best at sunset, mark my words.",
    "Shard? Aye, one washed up near the docks once. Glowed like a tiny sun."],
};
