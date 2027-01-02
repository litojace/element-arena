/**
 * Chapter 1's sounds, page by page, where they are more than their
 * backdrop's place (soundscape.ts; docs/audio/story-soundscapes.md has the
 * whole table). Times are from the panel's start, as its poses' are.
 */
import { QUAKE_JOLT_MS } from "../cues/quakes";
import type { ComicSheet } from "./soundscape";

export const CHAPTER_1_SHEETS = {
  "ch1.planA": {
    "feel-that": {
      hush: [
        {
          at: 2900,
          until: 3700,
          why: "“Feel that?”: the Vale holds still for the Hum.",
        },
      ],
      // The ground trembles with the Hum: 6 dB under it, and a little after.
      cues: [{ at: 3750, cue: "quakeFar", volume: 0.3 }],
    },
    "every-morning": { soft: 0.6 },
    "this-week": {
      soft: 0.6,
    },
  },
  "ch1.sprout": {
    pointing: { cues: [{ at: 450, cue: "leavesStir" }] },
  },
  "ch1.acorn": {
    "dry-well": {
      hush: [
        {
          at: 1900,
          why: "It listens down the well. The well has never hummed back.",
        },
      ],
    },
  },
  "ch1.canyon": {
    // A loose stone drops from the canyon's wall, and lands.
    "plan-c": { cues: [{ at: 2200, cue: "patter", volume: 0.6 }] },
  },
  "ch1.askWhy": {
    holding: { soft: 0.5 },
    "once-before": { soft: 0.7 },
  },
  "ch1.knockWon": {
    // GRRRND: the gate grinds up into the wall, for as long as it rises
    // (backdrops/gate.ts), under the last of the pillar's DO.
    "gate-opens": { cues: [{ at: 1300, cue: "gateRises", volume: 0.85 }] },
  },
  "ch1.goAway": {
    // The mountain it is holding still.
    alone: {
      cues: [{ at: 2700 - QUAKE_JOLT_MS.quake, cue: "quake" }],
    },
    no: { hush: [{ at: 2000, until: 3400, why: "“Go away.” …“No.”" }] },
  },
  "ch1.goodWhile": {
    "with-your-face": {
      plain: "Somebody sees what it carried, for the first time.",
    },
    // "Rocks fall near me": one does.
    "kept-away": { cues: [{ at: 2000, cue: "patter", volume: 0.6 }] },
    "did-not-ask": {
      hush: [
        {
          at: 1700,
          why: "“A mountain doesn't ask.” Nothing else is said, or heard.",
        },
      ],
    },
    "then-dont": { soft: 0.6 },
    // They sit down one after another: 500, 2000, 3500.
    quiet: {
      cues: [{ at: 2150, cue: "sitDown", semitones: -5 }],
    },
    horns: { cues: [{ at: 300, cue: "cardTurn" }] },
    "bonked-it-wrong": { soft: 0.6 },
    "never-me": {
      hush: [{ at: 0, until: 1000, why: "It lets go: only the Hum is left." }],
      soft: 0.6,
    },
  },
  "ch1.oneNight": {
    // "The Hum slipped again. The mountain shook."
    slipped: {
      cues: [{ at: 1700 - QUAKE_JOLT_MS.quakeBig, cue: "quakeBig" }],
    },
    "down-the-well": {
      hush: [
        {
          at: 1900,
          until: 2900,
          why: "The night waits with it for the well to answer.",
        },
      ],
    },
    "hummed-back": {
      hush: [{ at: 0, until: 900, why: "Cragmuff hears it before we do." }],
      noMusic: "Between two silent pages: it would come only to go again.",
    },
  },
} as const satisfies Record<string, ComicSheet>;
