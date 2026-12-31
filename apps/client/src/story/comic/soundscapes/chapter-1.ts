/**
 * Chapter 1's sounds, page by page, where they are more than their
 * backdrop's place (soundscape.ts; docs/audio/story-soundscapes.md has the
 * whole table). Times are from the panel's start, as its poses' are.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_1_SHEETS = {
  "ch1.opening": {
    // The sour note is the hook: the story's first music comes out of the
    // KRUMP (owner, 21 Dec: "Nhạc từ lúc KRUMP"), and stays.
    road: {
      music: { mood: "silent", why: "Nobody has heard the tune yet." },
    },
    burst: {
      music: { mood: "calm", at: 800, why: "It comes out of the KRUMP." },
    },
  },
  "ch1.planA": {
    "feel-that": {
      music: {
        mood: "silent",
        at: 2900,
        why: "“Now hold still a second”: so does the music, for the Hum.",
      },
      hush: [
        {
          at: 2900,
          until: 3700,
          why: "“Feel that?”: the Vale holds still for the Hum.",
        },
      ],
    },
    "the-hum": {
      music: {
        mood: "calm",
        at: 3000,
        why: "“Ours is the first note: DO.” The tune starts on it.",
      },
    },
    softly: {
      music: { mood: "trouble", why: "On tiptoe, and then the Echoes." },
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
  "ch1.askWhy": {
    holding: { soft: 0.5 },
    "once-before": { soft: 0.7 },
  },
  "ch1.goAway": {
    no: { hush: [{ at: 2000, until: 3400, why: "“Go away.” …“No.”" }] },
  },
  "ch1.goodWhile": {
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
    slipped: {
      music: { mood: "trouble", why: "The note slips, and it isn't theirs." },
    },
    "pop-up": {
      music: { mood: "calm", why: "The heads pop up: friends again." },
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
    },
  },
} as const satisfies Record<string, ComicSheet>;
