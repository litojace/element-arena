/**
 * Chapter 5, before its second side stop (S2): the page plan's
 * `ch5.doorstep` (docs/story/read-through/chapter-5-english.md). Trinket has
 * found Halcyra's polishing lens, and wants a show for it.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

const TRINKET: ComicActor = {
  who: "trinket",
  pose: "idle",
  facing: "left",
  glasses: { pair: "lilac" },
  spot: { x: 71, bottom: 13.5, height: 29 },
};
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "idle",
  facing: "right",
  spot: { x: 26, bottom: 13.5, height: 42 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 10, bottom: 13.5, height: 42 },
};
/** An off-key Echo in its costume already: a skin of the Shop's. */
const dressed = (
  who: "shadopus" | "glacelle" | "auralynx",
  wears: string,
  x: number,
  at: number,
): ComicActor => ({
  who,
  wears: `${who}-${wears}`,
  // In front of Trinket's window and its marble.
  echo: "dense",
  pose: "idle",
  facing: "down",
  beats: [{ at, pose: "jump" }],
  spot: { x, bottom: 13.5, height: 38 },
});

const myLens: ComicPanel = {
  backdrop: "promenade-door-trinket",
  width: 1,
  ms: 5600,
  camera: {
    from: { x: 0, y: 0, zoom: 1 },
    to: { x: 0, y: 0.5, zoom: 1.03 },
    ms: 5400,
  },
  actors: [TRINKET, HALCYRA, YOU],
  props: [
    { picture: "lens-cushion", spot: { x: 42.5, bottom: 13, height: 12 } },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.doorstep.thatsMine",
      left: 4,
      right: 52,
      top: 3,
      at: 400,
    },
    {
      who: "trinket",
      line: "story.ch5.doorstep.findersKeepers",
      left: 54,
      right: 3,
      top: 12,
      at: 2100,
    },
  ],
};

/** Its window, and everything it has been saving for a night like this. */
const aShow: ComicPanel = {
  backdrop: "promenade-door-trinket",
  width: 1,
  ms: 6600,
  camera: {
    from: { x: -20, y: -8, zoom: 1.4 },
    to: { x: -20, y: -4, zoom: 1.4 },
    ms: 6000,
  },
  actors: [
    {
      ...TRINKET,
      moods: [{ at: 2900, mood: "happy" }],
      facing: "left",
      turns: [{ at: 2900, facing: "down" }],
      beats: [
        { at: 3000, pose: "jump" },
        { at: 3900, pose: "jump" },
      ],
      spot: { x: 66, bottom: 13.5, height: 29 },
    },
  ],
  cues: [
    { at: 2900, cue: "chime" },
    { at: 3000, cue: "hop", volume: 0.7 },
  ],
  bubbles: [
    {
      who: "trinket",
      line: "story.ch5.doorstep.unless",
      left: 8,
      right: 8,
      top: 2,
      at: 500,
    },
    {
      who: "trinket",
      line: "story.ch5.doorstep.parade",
      left: 10,
      right: 10,
      top: 19,
      at: 3000,
    },
  ],
};

/** Three of them have dressed up already. */
const howMany: ComicPanel = {
  backdrop: "promenade-door-trinket",
  width: 1,
  ms: 5200,
  camera: {
    from: { x: -13, y: -9, zoom: 1.28 },
    to: { x: 0, y: 0, zoom: 1.02 },
    at: 900,
    ms: 1500,
  },
  actors: [
    dressed("shadopus", "sky-pirates", 62, 500),
    dressed("glacelle", "rainy-day", 76, 800),
    dressed("auralynx", "stars-stripes", 90, 1100),
    {
      ...TRINKET,
      beats: [{ at: 3500, pose: "jump" }],
      on: "the step",
      spot: { x: 43, bottom: 15.5, height: 29 },
    },
    { ...HALCYRA, spot: { ...HALCYRA.spot, x: 24 } },
    { ...YOU, spot: { ...YOU.spot, x: 9 } },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.doorstep.howMany",
      left: 8,
      right: 50,
      top: 5,
      at: 2100,
    },
    {
      who: "trinket",
      line: "story.ch5.doorstep.allOfThem",
      left: 38,
      right: 30,
      top: 24,
      at: 3500,
    },
  ],
};

export const CHAPTER_5_DOORSTEP: Comic = {
  id: "ch5.doorstep",
  place: { before: "c5-s2" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.doorstep.title",
  pages: [
    { id: "my-lens", panels: [myLens] },
    { id: "a-show", panels: [aShow] },
    { id: "how-many", panels: [howMany] },
  ],
};
