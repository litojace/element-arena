/**
 * Chapter 4, panels 11 to 14: the morning after the Keeper. Snoozaku awake
 * and hungry, Astrabun's mochi, the dream that hid from it, and the whole
 * town waking at once.
 */
import {
  HEIGHTS_GROUND,
  SHIP_SIDE_SPOT,
} from "../backdrops/dozy-heights-ground";
import type {
  Comic,
  ComicActor,
  ComicPanel,
  PictureProp,
} from "../comic-types";
import { KEEPER_NOTES } from "../cues/notes";
import { noteBack } from "../hum-so-far";

/** On its bed (heights-nest.ts BED), sitting up. */
const awake: ComicActor = {
  who: "snoozaku",
  pose: "idle",
  facing: "down",
  mood: "normal",
  on: "the bed",
  spot: { x: 50, bottom: 36.2, height: 34 },
};
/** You and the two who came along, on the deck before it. */
const party: ComicActor[] = [
  {
    who: "you",
    pose: "idle",
    facing: "right",
    mood: "happy",
    spot: { x: 33, bottom: HEIGHTS_GROUND.nestDeck, height: 22 },
  },
  {
    who: "astrabun",
    pose: "idle",
    facing: "right",
    mood: "happy",
    spot: { x: 40, bottom: HEIGHTS_GROUND.nestDeck, height: 22 },
  },
  {
    who: "mystowl",
    pose: "idle",
    facing: "left",
    mood: "happy",
    spot: { x: 60, bottom: HEIGHTS_GROUND.nestDeck, height: 22 },
  },
];
/** On the medallion (heights-nest.ts MEDALLION), stepped in. */
const mortar: PictureProp = {
  picture: "heights-mortar-dawn",
  front: true,
  spot: { x: 50, bottom: HEIGHTS_GROUND.nestMortar, height: 15 },
};
/** Its last nightmares, gone one by one in the light. */
const lastWisp = (
  x: number,
  bottom: number,
  height: number,
  at: number,
): PictureProp => ({
  picture: "heights-nightmare",
  spot: { x, bottom, height },
  motion: { kind: "fade", at },
});

/** Panel 11 · wide · eye level · 4.5 s. */
const firstLight: ComicPanel = {
  backdrop: "heights-nest-dawn",
  width: 1,
  ms: 4600,
  cues: [
    { at: 300, cue: "yawn" },
    { at: 2100, cue: "smack" },
  ],
  camera: {
    from: { x: 0, y: 1, zoom: 1.22 },
    to: { x: 0, y: 1, zoom: 1.22 },
    ms: 1,
  },
  actors: [{ ...awake, beats: [{ at: 100, pose: "victory" }] }, ...party],
  props: [
    lastWisp(41, 52, 20, 1000),
    lastWisp(58.5, 56, 23, 1400),
    lastWisp(54.5, 66, 17, 1900),
    lastWisp(44, 64, 15, 2300),
    mortar,
  ],
  sounds: [
    {
      text: "hwaaahm",
      x: 60,
      bottom: 70,
      tilt: 7,
      size: "soft",
      tinted: true,
      at: 400,
      until: 1900,
    },
  ],
  bubbles: [
    {
      who: "snoozaku",
      line: "story.ch4.morning.anyoneHungry",
      left: 61,
      right: 6,
      top: 8,
      at: 2400,
    },
  ],
};

/** The bad dreams it held, let out: how small they were all along. */
const LET_OUT: readonly [number, number, number][] = [
  [45, 46, 8.5],
  [43.5, 58, 7.5],
  [57, 60, 8.5],
  [61.5, 47, 9.5],
  [27.5, 37, 8.5],
];
/** Panel 11a · they go one by one, in the light. */
const gotOut: ComicPanel = {
  backdrop: "heights-nest-dawn",
  width: 1,
  ms: 5600,
  cues: LET_OUT.map((_, i) => ({
    at: 2600 + i * 420,
    cue: "pop" as const,
    volume: 0.3,
  })),
  camera: {
    from: { x: 0, y: 0, zoom: 1.34 },
    to: { x: 4, y: 0, zoom: 1.44 },
    ms: 5000,
  },
  actors: [{ ...awake, moods: [{ at: 1200, mood: "happy" }] }, ...party],
  props: [
    ...LET_OUT.map(([x, bottom, height], i): PictureProp => ({
      picture: "heights-nightmare-small",
      front: true,
      afloat: true,
      spot: { x, bottom, height },
      // The last two are still here when the page rests, for who reads slowly.
      ...(i < 3 ? { until: 2600 + i * 420, over: 700 } : {}),
    })),
    mortar,
  ],
  bubbles: [
    {
      who: "snoozaku",
      line: "story.ch4.morning.gotOut",
      left: 68,
      right: 1,
      top: 8,
      at: 700,
    },
  ],
};

/** The bed again, close, turned to who feeds it. */
const eating: ComicActor = {
  who: "snoozaku",
  pose: "idle",
  facing: "left",
  mood: "normal",
  on: "the bed",
  spot: { x: 53.4, bottom: HEIGHTS_GROUND.nestBed, height: 34 },
};
/**
 * Up on the bed's edge beside it, its mallet on the far side, so that its
 * free paw is the one it holds out.
 */
const giving: ComicActor = {
  who: "astrabun",
  pose: "idle",
  facing: "down",
  mirrored: true,
  on: "the bed",
  spot: { x: 44.2, bottom: HEIGHTS_GROUND.nestBed, height: 27 },
};
/** One mochi in the paw held out: behind it, so that the paw is round it. */
const offered: PictureProp = {
  picture: "heights-mochi-dawn",
  spot: { x: 47.4, bottom: 40.45, height: 3.6 },
};

/** Panel 12 · close · eye level · 6 s · the quiet panel: the offer. */
const tryThis: ComicPanel = {
  backdrop: "heights-nest-dawn",
  width: 1,
  ms: 4600,
  cues: [{ at: 0, cue: "breeze", volume: 0.5 }],
  camera: {
    from: { x: 7, y: 11, zoom: 1.65 },
    to: { x: 7, y: 11, zoom: 1.75 },
    ms: 4600,
  },
  actors: [
    {
      ...eating,
    },
    { ...giving, reach: { by: 1.3, at: -600, free: true } },
  ],
  props: [offered],
  bubbles: [
    {
      who: "astrabun",
      line: "story.ch4.morning.tryThis",
      left: 6,
      right: 44,
      top: 7,
      at: 1000,
    },
    {
      who: "astrabun",
      line: "story.ch4.morning.justNice",
      left: 6,
      right: 44,
      top: 20,
      at: 2000,
    },
  ],
};
/** … and the rest of it: it eats, and Astrabun stays. */
const justNice: ComicPanel = {
  backdrop: "heights-nest-dawn",
  width: 1,
  ms: 5000,
  cues: [
    { at: 0, cue: "breeze", volume: 0.5 },
    { at: 2000, cue: "chew" },
  ],
  camera: {
    // The moon-bed's tip and its stars under the words.
    from: { x: 6, y: 20, zoom: 1.42 },
    to: { x: 6, y: 22, zoom: 1.48 },
    ms: 5000,
  },
  actors: [
    {
      ...eating,
      moods: [{ at: 1900, mood: "happy" }],
      // It leans to the paw and takes it, then chews.
      beats: [
        { at: 200, pose: "basic" },
        { at: 2000, pose: "skill1" },
      ],
    },
    {
      ...giving,
      moods: [{ at: 2300, mood: "happy" }],
      reach: { by: 1.3, at: -600, until: 2200, free: true },
    },
  ],
  props: [
    {
      ...offered,
      motion: {
        kind: "eaten",
        at: 820,
        via: { x: 0.55, y: -1 },
        to: { x: 1.15, y: -2.7 },
      },
    },
  ],
  caption: "story.ch4.morning.firstInWeeks",
  captionAt: 2200,
};

/** Snoozaku with a bad taste in its mouth, the three beside it watching. */
const troubled: Pick<ComicPanel, "backdrop" | "width" | "actors"> = {
  backdrop: "heights-nest-dawn",
  width: 1,
  actors: [
    { ...eating, mood: "hurt" },
    {
      ...giving,
      mirrored: false,
      pose: "sit",
      facing: "right",
      mood: "normal",
      // Clear of the trunk's tip.
      spot: { ...giving.spot, x: 42.4 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      mood: "normal",
      spot: { x: 34, bottom: HEIGHTS_GROUND.nestDeck, height: 25 },
    },
    {
      who: "mystowl",
      pose: "idle",
      facing: "left",
      mood: "focus",
      spot: { x: 62.8, bottom: HEIGHTS_GROUND.nestDeck, height: 25 },
    },
  ],
};
const [remembering, ...watching] = troubled.actors;

/** Panel 13 · medium · eye level · 4.5 s · the clue. */
const cantShake: ComicPanel = {
  ...troubled,
  ms: 3600,
  cues: [{ at: 0, cue: "chew", volume: 0.8 }],
  camera: {
    from: { x: -1, y: 7, zoom: 1.24 },
    to: { x: -1, y: 7, zoom: 1.28 },
    ms: 3000,
  },
  // It chews, and stops.
  actors: [
    {
      ...remembering,
      mood: "happy",
      moods: [{ at: 700, mood: "hurt" }],
      beats: [{ at: 0, pose: "skill1" }],
    },
    ...watching,
  ],
  bubbles: [
    {
      who: "snoozaku",
      line: "story.ch4.morning.nobodys",
      left: 70,
      right: 1,
      top: 5,
      at: 900,
    },
    {
      who: "snoozaku",
      line: "story.ch4.morning.loudWrong",
      left: 60,
      right: 16,
      top: 28,
      at: 2200,
    },
  ],
};
/** … closer: it hid. A shiver. */
const itHid: ComicPanel = {
  ...troubled,
  ms: 2600,
  camera: {
    from: { x: -5, y: 4, zoom: 1.5 },
    to: { x: -6, y: 4, zoom: 1.55 },
    ms: 2600,
  },
  actors: [
    { ...remembering, beats: [{ at: 1500, pose: "blink" }] },
    ...watching,
  ],
  bubbles: [
    {
      who: "snoozaku",
      line: "story.ch4.morning.itHid",
      left: 32,
      right: 12,
      top: 6,
      at: 400,
    },
  ],
};

/** Still on the airship, by its bow, behind the ship's near side. */
const aboard = {
  layer: "mid",
  noShadow: "behind a thing",
  on: "the airship",
  spot: { x: 34.6, bottom: HEIGHTS_GROUND.shipDeck, height: 24 },
} as const satisfies Partial<ComicActor>;
/** The ship's near side again, over whoever is aboard (scripts/comic-blender/heights_balcony). */
const nearSide: PictureProp = {
  picture: "heights-hull",
  layer: "mid",
  front: true,
  spot: SHIP_SIDE_SPOT,
};
/** On the balcony, its foot in the painting (scripts/comic-blender/heights_balcony). */
const landed = {
  wombolder: { x: 38, bottom: HEIGHTS_GROUND.balcony, height: 25 },
};

/** Asleep at the wheel (scripts/comic-blender/heights_balcony), steering perfectly. */
const skye: ComicActor = {
  who: "skye",
  pose: "idle",
  asleep: true,
  facing: "right",
  layer: "mid",
  tilt: 11,
  noShadow: "behind a thing",
  on: "the airship",
  spot: { x: 28.4, bottom: HEIGHTS_GROUND.shipDeck, height: 17 },
};

/** Panel 14 · establishing · eye level · 7.5 s · the airship bumps in. */
const smelledMochi: ComicPanel = {
  backdrop: "heights-balcony",
  width: 1,
  ms: 3600,
  cues: [
    { at: 300, cue: "bump" },
    { at: 800, cue: "sniff" },
  ],
  camera: {
    from: { x: 10, y: -12, zoom: 1.25 },
    to: { x: 10, y: -12, zoom: 1.25 },
    ms: 1,
  },
  shake: { at: 300, strength: "light" },
  props: [nearSide],
  actors: [
    skye,
    {
      // Still aboard, by the bow: it steps off last, on purpose.
      who: "tidefin",
      pose: "idle",
      facing: "right",
      ...aboard,
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "right",
      mood: "focus",
      spot: landed.wombolder,
      walkIn: { from: -6, ms: 1050 },
      beats: [{ at: 1080, pose: "land" }],
    },
  ],
  sounds: [
    {
      text: "bonk",
      x: 49.5,
      bottom: 43,
      tilt: -8,
      size: "soft",
      at: 300,
      until: 1900,
    },
  ],
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch4.morning.smelledMochi",
      left: 34,
      right: 2,
      top: 5,
      at: 1200,
    },
  ],
};
/** … who came along; and who minds the wobbly bit. */
const inShifts: ComicPanel = {
  backdrop: "heights-balcony",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 8, y: -10, zoom: 1.2 },
    to: { x: 15, y: -14, zoom: 1.3 },
    ms: 2600,
  },
  props: [nearSide],
  actors: [
    skye,
    {
      who: "tidefin",
      pose: "idle",
      facing: "right",
      mood: "happy",
      ...aboard,
    },
    {
      who: "wombolder",
      pose: "idle",
      // It hears Tidefin out, then has a word for its hosts.
      facing: "left",
      turns: [{ at: 2100, facing: "right" }],
      mood: "focus",
      moods: [{ at: 2200, mood: "happy" }],
      spot: landed.wombolder,
    },
  ],
  bubbles: [
    {
      who: "tidefin",
      line: "story.ch4.morning.gotHungry",
      left: 2,
      right: 66,
      top: 26,
      at: 400,
    },
    {
      who: "wombolder",
      line: "story.ch4.morning.inShifts",
      left: 28,
      right: 12,
      top: 3,
      at: 2300,
    },
  ],
};
/** … and the note: everyone wakes. */
const theNote: ComicPanel = {
  backdrop: "heights-balcony",
  width: 1,
  ms: 5400,
  cues: [
    { at: 300, cue: "handBell" },
    { at: 1100, cue: "keeperNote", semitones: KEEPER_NOTES.fa },
  ],
  camera: {
    // Straight in, so the note stays beside Snoozaku's cap; and past the
    // balloon, so the narrator's words are on the sky.
    from: { x: -16, y: -12, zoom: 1.32 },
    to: { x: -18, y: -8, zoom: 1.42 },
    at: 1100,
    ms: 3000,
  },
  props: [nearSide],
  actors: [
    skye,
    {
      // Among its flock, up on their feet.
      who: "lavender",
      pose: "idle",
      layer: "mid",
      on: "the field, far off",
      onDeep: true,
      spot: { x: 58.8, bottom: 32.6, height: 7 },
    },
    {
      // On the port's street, its bell in its paw.
      who: "dew",
      pose: "idle",
      layer: "mid",
      on: "the port, far off",
      onDeep: true,
      spot: { x: 48.4, bottom: 33, height: 7 },
    },
    {
      who: "tidefin",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { x: 36, bottom: HEIGHTS_GROUND.balcony, height: 24 },
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { ...landed.wombolder, x: 43.5 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { x: 51, bottom: HEIGHTS_GROUND.balcony, height: 25 },
    },
    {
      who: "astrabun",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { x: 58.5, bottom: HEIGHTS_GROUND.balcony, height: 26 },
    },
    {
      // It lifts its nightcap to the light.
      who: "snoozaku",
      pose: "idle",
      facing: "down",
      mood: "happy",
      spot: { x: 71, bottom: HEIGHTS_GROUND.balcony, height: 42 },
      beats: [{ at: 1100, pose: "skill2" }],
    },
    {
      who: "mystowl",
      pose: "idle",
      facing: "left",
      mood: "happy",
      spot: { x: 84.5, bottom: HEIGHTS_GROUND.balcony, height: 25 },
    },
  ],
  sounds: [
    {
      text: "ding",
      layer: "mid",
      x: 44,
      bottom: 41,
      tilt: -6,
      size: "soft",
      at: 300,
      until: 1700,
    },
    {
      // (Clear of its nightcap's bobble.)
      text: { line: "story.ch4.morning.note" },
      x: 72.5,
      bottom: 61,
      tilt: 5,
      size: "loud",
      at: 1100,
    },
  ],
  caption: "story.ch4.morning.restingEyes",
  captionAt: 3000,
};

/**
 * Panel 14a · chapter 3's cut word, finished: Teahouse Row (its
 * chapter-3-yawn.ts), and everyone else gone in to bed.
 */
const finishedBoo: ComicPanel = {
  backdrop: "gardens-row-dusk",
  width: 1,
  ms: 4600,
  camera: {
    from: { x: -8, y: -4, zoom: 1.3 },
    to: { x: -12, y: -6, zoom: 1.42 },
    ms: 4000,
  },
  actors: [
    {
      who: "duskveil",
      pose: "idle",
      facing: "right",
      mood: "normal",
      turns: [{ at: 2200, facing: "left" }],
      beats: [{ at: 500, pose: "basic" }],
      spot: { x: 62, bottom: 14, height: 36 },
    },
  ],
  caption: "story.ch4.morning.finishedBoo",
  captionAt: 1000,
};

export const CHAPTER_4_MORNING: Comic = {
  id: "ch4.morning",
  place: { after: "c4-t8" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.morning.title",
  pages: [
    { id: "first-light", panels: [firstLight] },
    { id: "got-out", panels: [gotOut] },
    { id: "try-this", panels: [tryThis] },
    { id: "just-nice", panels: [justNice] },
    { id: "cant-shake", panels: [cantShake] },
    { id: "it-hid", panels: [itHid] },
    { id: "smelled-mochi", panels: [smelledMochi] },
    { id: "in-shifts", panels: [inShifts] },
    { id: "the-note", panels: [theNote] },
    noteBack({ tuned: 4, line: "story.ch4.noteBack" }),
    { id: "finished-boo", panels: [finishedBoo] },
  ],
};
