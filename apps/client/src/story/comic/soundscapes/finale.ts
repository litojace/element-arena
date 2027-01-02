/**
 * The finale's sounds, page by page, where they are more than their backdrop's
 * place (chapter-1.ts says how to read one). By name: its comics may join a
 * build after these lines do. Its own effects are in its comics' files.
 */
import type { ComicSheet } from "./soundscape";

export const FINALE_SHEETS = {
  "c8.opening": {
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
    "first-tussle": { plain: "Two Echoes helped each other up." },
    "dont-snuff": { plain: "They find out whom they came to hurt." },
    "this-side": { plain: "They stand round it, to keep it safe." },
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
    "one-each": { plain: "The last song begins here." },
    "walk-it-through": { plain: "The last song begins here." },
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
    "scared-to-sing": { plain: "Everybody here was afraid once." },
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
