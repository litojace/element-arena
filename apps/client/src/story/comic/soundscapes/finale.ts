/**
 * The finale's sounds, page by page, where they are more than their backdrop's
 * place (chapter-1.ts says how to read one). By name: its comics may join a
 * build after these lines do. Its own effects are in its comics' files.
 */
import type { ComicSheet } from "./soundscape";

export const FINALE_SHEETS = {
  "c8.opening": {
    road: {
      cues: [
        {
          at: 600,
          cue: "stepGround",
          volume: 0.8,
          ofMotion: true,
          repeat: {
            times: 9,
            every: 340,
          },
        },
      ],
    },
    "sprout-down": {
      soft: 0.8,
    },
  },
  "c8.tunnel": {
    whispering: {
      soft: 0.6,
    },
  },
  "c8.reveal": {
    "come-out": {
      hush: [
        {
          at: 1800,
          why: "The echo goes down the hall. Something down there heard it.",
        },
      ],
    },
    baby: {
      silent: "Something small and frightened: the whole hunt stops at once.",
    },
    everybody: {
      silent: "Eighteen of them, and it is a baby.",
    },
    "scared-of-me": {
      soft: 0.4,
    },
    "wrong-note": {
      silent: "“That's all it ever was.”",
    },
    mystowl: {
      soft: 0.4,
    },
    "i-was-wrong": {
      soft: 0.4,
    },
  },
  "c8.seed": {
    "sat-down": {
      soft: 0.4,
    },
    "you-planted-it": {
      hush: [
        {
          at: 0,
          until: 500,
          why: "Everybody turns to look at one sloth.",
        },
      ],
    },
    "up-already": {
      cues: [
        {
          at: 200,
          cue: "stepStone",
          volume: 0.8,
          ofMotion: true,
          repeat: {
            times: 7,
            every: 560,
          },
        },
      ],
    },
    "seven-names": {
      silent: "Seven notes, one after another, and a gap at the end.",
    },
    "holding-its-roof": {
      soft: 0.6,
    },
    "small-light": {
      soft: 0.5,
    },
  },
  "c8.shy": {
    "deep-breath": {
      silent:
        "Seven notes, then the gap they leave: it is asked to fill it, and can't.",
    },
    "nobody-look": {
      hush: [
        {
          at: 2200,
          why: "Nobody looks. Nobody makes a sound.",
        },
      ],
    },
    "sniper-rule": {
      cues: [
        {
          at: 150,
          cue: "stepStone",
          volume: 0.5,
          ofMotion: true,
          repeat: {
            times: 7,
            every: 410,
          },
        },
      ],
    },
    ting: {
      silent: "“Aim, breathe, wait.”",
    },
    "your-line": {
      silent: "Everybody waits for one hello.",
    },
  },
  "c8.bump": {
    "dirt-in-my-eye": {
      hush: [
        {
          at: 0,
          until: 2800,
          why: "The note is still going round the hall.",
        },
      ],
    },
    "stopped-wincing": {
      silent: "The first time anyone hears it: nothing beside it.",
    },
    "nobody-move": {
      soft: 0.6,
    },
    "two-notes-meet": {
      soft: 0.5,
    },
    "since-hello": {
      soft: 0.5,
    },
  },
  "c8.evening": {
    "good-at-waiting": {
      cues: [
        {
          at: 250,
          cue: "stepGround",
          volume: 0.8,
          ofMotion: true,
          repeat: {
            times: 7,
            every: 240,
          },
        },
      ],
    },
    "its-manners": {
      cues: [
        {
          at: 1500,
          cue: "stepStone",
          volume: 0.5,
          ofMotion: true,
          repeat: {
            times: 5,
            every: 300,
          },
        },
      ],
    },
    "the-title": {
      hush: [
        {
          at: 1000,
          why: "The last thing heard in the story is its new note.",
        },
      ],
    },
  },
} satisfies Record<string, ComicSheet>;
