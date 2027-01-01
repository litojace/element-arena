/**
 * Chapter 1's sounds, page by page, where they are more than their
 * backdrop's place (soundscape.ts; docs/audio/story-soundscapes.md has the
 * whole table). Times are from the panel's start, as its poses' are.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_1_SHEETS = {
  "ch1.opening": {
    // You walk in, to 1500.
    why: {
      cues: [{ at: 120, cue: "stepGround", repeat: { times: 6, every: 230 } }],
    },
    // You walk up to the rock, to 1650: a sound as each foot comes down.
    wake: {
      cues: [{ at: 340, cue: "stepGround", repeat: { times: 6, every: 245 } }],
    },
  },
  "ch1.planA": {
    "feel-that": {
      hush: [
        {
          at: 2900,
          until: 3700,
          why: "“Feel that?”: the Vale holds still for the Hum.",
        },
      ],
    },
    "every-morning": { soft: 0.6 },
    "this-week": {
      soft: 0.6,
      cues: [{ at: 2950, cue: "stoneLands" }],
    },
    // Plod walks in, to 2600, softly: it is the mayor of softly.
    softly: {
      cues: [
        {
          at: 150,
          cue: "stepGround",
          volume: 0.5,
          repeat: { times: 7, every: 340 },
        },
      ],
    },
  },
  "ch1.planB": {
    "three-heads": {
      cues: [{ at: 2500, cue: "stoneLands", volume: 0.5 }],
    },
  },
  "ch1.sprout": {
    pointing: { cues: [{ at: 450, cue: "leavesStir" }] },
    probably: { cues: [{ at: 700, cue: "leavesStir", volume: 0.7 }] },
  },
  "ch1.planC": {
    // Wombolder goes ahead, 200 to 1100.
    scout: {
      cues: [
        {
          at: 240,
          cue: "stepGround",
          semitones: -4,
          repeat: { times: 4, every: 230 },
        },
      ],
    },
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
    card: { cues: [{ at: 2300, cue: "cardTurn", volume: 0.7 }] },
    "for-them": { cues: [{ at: 1900, cue: "cardTurn" }] },
    // You walk into the camp, to 900.
    stop: {
      cues: [{ at: 100, cue: "stepGround", repeat: { times: 4, every: 210 } }],
    },
  },
  "ch1.canyon": {
    "plan-c": { cues: [{ at: 2230, cue: "stoneLands", volume: 0.6 }] },
    "you-and-i": {
      cues: [
        { at: 2630, cue: "stoneLands", volume: 0.7 },
        { at: 2930, cue: "stoneLands", volume: 0.5 },
      ],
    },
  },
  "ch1.askWhy": {
    // Wombolder runs at the gate, 700 to 1900, and sits where it lands.
    "gate-wins": {
      cues: [
        {
          at: 720,
          cue: "stepStone",
          semitones: -4,
          repeat: { times: 7, every: 150 },
        },
        { at: 2380, cue: "sitDown", semitones: -2 },
      ],
    },
    holding: { soft: 0.5 },
    "once-before": { soft: 0.7 },
  },
  "ch1.goAway": {
    no: { hush: [{ at: 2000, until: 3400, why: "“Go away.” …“No.”" }] },
  },
  "ch1.goodWhile": {
    "kept-away": { cues: [{ at: 2030, cue: "stoneLands" }] },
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
      cues: [
        { at: 620, cue: "sitDown", semitones: -2 },
        { at: 2150, cue: "sitDown", semitones: -5, volume: 1.2 },
        { at: 3600, cue: "sitDown", semitones: 2, volume: 0.8 },
      ],
    },
    horns: { cues: [{ at: 300, cue: "cardTurn" }] },
    "bonked-it-wrong": { soft: 0.6 },
    "never-me": {
      hush: [{ at: 0, until: 1000, why: "It lets go: only the Hum is left." }],
      soft: 0.6,
    },
  },
  "ch1.oneNight": {
    // The village's tussles: they land on 900, 2100 and 3000.
    everybody: {
      cues: [
        { at: 1000, cue: "touchDown", volume: 0.6 },
        { at: 2200, cue: "touchDown", semitones: -3, volume: 0.7 },
      ],
    },
    "still-pointing": { cues: [{ at: 700, cue: "leavesStir" }] },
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
    },
  },
} as const satisfies Record<string, ComicSheet>;
