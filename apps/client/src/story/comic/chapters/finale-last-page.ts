/**
 * The finale's last page (docs/story/finale.md on claude/story-design, panel
 * 22, with F12 of docs/story/read-through/finale.md on
 * claude/story-read-through): somebody new comes in by the Plaza's gate, and
 * is greeted the way you were. Then the title.
 */
import type { CharacterId } from "../../../../../../packages/shared/src/index";
import { fountain } from "../backdrops/plaza-fountain";
import type { ComicActor, ComicPage, ComicPanel } from "../comic-types";
import { BOW_MS } from "../cast/fawnfare-moves";
import { TUNED } from "./finale-name";

/** It trots the whole way, stops, wobbles, aims; and lands. */
const TROT = { at: 1000, ms: 2000 };
const BONK = 3600;
const SUNG = 4200;

/** The eighteen, by the fountain: they have noticed, and nobody moves. */
const BY_THE_FOUNTAIN: readonly CharacterId[] = [
  "duskveil",
  "auralynx",
  "tidefin",
  "pyranda",
  "sunbara",
  "coilemur",
  "halcyra",
  "wombolder",
  "terradon",
  "mossloth",
  "cindrake",
  "voltkit",
  "astrabun",
  "lumoth",
  "glacelle",
  "shadopus",
  "pangrove",
  "mystowl",
];
/** They stand in three knots, each this much further on than a row without
 *  gaps: where the camera rests, every shape's edge falls between two knots
 *  and cuts nobody's face (a narrow panel's after the first, a wide one's
 *  after the second). */
const KNOTS = [
  { from: 0, on: 0 },
  { from: 8, on: 5 },
  { from: 10, on: 9 },
];
/** Two rows past the fountain, the near one in the far one's gaps. */
const watching = (who: CharacterId, i: number): ComicActor => {
  const row = i % 2;
  const knot = KNOTS.filter(({ from }) => i >= from).at(-1)!;
  return {
    who,
    pose: "idle",
    facing: "left",
    layer: "mid",
    spot: {
      x: 63.5 + i * 1.5 + knot.on,
      bottom: row ? 17 : 25.5,
      height: row ? 21 : 15.5,
    },
  };
};

/** The far row first: the near one stands before it. */
const CROWD = BY_THE_FOUNTAIN.map(watching).sort(
  (a, b) => b.spot.bottom - a.spot.bottom,
);

/** How tall you stand on the ground the two of them meet on, and they beside
 *  you: somebody small, and the little one, as on the pages before. */
const YOU = 31;
const NEWCOMER = YOU * 0.62;
const FAWNFARE = YOU * 0.7;

/** And you, before them all. */
const YOU_BEFORE_THEM: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  mood: "happy",
  spot: { x: 65, bottom: 8, height: YOU },
};

const GATE_SHOT = {
  backdrop: "plaza-gate",
  width: 1,
  props: fountain({
    jets: ["amber", "teal", "violet", "lilac", "yellow", "orange", "spark"],
    top: { colour: "green", height: 115 },
  }),
} satisfies Partial<ComicPanel>;

/** Where the two meet, percent of the panel. */
const MEET = 38;

const itsManners: ComicPanel = {
  // Panel 22 · wide · eye level · the last picture.
  ...GATE_SHOT,
  props: [
    ...GATE_SHOT.props,
    { picture: "suitcase", spot: { x: 19.5, bottom: 7.4, height: 7.4 } },
  ],
  ms: 7000,
  // The whole square, and then the two who are small in it.
  camera: {
    from: { x: 0, y: 0, zoom: 1 },
    to: { x: -1.8, y: -3, zoom: 1.17 },
    at: 900,
    ms: 2500,
  },
  cues: [
    { at: BONK, cue: "softBump" },
    { at: SUNG, cue: "eighthNote", volume: 0.6 },
    { at: SUNG + 500, cue: "keeperNote", semitones: 7, volume: 0.4 },
  ],
  touch: {
    at: BONK,
    from: "fawnfare",
    on: "newcomer",
    deep: 0.7,
    reach: [0.6, 0.8],
  },
  actors: [
    ...CROWD,
    YOU_BEFORE_THEM,
    {
      who: "newcomer",
      pose: "idle",
      facing: "right",
      mood: "normal",
      // Brow to brow, both mouths free.
      nod: 50,
      spot: { x: MEET, bottom: 8, height: NEWCOMER },
    },
    {
      who: "fawnfare",
      pose: "idle",
      // It bows once it is there; a bow held from the start sings at once.
      holds: [{ at: BONK - BOW_MS, pose: "basic" }],
      at: 0,
      stays: true,
      mood: "normal",
      moods: [{ at: SUNG, mood: "happy" }],
      facing: "left",
      ...TUNED,
      begins: { x: 40 },
      legs: [
        { ...TROT, to: { x: 5 }, gait: "walk" },
        { at: BONK - 220, ms: 220, to: { x: 0 } },
      ],
      spot: { x: MEET, bottom: 8, height: FAWNFARE },
    },
  ],
  sounds: [
    {
      text: "bonk.",
      x: MEET - 5,
      bottom: 38,
      tilt: -4,
      size: "soft",
      at: BONK,
      until: SUNG - 300,
    },
    {
      text: { line: "story.finale.sung" },
      note: 7,
      x: MEET - 1,
      bottom: 45,
      tilt: -4,
      size: "loud",
      at: SUNG,
    },
    {
      // Its own note, whichever it is: its first.
      text: { line: "story.note.sol" },
      note: 4,
      x: MEET - 13,
      bottom: 37,
      tilt: 5,
      size: "soft",
      at: SUNG + 500,
    },
  ],
  // The last page was a bright road: this is another day's evening.
  caption: "story.finale.somebodyNew",
  captionAt: 300,
  captionThen: [{ line: "story.finale.itsManners", at: 5000 }],
};

/** The ring of stars, over its brow. */
const STARS = {
  motion: { kind: "bob", at: 0 },
  spot: { x: 38.3, bottom: 20.2, height: 5.8 },
} as const;

/** F12 · close: dizzy, its suitcase burst open. */
const hm: ComicPanel = {
  ...GATE_SHOT,
  ms: 4600,
  cues: [{ at: 1500, cue: "fawnTipsItsHead", volume: 0.5 }],
  camera: {
    from: { x: 20, y: -49, zoom: 2.1 },
    to: { x: 22, y: -55, zoom: 2.25 },
    ms: 4600,
  },
  props: [
    ...GATE_SHOT.props,
    {
      picture: "suitcase-open",
      spot: { x: 24.6, bottom: 9.2, height: 8.8 },
    },
    // Round its head, the far ones behind it: a pet's eyes can't go dizzy.
    { ...STARS, picture: "dizzy-stars-far" },
    { ...STARS, picture: "dizzy-stars", front: true },
  ],
  actors: [
    // (The hunt is past the picture's edge.)
    {
      who: "newcomer",
      pose: "sit",
      facing: "right",
      mood: "normal",
      // (Sat down, its shell on the ground: as big as it stood.)
      spot: { x: 34, bottom: 8, height: NEWCOMER * 0.84 },
    },
    {
      who: "fawnfare",
      pose: "idle",
      facing: "left",
      mood: "happy",
      ...TUNED,
      // (A step back: on a tall panel too, its nose is clear of the face.)
      spot: { x: 45.8, bottom: 8, height: FAWNFARE },
    },
  ],
  sounds: [
    {
      text: { line: "story.finale.hm" },
      x: 52,
      bottom: 66,
      tilt: 4,
      size: "soft",
      at: 1500,
    },
  ],
};

/** … and the page fades to cream, and on it, what this was. */
const theTitle: ComicPanel = {
  ...hm,
  // The stars stand in front of everything: they go before the cream is whole.
  props: hm.props!.map((p) =>
    "picture" in p && p.picture.startsWith("dizzy-stars")
      ? { ...p, until: 200, over: 700 }
      : p,
  ),
  backdrop: "plaza-gate-to-cream",
  ms: 4200,
  cues: [{ at: 1500, cue: "eighthNote", volume: 0.35 }],
  camera: { from: hm.camera!.to, to: hm.camera!.to, ms: 1 },
  sounds: undefined,
  heading: { line: "story.finale.title", at: 1500 },
};

export const LAST_PAGE: readonly ComicPage[] = [
  { id: "its-manners", panels: [itsManners] },
  { id: "hm", panels: [hm] },
  { id: "the-title", panels: [theTitle] },
];
