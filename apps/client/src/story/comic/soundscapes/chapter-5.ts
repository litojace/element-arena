/**
 * Chapter 5's sounds, page by page, where they are more than their backdrop's
 * place (chapter-1.ts says how to read one). By name: its comics may join a
 * build after these lines do. Its own effects are in its comics' files.
 */
import type { ComicSheet } from "./soundscape";

export const CHAPTER_5_SHEETS = {
  "ch5.opening": {
    previously: {
      silent: "A memory: only its words are heard.",
    },
    welcome: {
      cues: [
        {
          at: 150,
          cue: "stepStone",
          volume: 0.7,
          ofMotion: true,
          repeat: {
            times: 5,
            every: 300,
          },
        },
      ],
    },
    "ask-the-light": {
      soft: 0.8,
    },
  },
  "ch5.dojo": {
    "night-light": {
      soft: 0.6,
    },
  },
  "ch5.pond": {
    lonely: {
      soft: 0.6,
    },
    "ooh-a-mirror": {
      cues: [
        {
          at: 750,
          cue: "stepStone",
          volume: 0.6,
          ofMotion: true,
          repeat: {
            times: 3,
            every: 320,
          },
        },
      ],
    },
  },
  "ch5.mirrors": {
    hush: {
      soft: 0.7,
    },
    "being-kind": {
      hush: [
        {
          at: 4400,
          why: "Everybody saw, and nobody said a word.",
        },
      ],
    },
    "street-is-full": {
      cues: [
        {
          at: 150,
          cue: "stepStone",
          volume: 0.7,
          ofMotion: true,
          repeat: {
            times: 4,
            every: 290,
          },
        },
      ],
    },
  },
  "ch5.photo": {
    "last-one-standing": {
      cues: [
        {
          at: 150,
          cue: "stepPlanks",
          volume: 0.7,
          ofMotion: true,
          repeat: {
            times: 3,
            every: 320,
          },
        },
      ],
    },
  },
  "ch5.shade": {
    "a-smudge": {
      soft: 0.6,
    },
    "come-on": {
      cues: [
        {
          at: 1920,
          cue: "touchDown",
          volume: 0.7,
        },
        {
          at: 3600,
          cue: "stepStone",
          volume: 0.6,
          ofMotion: true,
          repeat: {
            times: 3,
            every: 340,
          },
        },
      ],
    },
  },
  "ch5.window": {
    obviously: {
      soft: 0.4,
    },
  },
  "ch5.atrium": {
    "it-sounded-sad": {
      cues: [
        {
          at: 1000,
          cue: "stepStone",
          volume: 0.6,
          ofMotion: true,
          repeat: {
            times: 9,
            every: 420,
          },
        },
      ],
    },
    "see-what": {
      cues: [
        {
          at: 250,
          cue: "stepStone",
          volume: 0.7,
          ofMotion: true,
          repeat: {
            times: 3,
            every: 340,
          },
        },
      ],
      hush: [
        {
          at: 2500,
          until: 3900,
          why: "“…Nothing.” It is asked, and does not say.",
        },
      ],
    },
  },
  "ch5.gray": {
    "dont-look": {
      silent:
        "The light goes down for the first time in weeks, and it asks nobody to look.",
    },
    "if-anyone-saw": {
      silent: "It tells what it has hidden. Nobody moves.",
    },
    "turned-it-up": {
      soft: 0.5,
    },
    "favorite-rock": {
      soft: 0.6,
    },
    "still-here": {
      hush: [
        {
          at: 0,
          until: 4000,
          why: "It waits for them to leave.",
        },
      ],
    },
  },
  "ch5.dusk": {
    "we-saw": {
      soft: 0.6,
    },
    "ive-got-you": {
      place: "promenade-night",
      soft: 0.8,
    },
    "thank-you": {
      soft: 0.5,
    },
  },
  "ch5.night": {
    "call-me": {
      cues: [
        {
          at: 350,
          cue: "stepStone",
          volume: 0.6,
          ofMotion: true,
          repeat: {
            times: 4,
            every: 360,
          },
        },
      ],
    },
    "all-by-itself": {
      soft: 0.7,
    },
    home: {
      cues: [
        {
          at: 150,
          cue: "stepStone",
          volume: 0.6,
          ofMotion: true,
          repeat: {
            times: 7,
            every: 390,
          },
        },
      ],
    },
    "your-face": {
      hush: [
        {
          at: 2700,
          until: 4400,
          why: "It has your face. Then it is gone.",
        },
      ],
    },
    listening: {
      hush: [
        {
          at: 5900,
          why: "“To what?” So everybody listens.",
        },
      ],
    },
  },
} satisfies Record<string, ComicSheet>;
