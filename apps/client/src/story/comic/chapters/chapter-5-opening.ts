/**
 * Chapter 5's opening comic, before its first stage (T1): panels 0 to 4a of
 * docs/story/chapter-5.md on claude/story-design (section 10, "Opening").
 * Panel 2 is two pages, a phone's width each: the sunglasses, and the way
 * home. Everyone on the Promenade wears them until the light comes down.
 */
import type { Comic, ComicActor, ComicPanel, ComicSound } from "../comic-types";
import { previously } from "../previously";
import { CHAPTER_4_EVENING } from "./chapter-4-evening";

/** Panel 1 · establishing · eye level · 4.5 s: midnight, bright as noon. */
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

/** Panel 2 · medium · eye level: Flash lends everyone a pair. */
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
      spot: { x: 27.5, bottom: 11, height: 27 },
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
      spot: { x: 57, bottom: 17, height: 38 },
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "left",
      glasses: { pair: "gold" },
      walkIn: { from: 14, ms: 5400 },
      spot: { x: 40, bottom: 13, height: 42 },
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
      line: "story.ch5.opening.tooBright",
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

/**
 * Panel 3 · close · slightly low · 4 s: a flower stuck facing the light. You
 * stand between it and the light, so it faces you both.
 */
const madameSunny: ComicPanel = {
  backdrop: "promenade-door",
  width: 1,
  ms: 4200,
  camera: {
    from: { x: 0, y: 0, zoom: 1.04 },
    to: { x: -1, y: 0, zoom: 1.08 },
    ms: 4000,
  },
  actors: [
    {
      who: "you",
      pose: "idle",
      facing: "left",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 84, bottom: 14, height: 44 },
    },
    {
      who: "madameSunny",
      pose: "idle",
      facing: "right",
      tilt: 7,
      glasses: { pair: "lilac" },
      spot: { x: 38, bottom: 14, height: 38 },
    },
  ],
  cues: [{ at: 600, cue: "creak" }],
  bubbles: [
    {
      who: "madameSunny",
      line: "story.ch5.opening.allTheWayUp",
      left: 22,
      right: 24,
      top: 3,
      at: 900,
    },
    {
      who: "madameSunny",
      line: "story.ch5.opening.hasntBlinked",
      left: 22,
      right: 24,
      top: 26,
      at: 2600,
    },
  ],
};

/** Lumoth by the lamp, in the air: it never lands there. */
const LUMOTH_IN_THE_AIR: ComicActor = {
  who: "lumoth",
  pose: "idle",
  noShadow: true,
  afloat: true,
  spot: { x: 46, bottom: 26, height: 38 },
};

/** Panel 4 · medium · eye level · 3.5 s: a lamp. */
const aLamp: ComicPanel = {
  backdrop: "promenade-lamp",
  width: 1,
  ms: 4200,
  camera: {
    from: { x: 4, y: 0, zoom: 1.1 },
    to: { x: 0, y: 0, zoom: 1.04 },
    ms: 1600,
  },
  actors: [
    {
      ...LUMOTH_IN_THE_AIR,
      // A wing's width from the glass.
      spot: { x: 48.5, bottom: 42, height: 38 },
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
      spot: { x: 81, bottom: 14, height: 44 },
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

/** Panel 4a, over your shoulder: what you say, and what Lumoth makes of it. */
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

export const CHAPTER_5_OPENING: Comic = {
  id: "ch5.opening",
  place: { before: "c5-t1" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    previously(CHAPTER_4_EVENING, "missed-a-beat", {
      caption: "story.ch5.previously",
      cue: "fountain",
    }),
    { id: "arrival", panels: [arrival] },
    { id: "sunglasses", panels: [sunglasses] },
    { id: "at-your-speed", panels: [atYourSpeed] },
    { id: "madame-sunny", panels: [madameSunny] },
    { id: "a-lamp", panels: [aLamp] },
    {
      id: "hi",
      panels: [overYourShoulder],
      replies: [
        { id: "hi", line: "story.ch5.opening.hi" },
        { id: "thats-a-lamp", line: "story.ch5.opening.thatsALamp" },
      ],
    },
    {
      id: "shiny-too",
      panels: [
        {
          ...overYourShoulder,
          ms: 3400,
          bubbles: [
            {
              who: "lumoth",
              line: "story.ch5.opening.shinyToo",
              left: 3,
              right: 50,
              top: 4,
              at: 300,
            },
          ],
        },
      ],
    },
  ],
};
