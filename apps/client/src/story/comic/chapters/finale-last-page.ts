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
const TROT = { at: 1400, ms: 1600 };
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
/** Two rows past the fountain, the near one in the far one's gaps. */
const watching = (who: CharacterId, i: number): ComicActor => {
  const row = i % 2;
  return {
    who,
    pose: "idle",
    facing: "left",
    layer: "mid",
    spot: {
      x: 63.5 + i * 1.5,
      bottom: row ? 17 : 25.5,
      height: row ? 21 : 15.5,
    },
  };
};

/** The far row first: the near one stands before it. */
const CROWD = BY_THE_FOUNTAIN.map(watching).sort(
  (a, b) => b.spot.bottom - a.spot.bottom,
);

/** And you, before them all, on the ground the two of them meet on. */
const YOU_BEFORE_THEM: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  mood: "happy",
  spot: { x: 65, bottom: 8, height: 31 },
};

const GATE_SHOT = {
  backdrop: "plaza-gate",
  width: 1,
  props: fountain({
    jets: ["amber", "teal", "violet", "lilac", "yellow", "orange", "spark"],
    top: { colour: "green", height: 190 },
  }),
} satisfies Partial<ComicPanel>;

/** Where the two meet, percent of the panel. */
const MEET = 38;

const itsManners: ComicPanel = {
  // Panel 22 · wide · eye level · the last picture.
  ...GATE_SHOT,
  props: [
    ...GATE_SHOT.props,
    { picture: "suitcase", spot: { x: 11, bottom: 7, height: 12 } },
  ],
  ms: 7000,
  cues: [
    { at: BONK, cue: "softBump" },
    { at: SUNG, cue: "eighthNote", volume: 0.6 },
    { at: SUNG + 500, cue: "keeperNote", semitones: 7, volume: 0.4 },
  ],
  touch: {
    at: BONK,
    from: "fawnfare",
    on: "newcomer",
    deep: 1.5,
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
      nod: 34,
      spot: { x: MEET, bottom: 8, height: 33 },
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
      spot: { x: MEET, bottom: 8, height: 32 },
    },
  ],
  sounds: [
    {
      text: "bonk.",
      x: MEET - 3,
      bottom: 50,
      tilt: -4,
      size: "soft",
      at: BONK,
      until: SUNG - 300,
    },
    {
      text: { line: "story.finale.sung" },
      note: 7,
      x: MEET + 1,
      bottom: 56,
      tilt: -4,
      size: "loud",
      at: SUNG,
    },
    {
      // Its own note, whichever it is: its first.
      text: { line: "story.note.sol" },
      note: 4,
      x: MEET - 11,
      bottom: 47,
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
  spot: { x: 40.6, bottom: 28.4, height: 9 },
} as const;

/** F12 · close: dizzy, its suitcase burst open. */
const hm: ComicPanel = {
  ...GATE_SHOT,
  ms: 4600,
  cues: [{ at: 1500, cue: "fawnTipsItsHead", volume: 0.5 }],
  camera: {
    from: { x: 20, y: -26, zoom: 1.6 },
    to: { x: 22, y: -29, zoom: 1.7 },
    ms: 4600,
  },
  props: [
    ...GATE_SHOT.props,
    {
      picture: "suitcase-open",
      spot: { x: 18, bottom: 10, height: 15 },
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
      spot: { x: 34, bottom: 8, height: 27.8 },
    },
    {
      who: "fawnfare",
      pose: "idle",
      facing: "left",
      mood: "happy",
      ...TUNED,
      // (A step back: on a tall panel too, its nose is clear of the face.)
      spot: { x: 52.6, bottom: 8, height: 32 },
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
