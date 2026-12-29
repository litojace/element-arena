/**
 * The finale's evening (docs/story/finale.md, panel 21, with F14 of
 * docs/story/read-through/finale.md on claude/story-read-through): home, the
 * fountain with all eight jets, everybody round it, and two old friends on
 * the bench. The whole square, then the bench.
 */
import type { CharacterId } from "../../../../../../packages/shared/src/index";
import type { MessageKey } from "../../../i18n";
import { fountain } from "../backdrops/plaza-fountain";
import type {
  Comic,
  ComicActor,
  ComicPanel,
  PictureProp,
} from "../comic-types";
import { GOING_HOME, RACE_YOU_THERE } from "./finale-home";
import { LAST_PAGE } from "./finale-last-page";
import { TUNED } from "./finale-name";

/** The eight jets, DO to TI round the pool; the green out of the top. */
const EIGHT = fountain({
  jets: ["amber", "teal", "violet", "lilac", "yellow", "orange", "spark"],
  top: { colour: "green", height: 190 },
});
const BENCH_AT = 69;
const BENCH: PictureProp = {
  picture: "fountain-bench",
  layer: "mid",
  spot: { x: BENCH_AT, bottom: 3, height: 25 },
};

/** The water between us and the King in it (backdrops/plaza-fountain.ts). */
const THE_POND: PictureProp = {
  picture: "plaza-pond-near",
  layer: "mid",
  front: true,
  spot: { x: 80.56, bottom: 12.22, height: 16.67 },
};

/**
 * Where feet are, % up the painting. Its floor meets the hills 44 % up (the
 * eye line); the houses' walls meet the grass at about 28, the pond's far rim
 * lies at 24.
 */
const FEET = {
  /** The front row, before the fountain (its foot is at 8.5) and the pond. */
  near: 8,
  /** The row behind, on the grass before the houses. */
  far: 26,
  /** The giants', on the grass behind the houses. */
  giants: 33,
} as const;

/** How tall one stands with their feet `bottom` up the painting: as they
 *  would on its floor (scenery/paint/plaza-view.ts). */
const tall = (bottom: number) => Math.round(((44 - bottom) / 28.4) * 225) / 10;
/** Somebody of the crowd, in their row on the square. */
const round = (
  who: CharacterId,
  x: number,
  row: "near" | "far",
  facing: ComicActor["facing"],
): ComicActor => ({
  who,
  pose: "idle",
  facing,
  mood: "happy",
  layer: "mid",
  spot: { x, bottom: FEET[row], height: tall(FEET[row]) },
});
/** A Keeper standing past the houses, trying to look small. */
const beyond = (
  who: ComicActor["who"],
  x: number,
  height: number,
  more: Partial<ComicActor> = {},
): ComicActor => ({
  who,
  pose: "idle",
  facing: "right",
  layer: "far",
  noShadow: "behind a thing",
  on: "the grass behind the houses",
  spot: { x, bottom: FEET.giants, height },
  ...more,
});
/** Somebody up in the air. */
const floats = (
  who: ComicActor["who"],
  spot: ComicActor["spot"],
  more: Partial<ComicActor> = {},
): ComicActor => ({
  who,
  pose: "idle",
  facing: "left",
  layer: "mid",
  noShadow: "in the air",
  on: "the air",
  spot,
  ...more,
});

const KEEPERS: readonly ComicActor[] = [
  beyond("prismell", 20, 46),
  beyond("cragmuff", 33.4, 42),
  // (Low enough that its Zs stay under the caption on the smallest phone.)
  beyond("snoozaku", 65.6, 39.2, { pose: "sit", facing: "left" }),
  // (In the sky between Snoozaku's nightcap and Inkpurr: farther right, the
  // edge of the smallest phone cut it in half.)
  floats("lumiwick", { x: 72, bottom: 65, height: 15 }),
  // (Clear of Snoozaku's nightcap from every camera: it looked like its own.)
  floats("inkpurr", { x: 77, bottom: 63, height: 14 }),
  // The string of lights hangs between them (Crackle's end clear of
  // Cragmuff's nose).
  floats("crackle", { x: 38.8, bottom: 42, height: 13 }, { facing: "right" }),
  floats("fizz", { x: 64, bottom: 46, height: 13 }, { facing: "right" }),
  // In the pond, its water in front of it (THE_POND).
  floats(
    "tidelotl",
    { x: 81.6, bottom: 12.6, height: 32 },
    { on: "the pond", noShadow: "in the water" },
  ),
];

const FRIENDS: readonly ComicActor[] = [
  // The left of the square, far row then near: each far one in a gap.
  round("sunbara", 1, "far", "right"),
  round("duskveil", 4.8, "far", "right"),
  round("pangrove", 8.5, "far", "right"),
  round("astrabun", 14.8, "far", "right"),
  round("coilemur", 19.9, "far", "right"),
  round("shadopus", 28.4, "far", "right"),
  round("lumoth", 34.5, "far", "right"),
  round("halcyra", 5.4, "near", "right"),
  round("tidefin", 11.6, "near", "right"),
  // (Whole on a phone with an island, just out of the smallest one.)
  round("mystowl", 18.9, "near", "right"),
  // (Its tail reaches farther back since 2.0: whole on a desktop from here.)
  round("pyranda", 26.9, "near", "right"),
  round("cindrake", 31.9, "near", "right"),
  round("auralynx", 37.2, "near", "right"),
  // … and the right. (Nobody close behind the bench: its bubbles need the air.)
  round("wombolder", 57, "near", "left"),
  round("voltkit", 61.8, "near", "left"),
  round("glacelle", 92, "near", "left"),
];

/** On the bench, side by side, the same way round as ever. */
const onTheBench = (who: CharacterId, aside: number): ComicActor => ({
  who,
  pose: "sit",
  facing: who === "terradon" ? "left" : "right",
  mood: "happy",
  layer: "mid",
  on: "the bench",
  // (On the seat: lower down, they and their shadows hung in front of it.)
  spot: { x: BENCH_AT + aside, bottom: 13.2, height: 25 },
});

/** You, on the fountain's edge, and a chin on your knee. */
const AT_THE_EDGE: readonly ComicActor[] = [
  {
    who: "you",
    tag: true,
    pose: "sit",
    facing: "right",
    mood: "happy",
    layer: "mid",
    on: "the fountain's edge",
    spot: { x: 44, bottom: 16, height: 22 },
  },
  {
    who: "fawnfare",
    pose: "sit",
    facing: "left",
    mood: "happy",
    layer: "mid",
    ...TUNED,
    spot: { x: 47.5, bottom: FEET.near, height: 20 },
  },
];

const EVERYBODY: ComicActor[] = [
  ...KEEPERS,
  ...FRIENDS,
  ...AT_THE_EDGE,
  onTheBench("mossloth", -2.6),
  onTheBench("terradon", 2.6),
];
const SCENE = {
  backdrop: "plaza-that-evening",
  width: 1,
  props: [...EIGHT, BENCH, THE_POND],
  actors: EVERYBODY,
} satisfies Partial<ComicPanel>;
/**
 * The same by the bench: near enough that every giant is out of the picture,
 * past its top, and those up in the air with them. You are at its edge, your
 * name past it: no name here. Tidelotl floats a little farther along its pond,
 * and a little smaller: Terradon's words covered its pearl in Japanese.
 */
const BY_THE_BENCH = {
  ...SCENE,
  actors: EVERYBODY.filter(({ spot }) => spot.bottom < FEET.giants).map(
    (actor) => ({
      ...actor,
      tag: false,
      ...(actor.who === "tidelotl" && {
        spot: { x: 82.9, bottom: 13, height: 30 },
      }),
    }),
  ),
};

const eightJets: ComicPanel = {
  // Panel 21 · establishing · eye level: across the whole crowd.
  ...SCENE,
  ms: 7000,
  cues: [
    { at: 0, cue: "fountain" },
    { at: 300, cue: "eighthNote", volume: 0.3 },
  ],
  // (It rests with whole faces at both edges: on the smallest phone and on a
  // desktop, Pyranda and Tidelotl are the last ones in.)
  camera: {
    from: { x: 7, y: -4, zoom: 1.14 },
    to: { x: -3.5, y: -1.5, zoom: 1.07 },
    ms: 7000,
  },
  caption: "story.finale.eightJets",
  captionAt: 600,
};

const onTheBenchTheySay: ComicPanel = {
  // … and it rests on the bench.
  ...BY_THE_BENCH,
  ms: 6000,
  cues: [{ at: 0, cue: "fountain", volume: 0.6 }],
  camera: {
    from: { x: -50.8, y: -42, zoom: 2.02 },
    to: { x: -51, y: -43, zoom: 2.06 },
    ms: 6000,
  },
  bubbles: [
    {
      who: "mossloth",
      line: "story.finale.sortItselfOut",
      // (Past Voltkit's ears, in Japanese too.)
      left: 20,
      right: 50,
      top: 6,
      at: 500,
    },
    {
      who: "terradon",
      line: "story.finale.hundredYearsAgo",
      left: 56,
      right: 10,
      top: 6,
      at: 2100,
    },
  ],
};

/** Near the bench, for the one thing Mossloth says there. */
const mosslothSays = (
  line: MessageKey,
  { x, y, zoom }: { x: number; y: number; zoom: number },
): ComicPanel => ({
  ...BY_THE_BENCH,
  ms: 3800,
  cues: [{ at: 0, cue: "fountain", volume: 0.5 }],
  camera: {
    from: { x, y, zoom },
    to: { x: x - 1, y: y - 1, zoom: zoom + 0.08 },
    ms: 3800,
  },
  bubbles: [{ who: "mossloth", line, left: 26, right: 44, top: 10, at: 700 }],
});

const howBig: ComicPanel = {
  // Fizz, from over the lamps: and that is a question for another day.
  ...SCENE,
  // (Without those whom this picture's edges would cut in half.)
  actors: EVERYBODY.filter(
    ({ who }) => !["lumiwick", "shadopus", "pyranda", "cindrake"].includes(who),
  ),
  ms: 3600,
  cues: [{ at: 0, cue: "fountain", volume: 0.6 }],
  camera: {
    from: { x: -13, y: -7.4, zoom: 1.26 },
    to: { x: -13.5, y: -7.8, zoom: 1.28 },
    ms: 3600,
  },
  bubbles: [
    {
      who: "fizz",
      line: "story.finale.howBig",
      voice: "shout",
      left: 34,
      right: 42,
      top: 4,
      at: 500,
    },
  ],
};

export const FINALE_EVENING: Comic = {
  id: "c8.evening",
  place: { after: "finale-t5" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.evening.title",
  pages: [
    { id: "eight-jets", panels: [eightJets] },
    { id: "the-bench", panels: [onTheBenchTheySay] },
    {
      // Nearer; and Terradon has no answer to that.
      id: "was-i-wrong",
      panels: [
        mosslothSays("story.finale.wasIWrong", {
          x: -46.2,
          y: -48.9,
          zoom: 2.15,
        }),
      ],
    },
    { id: "how-big", panels: [howBig] },
    {
      id: "wake-me",
      panels: [
        mosslothSays("story.finale.wakeMeForThat", {
          x: -48,
          y: -51.2,
          zoom: 2.2,
        }),
      ],
    },
    ...GOING_HOME,
    ...RACE_YOU_THERE,
    ...LAST_PAGE,
  ],
};
