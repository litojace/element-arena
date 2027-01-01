/**
 * The end of chapter 5 (page plan: docs/story/read-through/
 * chapter-5-english.md, `ch5.night`): Prismell sends you on, to the one
 * small light that hasn't come down in weeks; the goodbyes; then home, by
 * the fountain, in the first real night. Somebody was there already, with
 * your face.
 */
import { fountainByNight } from "../backdrops/plaza-night";
import type { Comic, ComicActor, ComicPanel } from "../comic-types";
import { nextCard } from "../next-card";
import { FRAME } from "../scenery/vale-frame";
import { PROMENADE_BOXES } from "../scenery/promenade-places";

/** Prismell late that night, its light turned well down. */
const PRISMELL: ComicActor = {
  who: "prismell",
  pose: "idle",
  facing: "left",
  light: 0.3,
  spot: { x: 66, bottom: 14, height: 46 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  spot: { x: 27, bottom: 14, height: 38 },
};

const didntSee: ComicPanel = {
  backdrop: "atrium-night",
  width: 1,
  ms: 7600,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 0, y: -3, zoom: 1.08 },
    ms: 7000,
  },
  cues: [{ at: 0, cue: "breeze", volume: 0.4 }],
  actors: [{ ...YOU, tag: true }, PRISMELL],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.night.inMyEyes",
      left: 36,
      right: 4,
      top: 4,
      at: 900,
    },
    {
      who: "prismell",
      line: "story.ch5.night.askTheOne",
      left: 36,
      right: 4,
      top: 18,
      at: 4300,
    },
  ],
};

/** The one small light over the peaks, as it lies in the terrace's sky. */
const HIGH = PROMENADE_BOXES.highLight;
const highLight = (motion?: { kind: "falter"; at: number; low: number }) =>
  ({
    picture: "promenade-night-light",
    layer: "mid",
    spot: {
      x: (100 * (HIGH.x + HIGH.w / 2)) / FRAME.w,
      bottom: (100 * (FRAME.h - HIGH.y - HIGH.h)) / FRAME.h,
      height: (100 * HIGH.h) / FRAME.h,
    },
    motion,
  }) as const;

/** From the terrace, up. It dips, once: somebody up there is nodding off. */
const upThere: ComicPanel = {
  backdrop: "promenade-night",
  width: 1,
  ms: 7000,
  camera: {
    from: { x: 0, y: -13, zoom: 1.28 },
    to: { x: -8, y: 12, zoom: 1.26 },
    at: 500,
    ms: 2900,
  },
  cues: [{ at: 4100, cue: "glassChime", volume: 0.25, semitones: 7 }],
  props: [highLight({ kind: "falter", at: 4100, low: 0.25 })],
  actors: [
    {
      ...PRISMELL,
      facing: "up",
      spot: { x: 34, bottom: 8, height: 40 },
    },
    { ...YOU, facing: "up", spot: { x: 53, bottom: 8, height: 33 } },
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.night.hasntComeDown",
      left: 8,
      right: 50,
      top: 14,
      at: 3300,
    },
  ],
};

/** You have been up since midnight. It shows. */
const goToBed: ComicPanel = {
  backdrop: "atrium-night",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 0, y: -5, zoom: 1.14 },
    to: { x: 0, y: -8, zoom: 1.22 },
    ms: 5000,
  },
  actors: [
    { ...YOU, asleep: { at: 700 } },
    { ...PRISMELL, moods: [{ at: 2600, mood: "happy" }] },
  ],
  bubbles: [
    {
      who: "prismell",
      line: "story.ch5.night.sleepFirst",
      left: 34,
      right: 5,
      top: 6,
      at: 1500,
    },
  ],
};

const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  facing: "left",
  spot: { x: 75, bottom: 14, height: 40 },
};

/** Under the west arch's lamps. */
const seeYou: ComicPanel = {
  backdrop: "promenade-late",
  width: 1,
  ms: 7800,
  camera: {
    from: { x: 0, y: -3, zoom: 1.08 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 6800,
  },
  actors: [
    {
      who: "sunbara",
      pose: "sit",
      mood: "happy",
      facing: "right",
      spot: { x: 22, bottom: 14, height: 32 },
    },
    { ...YOU, tag: true, spot: { x: 47, bottom: 14, height: 37 } },
    HALCYRA,
  ],
  bubbles: [
    {
      who: "sunbara",
      line: "story.ch5.night.stillNoRefunds",
      left: 4,
      right: 58,
      top: 5,
      at: 800,
    },
    {
      who: "halcyra",
      line: "story.ch5.night.illStay",
      left: 50,
      right: 3,
      top: 13,
      at: 3500,
    },
  ],
};

/** You are off already. It has one more thing to say. */
const callMe: ComicPanel = {
  backdrop: "promenade-late",
  width: 1,
  ms: 6400,
  camera: {
    from: { x: -4, y: -6, zoom: 1.2 },
    to: { x: -6, y: -8, zoom: 1.28 },
    ms: 5600,
  },
  actors: [
    {
      ...YOU,
      facing: "left",
      begins: { x: 9 },
      legs: [{ at: 300, ms: 1500, to: { x: 0 }, gait: "walk" }],
      turns: [{ at: 2300, facing: "right" }],
      spot: { x: 29, bottom: 14, height: 37 },
    },
    {
      ...HALCYRA,
      mood: "happy",
      beats: [{ at: 4600, pose: "wave" }],
      spot: { x: 68, bottom: 14, height: 45 },
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.night.callMe",
      left: 30,
      right: 4,
      top: 5,
      at: 1900,
    },
  ],
};

/** Its eyes are clear again, and it has seen the small light too. */
const allByItself: ComicPanel = {
  backdrop: "promenade-night-soft",
  width: 1,
  ms: 8000,
  camera: {
    from: { x: -2, y: 1, zoom: 1.06 },
    to: { x: -6, y: 4, zoom: 1.16 },
    ms: 7400,
  },
  props: [highLight()],
  actors: [
    {
      who: "lumoth",
      pose: "idle",
      facing: "right",
      headLean: -21,
      moods: [{ at: 4400, mood: "happy" }],
      noShadow: "cut off",
      // (Close: cut off well above its feet.)
      spot: { x: 35, bottom: -9, height: 68 },
    },
  ],
  bubbles: [
    {
      who: "lumoth",
      line: "story.ch5.night.allByItself",
      left: 48,
      right: 3,
      top: 34,
      at: 1000,
    },
    {
      who: "lumoth",
      line: "story.ch5.night.sitWithIt",
      left: 48,
      right: 3,
      top: 50,
      at: 4400,
    },
  ],
};

/** Four Keepers' jets run in their colors again; Prismell's is the fifth. */
const TUNED = ["amber", "teal", "violet", "lilac", "plain"] as const;

const home: ComicPanel = {
  backdrop: "plaza-night",
  width: 1,
  ms: 5200,
  cues: [
    { at: 0, cue: "fountain", volume: 0.6 },
    { at: 200, cue: "breeze", volume: 0.4 },
  ],
  camera: {
    from: { x: 1, y: -6, zoom: 1.2 },
    // (The moon comes to rest clear of the caption.)
    to: { x: 5, y: -0.8, zoom: 1.1 },
    ms: 3800,
  },
  actors: [
    {
      // At the rim, its back half to us.
      who: "you",
      echo: true,
      pose: "idle",
      facing: "up",
      spot: { x: 27.5, bottom: 14, height: 34 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "left",
      tag: true,
      walkIn: { from: 34, ms: 3100 },
      spot: { x: 75.5, bottom: 14, height: 36 },
    },
  ],
  props: fountainByNight({ jets: TUNED }),
  caption: "story.ch5.night.actualNight",
  captionAt: 700,
};

/** Home, across the fountain from the two who watch it. */
const YOU_HOME: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  tag: true,
  spot: { x: 86, bottom: 14, height: 37 },
};

/** At the rim, its back to us; then it looks round. */
const ECHO: ComicActor = {
  who: "you",
  echo: true,
  pose: "idle",
  facing: "up",
  spot: { x: 50, bottom: 7, height: 43 },
};
/** When it goes, and every jet with it. */
const PLIP = 3000;
const yourFace: ComicPanel = {
  backdrop: "plaza-night",
  width: 1,
  ms: 9400,
  cues: [
    { at: 0, cue: "fountain", volume: 0.5, cutAfter: PLIP },
    { at: PLIP, cue: "blip" },
  ],
  camera: {
    from: { x: 0, y: -12, zoom: 1.34 },
    to: { x: 0, y: -2, zoom: 1.06 },
    at: 2700,
    ms: 1700,
  },
  props: fountainByNight({ jets: TUNED, dipAt: PLIP }),
  actors: [
    YOU_HOME,
    // (The two who talk are on the left: the moon is on the right.)
    {
      who: "tidefin",
      pose: "idle",
      facing: "right",
      walkIn: { from: -40, ms: 4500 },
      spot: { x: 11, bottom: 14, height: 37 },
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "right",
      walkIn: { from: -40, ms: 4500 },
      spot: { x: 28, bottom: 14, height: 34 },
    },
    {
      // Nearest to us, before the fountain.
      ...ECHO,
      turns: [{ at: 1200, facing: "down" }],
      leaves: { at: PLIP, ms: 500, inStills: true },
    },
  ],
  bubbles: [
    {
      who: "tidefin",
      line: "story.ch5.night.walkedIn",
      left: 2,
      right: 70,
      top: 4,
      at: 4600,
    },
    {
      who: "wombolder",
      line: "story.ch5.night.yourFace",
      left: 27,
      right: 52,
      top: 20,
      at: 7200,
    },
  ],
};

/** How much of their height the jets come back to, after it. */
const LOW = 0.42;

const TIDEFIN: ComicActor = {
  who: "tidefin",
  pose: "idle",
  facing: "right",
  spot: { x: 34, bottom: 8, height: 42 },
};
const WOMBOLDER: ComicActor = {
  who: "wombolder",
  pose: "idle",
  facing: "left",
  spot: { x: 66, bottom: 8, height: 39 },
};

/** Under a lamp, the two of them, very still. */
const listening: ComicPanel = {
  backdrop: "plaza-night",
  width: 1,
  ms: 9600,
  camera: {
    // (The two on the left, the whole moon on the right of all they say.)
    from: { x: 3, y: -3, zoom: 1.08 },
    to: { x: 6, y: -4, zoom: 1.13 },
    ms: 9000,
  },
  cues: [{ at: 0, cue: "breeze", volume: 0.4 }],
  props: fountainByNight({ jets: TUNED, high: LOW }),
  actors: [
    { ...TIDEFIN, spot: { x: 10, bottom: 8, height: 45 } },
    { ...WOMBOLDER, spot: { x: 44, bottom: 8, height: 42 } },
    { ...YOU_HOME, tag: false, spot: { x: 80, bottom: 8, height: 44 } },
  ],
  bubbles: [
    {
      who: "tidefin",
      line: "story.ch5.night.leavesOne",
      left: 2,
      right: 64,
      top: 4,
      at: 800,
    },
    {
      who: "wombolder",
      line: "story.ch5.night.wasListening",
      left: 38,
      right: 32,
      top: 8,
      at: 3500,
    },
    {
      who: "tidefin",
      line: "story.ch5.night.toWhat",
      // Under the line it asks about, so it is read after it.
      left: 27,
      right: 57,
      top: 50,
      at: 6700,
    },
  ],
};

/** Its jets never quite came back up; the moon is alone over it. */
const lookedSad: ComicPanel = {
  backdrop: "plaza-night",
  width: 1,
  ms: 7800,
  camera: {
    from: { x: 4, y: -4, zoom: 1.16 },
    to: { x: 4, y: 0, zoom: 1.08 },
    ms: 7000,
  },
  cues: [{ at: 0, cue: "fountain", volume: 0.25 }],
  props: fountainByNight({ jets: TUNED, high: LOW }),
  actors: [
    {
      ...WOMBOLDER,
      facing: "right",
      mood: "hurt",
      spot: { x: 8, bottom: 14, height: 34 },
    },
    {
      ...TIDEFIN,
      spot: { x: 25, bottom: 14, height: 37 },
    },
    { ...YOU_HOME, spot: { x: 82, bottom: 14, height: 37 } },
  ],
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch5.night.lookedSad",
      left: 2,
      right: 68,
      top: 4,
      at: 800,
    },
    {
      who: "tidefin",
      line: "story.ch5.night.gettingWorse",
      left: 30,
      right: 47,
      top: 18,
      at: 4400,
    },
  ],
};

export const CHAPTER_5_NIGHT: Comic = {
  id: "ch5.night",
  place: { after: "c5-t8" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.night.title",
  pages: [
    { id: "didnt-see", panels: [didntSee] },
    { id: "up-there", panels: [upThere] },
    { id: "go-to-bed", panels: [goToBed] },
    { id: "see-you", panels: [seeYou] },
    { id: "call-me", panels: [callMe] },
    { id: "all-by-itself", panels: [allByItself] },
    { id: "home", panels: [home] },
    { id: "your-face", panels: [yourFace] },
    { id: "listening", panels: [listening] },
    { id: "looked-sad", panels: [lookedSad] },
    nextCard({
      chapter: 6,
      element: "fire",
      picture: "lumiwick-shape",
      height: 72,
      cue: "flame",
      volume: 0.4,
    }),
  ],
};
