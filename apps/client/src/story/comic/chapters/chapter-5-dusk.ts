/**
 * Chapter 5's goodbyes, on the first real evening (page plan:
 * docs/story/read-through/chapter-5-english.md, `ch5.dusk`): the sunglasses
 * come off, Prismell hears what everyone saw, the photo is taken, and SOL
 * sounds over a town going to bed. The day goes out of the pages one by
 * one; the last of them is black.
 */
import { noteBack } from "../hum-so-far";
import type {
  Comic,
  ComicActor,
  ComicPanel,
  PictureProp,
} from "../comic-types";
import { KEEPER_NOTES } from "../cues/notes";
import { FRAME } from "../scenery/vale-frame";
import { HAMMOCK_BOX, NIGHT_LIGHT } from "../scenery/shade-dusk-places";
import { CHAPTER_5_IN_THE_DARK } from "./chapter-5-dark";

/** Flash's basket, and a pair of glasses that somebody drops into it. */
const BASKET = { x: 45, bottom: 13, height: 24 } as const;
const dropped = (
  pair: "mint" | "lilac" | "coral",
  aside: number,
  from: { x: number; y: number },
  at: number,
): PictureProp => ({
  picture: `worn-glasses-${pair}-front`,
  spot: { x: BASKET.x + aside, bottom: 28, height: 6 },
  // (Seen from the moment it is let go: never hanging over a head.)
  at: at - 80,
  slide: { from, at, ms: 620, falls: true },
  until: at + 640,
  over: 120,
});

/** Nobody needs them. The sunflower has only looked one way for weeks. */
const bedtime: ComicPanel = {
  backdrop: "promenade-sunset",
  width: 1,
  ms: 8200,
  camera: {
    from: { x: 0, y: -5, zoom: 1.14 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 6400,
  },
  cues: [
    { at: 900, cue: "glassTink", volume: 0.7 },
    { at: 1500, cue: "glassTink", volume: 0.6, semitones: 3 },
    { at: 2100, cue: "glassTink", volume: 0.5, semitones: -2 },
    { at: 4000, cue: "creak", volume: 0.6 },
  ],
  props: [
    dropped("coral", -3, { x: -24, y: -24 }, 380),
    dropped("mint", 3, { x: 22, y: -24 }, 980),
    dropped("lilac", 1, { x: 40, y: -20 }, 1580),
    { picture: "glasses-basket", spot: BASKET },
  ],
  actors: [
    {
      who: "you",
      pose: "idle",
      facing: "right",
      tag: true,
      spot: { x: 11, bottom: 14, height: 36 },
    },
    {
      who: "flash",
      pose: "idle",
      facing: "right",
      mood: "happy",
      beats: [{ at: 700, pose: "jump" }],
      spot: { x: 31, bottom: 14, height: 29 },
    },
    {
      // Stuck looking right; then it comes round, with a creak.
      who: "madameSunny",
      pose: "idle",
      facing: "right",
      turns: [
        { at: 4000, facing: "down" },
        { at: 4700, facing: "left" },
      ],
      moods: [{ at: 4700, mood: "happy" }],
      spot: { x: 66, bottom: 14, height: 38 },
    },
    {
      who: "trinket",
      pose: "idle",
      facing: "left",
      spot: { x: 86, bottom: 14, height: 30 },
    },
  ],
  bubbles: [
    {
      who: "flash",
      line: "story.ch5.dusk.basket",
      left: 14,
      right: 40,
      top: 4,
      at: 700,
    },
    {
      who: "madameSunny",
      line: "story.ch5.dusk.aLeft",
      left: 52,
      right: 4,
      top: 22,
      at: 5100,
    },
  ],
};

/** On the steps, face to face for once. */
const weSaw: ComicPanel = {
  backdrop: "atrium-front",
  width: 1,
  ms: 7600,
  camera: {
    from: { x: 0, y: -2, zoom: 1.04 },
    to: { x: 0, y: -4, zoom: 1.1 },
    ms: 7000,
  },
  actors: [
    {
      who: "madameSunny",
      pose: "idle",
      facing: "right",
      spot: { x: 29, bottom: 13, height: 37 },
    },
    {
      who: "prismell",
      pose: "idle",
      facing: "left",
      moods: [{ at: 4600, mood: "happy" }],
      spot: { x: 67, bottom: 13, height: 47 },
    },
  ],
  bubbles: [
    {
      who: "madameSunny",
      line: "story.ch5.dusk.weSaw",
      left: 5,
      right: 46,
      top: 5,
      at: 800,
    },
    {
      who: "prismell",
      line: "story.ch5.dusk.couldHaveSaid",
      left: 58,
      right: 3,
      top: 12,
      at: 4600,
    },
  ],
};

const inFrame = (x: number) => (100 * x) / FRAME.w;
const overFoot = (y: number) => (100 * (FRAME.h - y)) / FRAME.h;
/** Too bright for weeks; now the only light in the Shade, and very low. */
const iveGotYou: ComicPanel = {
  backdrop: "shade-dusk",
  width: 1,
  ms: 7200,
  camera: {
    from: { x: 0, y: -3, zoom: 1.08 },
    to: { x: -3, y: -6, zoom: 1.2 },
    ms: 6600,
  },
  cues: [{ at: 0, cue: "breeze", volume: 0.4 }],
  props: [
    {
      picture: "shade-dusk-hammock",
      layer: "mid",
      front: true,
      spot: {
        x: inFrame(HAMMOCK_BOX.x + HAMMOCK_BOX.w / 2),
        bottom: overFoot(HAMMOCK_BOX.y + HAMMOCK_BOX.h),
        height: (100 * HAMMOCK_BOX.h) / FRAME.h,
      },
    },
  ],
  actors: [
    {
      // Up to its chin in the hammock.
      who: "waltz",
      pose: "idle",
      facing: "left",
      layer: "mid",
      noShadow: true,
      on: "the hammock",
      spot: { x: 57.6, bottom: 38, height: 26 },
    },
    {
      who: "lumoth",
      pose: "idle",
      facing: "right",
      mood: "happy",
      layer: "mid",
      spot: {
        x: inFrame(NIGHT_LIGHT.x),
        bottom: overFoot(NIGHT_LIGHT.foot),
        height: 36,
      },
    },
  ],
  bubbles: [
    {
      who: "waltz",
      line: "story.ch5.dusk.notScared",
      voice: "small",
      left: 48,
      right: 3,
      top: 4,
      at: 900,
    },
    {
      who: "lumoth",
      line: "quips.lumoth.nightLight",
      left: 6,
      right: 52,
      top: 24,
      at: 4300,
    },
  ],
};

/** The cloth at a beak, as it faces right (chapter-5-shade.ts). */
const CLOTH = { picture: "polish-cloth", x: 24, up: 4, width: 21 } as const;
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  facing: "left",
  spot: { x: 31, bottom: 13, height: 42 },
};
const PRISMELL: ComicActor = {
  who: "prismell",
  pose: "idle",
  facing: "right",
  spot: { x: 66, bottom: 13, height: 45 },
};
/** The other cloth goes over the shell, and rests on it. */
const SHELL_CLOTH = { x: 61.5, bottom: 42, height: 12 } as const;

/** Back to back, each at its own shine. Nobody compares. */
const samePolish: ComicPanel = {
  backdrop: "atrium-front",
  width: 1,
  ms: 6000,
  camera: {
    from: { x: 0, y: -3, zoom: 1.06 },
    to: { x: 0, y: -5, zoom: 1.12 },
    ms: 5600,
  },
  cues: [
    { at: 200, cue: "polish", volume: 0.7 },
    { at: 1700, cue: "squeak", volume: 0.5 },
  ],
  props: [
    {
      picture: "polish-cloth",
      front: true,
      tilt: -24,
      spot: SHELL_CLOTH,
      slide: { from: { x: 9, y: 3 }, at: 300, ms: 2600, asLeg: true },
    },
  ],
  actors: [{ ...HALCYRA, has: CLOTH }, PRISMELL],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.dusk.samePolish",
      left: 8,
      right: 58,
      top: 6,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.dusk.samePolishDarling",
      left: 56,
      right: 6,
      top: 14,
      at: 3000,
    },
  ],
};

/** The cloths stop. They look at each other. */
const thankYou: ComicPanel = {
  backdrop: "atrium-front",
  width: 1,
  ms: 7000,
  camera: {
    from: { x: 0, y: -5, zoom: 1.12 },
    to: { x: 0, y: -8, zoom: 1.22 },
    ms: 6400,
  },
  props: [
    {
      picture: "polish-cloth",
      front: true,
      tilt: -24,
      spot: SHELL_CLOTH,
      until: 2700,
      over: 400,
    },
  ],
  actors: [
    {
      ...HALCYRA,
      has: { ...CLOTH, x: 19, up: -10 },
      turns: [{ at: 1300, facing: "right" }],
    },
    {
      ...PRISMELL,
      turns: [{ at: 3000, facing: "left" }],
      moods: [{ at: 4600, mood: "happy" }],
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.dusk.thankYou",
      left: 8,
      right: 54,
      top: 6,
      at: 1700,
    },
    {
      who: "prismell",
      line: "story.ch5.dusk.iconic",
      left: 60,
      right: 8,
      top: 14,
      at: 4600,
    },
  ],
};

/** One roll left, and the smallest voice in town. */
const onePhotoPlease: ComicPanel = {
  backdrop: "atrium-front",
  width: 1,
  ms: 8200,
  camera: {
    from: { x: 3, y: -6, zoom: 1.18 },
    to: { x: 0, y: -2, zoom: 1.05 },
    ms: 6800,
  },
  actors: [
    {
      who: "gilt",
      pose: "idle",
      facing: "right",
      has: { picture: "photo-roll", x: 34, up: 14, width: 26 },
      beats: [{ at: 7200, pose: "jump" }],
      moods: [{ at: 7200, mood: "happy" }],
      spot: { x: 31, bottom: 13, height: 33 },
    },
    {
      ...PRISMELL,
      facing: "left",
      moods: [{ at: 6300, mood: "happy" }],
      spot: { x: 67, bottom: 13, height: 47 },
    },
  ],
  bubbles: [
    {
      who: "gilt",
      line: "story.ch5.dusk.onePhoto",
      voice: "small",
      left: 5,
      right: 46,
      top: 6,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.dusk.onePhotoThen",
      left: 58,
      right: 4,
      top: 12,
      at: 5200,
    },
  ],
};

/** Someone in the photo, as the shutter caught them. */
const caught = (
  who: ComicActor["who"],
  x: number,
  bottom: number,
  height: number,
  how: Partial<ComicActor> = {},
): ComicActor => ({
  who,
  pose: "idle",
  facing: "down",
  mood: "happy",
  spot: { x, bottom, height },
  ...how,
});

/** The photo: Gilt took it, so everyone but Gilt is in it. */
const thePhoto: ComicPanel = {
  backdrop: "atrium-front-photo",
  photo: true,
  width: 1,
  ms: 3200,
  cues: [{ at: 0, cue: "shutters", volume: 0.8 }],
  camera: {
    // As low as it goes: floor under the front row, over the photo's paper.
    from: { x: 0, y: -2, zoom: 1.04 },
    to: { x: 0, y: -2, zoom: 1.04 },
    ms: 1,
  },
  actors: [
    // On the steps behind them all.
    caught("prismell", 50, 34, 56, { on: "the steps" }),
    caught("lumoth", 33, 22.8, 35),
    caught("madameSunny", 66.5, 22.8, 31),
    caught("waltz", 75.5, 22.8, 28),
    caught("trinket", 23, 22.8, 25),
    // Late: still coming in at the edge.
    caught("halcyra", 93.5, 28.7, 40, {
      on: "the air",
      pose: "run",
      facing: "left",
      mood: "normal",
      floats: 5,
    }),
    caught("sunbara", 39.5, 18.4, 28, { pose: "sit" }),
    caught("flash", 60, 18.4, 23),
    caught("you", 50, 18.4, 27),
  ],
  caption: "story.ch5.dusk.cameOut",
  captionAt: 1500,
};

/** Its note, over the boulevard; the lamps catch one group after another. */
const note: ComicPanel = {
  backdrop: "promenade-dusk",
  width: 1,
  ms: 7800,
  camera: {
    from: { x: 0, y: -4, zoom: 1.12 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 6400,
  },
  cues: [
    { at: 700, cue: "keeperNote", semitones: KEEPER_NOTES.sol },
    { at: 4400, cue: "lanternCatch", volume: 0.5 },
    { at: 5100, cue: "lanternCatch", volume: 0.4 },
    { at: 5800, cue: "lanternCatch", volume: 0.3 },
  ],
  actors: [
    {
      who: "prismell",
      pose: "idle",
      facing: "up",
      spot: { x: 50, bottom: 13, height: 45 },
    },
    {
      who: "waltz",
      pose: "idle",
      facing: "right",
      asleep: true,
      spot: { x: 73, bottom: 13, height: 28 },
    },
    {
      who: "trinket",
      pose: "idle",
      facing: "left",
      asleep: true,
      spot: { x: 26, bottom: 13, height: 28 },
    },
  ],
  sounds: [
    {
      text: { line: "story.ch5.dusk.note" },
      x: 58,
      bottom: 56,
      tilt: 5,
      size: "soft",
      at: 700,
      drift: true,
      tinted: true,
    },
  ],
  caption: "story.ch5.dusk.colorOfDark",
  captionAt: 3600,
};

export const CHAPTER_5_DUSK: Comic = {
  id: "ch5.dusk",
  place: { after: "c5-t8" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    { id: "bedtime", panels: [bedtime] },
    { id: "we-saw", panels: [weSaw] },
    { id: "ive-got-you", panels: [iveGotYou] },
    { id: "same-polish", panels: [samePolish] },
    { id: "thank-you", panels: [thankYou] },
    { id: "one-photo-please", panels: [onePhotoPlease] },
    { id: "the-photo", panels: [thePhoto] },
    { id: "note", panels: [note] },
    noteBack({ tuned: 5, line: "story.ch5.noteBack" }),
    CHAPTER_5_IN_THE_DARK,
  ],
};
