/**
 * Chapter 5's opening comic, before its first stage (T1): the page plan's
 * `ch5.opening` (docs/story/read-through/chapter-5-english.md). Everyone on
 * the Promenade wears sunglasses until the light comes down.
 */
import type { Comic, ComicActor, ComicPanel, ComicSound } from "../comic-types";
import { humSoFar } from "../hum-so-far";
import { previously } from "../previously";
import { CHAPTER_4_EVENING } from "./chapter-4-evening";

/** Midnight, bright as noon. */
const arrival: ComicPanel = {
  backdrop: "promenade-arrival",
  width: 1,
  ms: 4500,
  // Out from under the arch, and on toward the doors the light comes from.
  camera: {
    from: { x: 7, y: 0, zoom: 1.16 },
    to: { x: -8, y: 3, zoom: 1.26 },
    ms: 4500,
  },
  actors: [],
  cues: [
    { at: 0, cue: "fountain", volume: 0.5, cutAfter: 4000 },
    { at: 600, cue: "shimmer" },
  ],
  caption: "story.ch5.opening.place",
  captionAt: 1000,
};

/** Fresh out of the arch, and Flash with a pair for each. Nobody can look. */
const welcome: ComicPanel = {
  backdrop: "promenade-arch",
  width: 1,
  ms: 5200,
  camera: {
    from: { x: 8, y: -6, zoom: 1.18 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 500,
    ms: 2200,
  },
  // (Low on the walk: Tidefin's words clear your ears in Japanese.)
  actors: [
    {
      who: "flash",
      pose: "idle",
      facing: "right",
      mood: "happy",
      glasses: { pair: "mint" },
      beats: [
        { at: 300, pose: "wave" },
        { at: 1900, pose: "jump" },
      ],
      spot: { x: 27.5, bottom: 12, height: 27 },
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "left",
      mood: "hurt",
      walkIn: { from: 10, ms: 1500 },
      spot: { x: 46, bottom: 12, height: 42 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "left",
      mood: "hurt",
      tag: true,
      walkIn: { from: 12, ms: 1700 },
      spot: { x: 63, bottom: 12, height: 42 },
    },
    {
      who: "tidefin",
      pose: "idle",
      facing: "left",
      mood: "hurt",
      walkIn: { from: 14, ms: 1900 },
      spot: { x: 83, bottom: 12, height: 40 },
    },
  ],
  cues: [{ at: 200, cue: "shimmer", volume: 0.6 }],
  bubbles: [
    {
      who: "flash",
      line: "story.ch5.opening.welcome",
      left: 20,
      right: 44,
      top: 4,
      at: 700,
    },
    {
      who: "tidefin",
      line: "story.ch5.opening.astrabun",
      left: 58,
      right: 2,
      top: 4,
      at: 2900,
    },
  ],
};

/** A pair going on: small, beside its head or over it, and gone as the next
 * one speaks. */
const clik = (
  x: number,
  bottom: number,
  at: number,
  tilt: number,
): ComicSound => ({
  text: "clik",
  x,
  bottom,
  tilt,
  size: "soft",
  at,
  until: at + 900,
});

/** A pair for everyone. */
const sunglasses: ComicPanel = {
  backdrop: "promenade-arch",
  width: 1,
  ms: 4600,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 0, y: 0, zoom: 1.07 },
    ms: 4000,
  },
  actors: [
    {
      who: "flash",
      pose: "idle",
      facing: "right",
      glasses: { pair: "mint" },
      beats: [{ at: 300, pose: "wave" }],
      spot: { x: 27.5, bottom: 14, height: 27 },
    },
    {
      who: "wombolder",
      pose: "idle",
      mood: "focus",
      glasses: { pair: "gold", at: 2400 },
      spot: { x: 41.5, bottom: 14, height: 42 },
    },
    {
      who: "you",
      pose: "idle",
      mood: "focus",
      tag: true,
      glasses: { pair: "coral", at: 2600 },
      spot: { x: 59.5, bottom: 14, height: 42 },
    },
    {
      who: "tidefin",
      pose: "idle",
      mood: "focus",
      glasses: { pair: "lilac", at: 2800 },
      spot: { x: 82.5, bottom: 14, height: 40 },
    },
  ],
  sounds: [
    clik(27.5, 48, 2400, -8),
    clik(56.5, 59, 2600, 4),
    clik(88, 60, 2800, 9),
  ],
  cues: [2400, 2600, 2800].map((at) => ({ at, cue: "glassTink" as const })),
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch5.opening.nobodysSlept",
      left: 21,
      right: 45,
      top: 4,
      at: 800,
    },
    {
      who: "tidefin",
      line: "story.ch5.opening.sunglasses",
      left: 57,
      right: 2,
      top: 4,
      at: 3200,
    },
  ],
};

/** From behind the three of you, up the road: the blade of light. */
const askTheLight: ComicPanel = {
  backdrop: "promenade-wide",
  width: 1,
  ms: 5200,
  camera: {
    from: { x: 0, y: 0, zoom: 1 },
    to: { x: 0, y: -3, zoom: 1.12 },
    ms: 4800,
  },
  actors: [
    {
      who: "tidefin",
      pose: "idle",
      facing: "up",
      glasses: { pair: "lilac" },
      spot: { x: 26, bottom: 14, height: 42 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "up",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 49, bottom: 14, height: 43 },
    },
    {
      // It turns to you: this one is yours to do.
      who: "wombolder",
      pose: "idle",
      facing: "up",
      turns: [{ at: 2600, facing: "left" }],
      glasses: { pair: "gold" },
      spot: { x: 72, bottom: 14, height: 44 },
    },
  ],
  cues: [{ at: 200, cue: "shimmer" }],
  bubbles: [
    {
      who: "tidefin",
      line: "story.ch5.opening.seesEverything",
      left: 3,
      right: 55,
      top: 4,
      at: 600,
    },
    {
      who: "wombolder",
      line: "story.ch5.opening.tooBright",
      left: 55,
      right: 3,
      top: 4,
      at: 2900,
    },
  ],
};

/** …and two of them go home, side by side, at Wombolder's speed. */
const atYourSpeed: ComicPanel = {
  backdrop: "promenade-arch",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 0, y: 0, zoom: 1.07 },
    to: { x: 2, y: 0, zoom: 1.05 },
    ms: 5000,
  },
  actors: [
    {
      who: "tidefin",
      pose: "idle",
      facing: "left",
      glasses: { pair: "lilac" },
      walkIn: { from: 14, ms: 5400 },
      spot: { x: 57, bottom: 14, height: 38 },
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "left",
      glasses: { pair: "gold" },
      walkIn: { from: 14, ms: 5400 },
      spot: { x: 40, bottom: 14, height: 42 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "left",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 84, bottom: 14, height: 42 },
    },
  ],
  cues: [{ at: 300, cue: "stepsAway" }],
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch5.opening.stillSkipping",
      left: 21,
      right: 47,
      top: 4,
      at: 600,
    },
    {
      who: "tidefin",
      line: "story.ch5.opening.yourSpeed",
      left: 55,
      right: 14,
      top: 4,
      at: 2600,
    },
  ],
};

/** A flower stuck facing the light. You stand between the two. */
const MADAME_SUNNY: ComicActor = {
  who: "madameSunny",
  pose: "idle",
  facing: "right",
  tilt: 7,
  glasses: { pair: "lilac" },
  on: "the step",
  spot: { x: 38, bottom: 15.5, height: 32 },
};
const YOU_BY_THE_DOOR: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 89, bottom: 14, height: 44 },
};

const madameSunny: ComicPanel = {
  backdrop: "promenade-door",
  width: 1,
  ms: 6400,
  camera: {
    from: { x: 0, y: 0, zoom: 1.04 },
    to: { x: -1, y: 0, zoom: 1.06 },
    ms: 6000,
  },
  actors: [YOU_BY_THE_DOOR, MADAME_SUNNY],
  cues: [{ at: 300, cue: "creak" }],
  bubbles: [
    {
      who: "madameSunny",
      line: "story.ch5.opening.goodNoon",
      left: 4,
      right: 18,
      top: 2,
      at: 600,
    },
    {
      who: "madameSunny",
      line: "story.ch5.opening.ourKeeper",
      left: 4,
      right: 18,
      top: 16,
      at: 2500,
    },
    {
      who: "madameSunny",
      line: "story.ch5.opening.noteOfLight",
      left: 4,
      right: 18,
      top: 29,
      at: 4300,
    },
  ],
};

/** Closer. On "why" its eyes slide off, away from you both. */
const nobodyKnowsWhy: ComicPanel = {
  backdrop: "promenade-door",
  width: 1,
  ms: 6600,
  camera: {
    from: { x: 2, y: 0, zoom: 1.12 },
    to: { x: 1, y: 0, zoom: 1.16 },
    ms: 6200,
  },
  actors: [
    {
      ...YOU_BY_THE_DOOR,
      tag: false,
      spot: { x: 83.5, bottom: 14, height: 44 },
    },
    {
      ...MADAME_SUNNY,
      turns: [
        { at: 1900, facing: "down" },
        { at: 3000, facing: "right" },
      ],
      // (Both feet on the step: its end is near.)
      spot: { x: 39, bottom: 15.5, height: 31 },
    },
  ],
  cues: [{ at: 1800, cue: "creak", volume: 0.6 }],
  bubbles: [
    {
      who: "madameSunny",
      line: "story.ch5.opening.allTheWayUp",
      left: 4,
      right: 24,
      top: 2,
      at: 500,
    },
    {
      who: "madameSunny",
      line: "story.ch5.opening.hasntBlinked",
      left: 4,
      right: 24,
      top: 16,
      at: 2700,
    },
    {
      who: "madameSunny",
      line: "story.ch5.opening.goAndAsk",
      left: 4,
      right: 24,
      top: 29,
      at: 4500,
    },
  ],
};

/**
 * Lumoth by the lamp, in the air: it never lands there. Its shadow lies on
 * the floor you stand on (at 14).
 */
const LUMOTH_IN_THE_AIR: ComicActor = {
  who: "lumoth",
  pose: "idle",
  floats: 12,
  afloat: true,
  on: "the air",
  spot: { x: 46, bottom: 26, height: 38 },
};

/** A lamp. */
const aLamp: ComicPanel = {
  backdrop: "promenade-lamp",
  width: 1,
  ms: 4200,
  camera: {
    from: { x: 4, y: -2, zoom: 1.1 },
    to: { x: 0, y: 0, zoom: 1.04 },
    ms: 1600,
  },
  actors: [
    {
      ...LUMOTH_IN_THE_AIR,
      // A wing's width from the glass.
      spot: { x: 48.5, bottom: 42, height: 38 },
      floats: 28,
      facing: "right",
      mood: "focus",
      moods: [{ at: 2200, mood: "happy" }],
      glasses: { pair: "gold" },
      walkIn: { from: -46, ms: 1400 },
      beats: [
        { at: 0, pose: "dash" },
        { at: 700, pose: "dash" },
        { at: 1400, pose: "land" },
      ],
    },
    {
      who: "you",
      pose: "idle",
      facing: "left",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 82, bottom: 14, height: 44 },
    },
  ],
  sounds: [
    { text: "bonk", x: 48.5, bottom: 86, tilt: -6, size: "soft", at: 1400 },
  ],
  cues: [
    { at: 0, cue: "flutter" },
    { at: 1400, cue: "glassTink" },
  ],
  bubbles: [
    {
      who: "lumoth",
      line: "quips.lumoth.lamp",
      left: 3,
      right: 58,
      top: 4,
      at: 1700,
    },
  ],
};

/** Over your shoulder: what you say. */
const overYourShoulder: ComicPanel = {
  backdrop: "promenade-lamp",
  width: 1,
  ms: 1600,
  camera: {
    from: { x: 0, y: 0, zoom: 1.08 },
    to: { x: 0, y: 0, zoom: 1.08 },
    ms: 1,
  },
  actors: [
    {
      ...LUMOTH_IN_THE_AIR,
      facing: "down",
      mood: "happy",
      glasses: { pair: "gold", slipped: 0.5 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "up",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 74, bottom: 14, height: 52 },
    },
  ],
};

/** It leans in, delighted. */
const shinyToo: ComicPanel = {
  ...overYourShoulder,
  ms: 3600,
  camera: {
    from: { x: 0, y: 0, zoom: 1.08 },
    to: { x: 2, y: -2.5, zoom: 1.12 },
    ms: 3600,
  },
  actors: overYourShoulder.actors.map((a) =>
    a.who === "lumoth"
      ? {
          ...a,
          begins: { up: 9 },
          legs: [{ at: 100, ms: 700, to: { up: 0 } }],
          spot: { x: 43, bottom: 14, height: 36 },
          floats: 3,
        }
      : { ...a, spot: { x: 80, bottom: 14, height: 50 } },
  ),
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.opening.shinyToo",
      left: 3,
      right: 28,
      top: 5,
      at: 500,
    },
  ],
};
/** Closer: it means it. */
const aTussleFirst: ComicPanel = {
  ...shinyToo,
  ms: 4800,
  camera: {
    from: { x: 2, y: -2.5, zoom: 1.12 },
    to: { x: 3, y: -4.5, zoom: 1.17 },
    ms: 4600,
  },
  actors: shinyToo.actors.map((a) =>
    a.who === "lumoth"
      ? {
          ...a,
          // (It hovers where it ended: no way left to go.)
          begins: undefined,
          legs: undefined,
          spot: { x: 43, bottom: 23, height: 36 },
          floats: 12,
        }
      : a,
  ),
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.opening.newOnes",
      left: 3,
      right: 66,
      top: 4,
      at: 400,
    },
    {
      who: "lumoth",
      line: "story.ch5.opening.whoImFlyingWith",
      left: 6,
      right: 66,
      top: 38,
      at: 2300,
    },
  ],
};

export const CHAPTER_5_OPENING: Comic = {
  id: "ch5.opening",
  place: { before: "c5-t1" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    humSoFar({
      tuned: 4,
      lines: [
        "story.ch5.before.hum",
        "story.ch5.before.count",
        "story.ch5.before.hunt",
      ],
    }),
    previously(CHAPTER_4_EVENING, "missed-a-beat", {
      caption: "story.ch5.previously",
      cue: "fountain",
    }),
    { id: "midnight", panels: [arrival] },
    { id: "welcome", panels: [welcome] },
    { id: "sunglasses", panels: [sunglasses] },
    { id: "ask-the-light", panels: [askTheLight] },
    { id: "at-your-speed", panels: [atYourSpeed] },
    { id: "madame-sunny", panels: [madameSunny] },
    { id: "nobody-knows-why", panels: [nobodyKnowsWhy] },
    { id: "a-lamp", panels: [aLamp] },
    {
      id: "your-reply",
      panels: [overYourShoulder],
      replies: [
        { id: "hi", line: "story.ch5.opening.hi" },
        { id: "thats-a-lamp", line: "story.ch5.opening.thatsALamp" },
      ],
    },
    { id: "shiny-too", panels: [shinyToo] },
    { id: "a-tussle-first", panels: [aTussleFirst] },
  ],
};
