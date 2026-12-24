// audio.js — every sound is synthesized with WebAudio: soft chimes for
// quests and pickups, a little arpeggio when a landmark relights.
// No audio files, so the game stays a handful of text files.

import { state } from "./quests.js";

let ctx = null;
function audioCtx() {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

export function chime(freq = 880, dur = .18, type = "sine", gain = .12) {
  if (state.muted) return;
  try {
    const ac = audioCtx();
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + dur);
  } catch (e) { /* sound is optional polish; never break the game for it */ }
}

/* A rising figure, staggered so it feels played rather than beeped. */
export function arpeggio(notes, step = .13, type = "triangle", gain = .11) {
  notes.forEach((f, i) => setTimeout(() => chime(f, .4, type, gain), i * step * 1000));
}
