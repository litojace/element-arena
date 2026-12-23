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

/** How tall one stands with their feet `bottom` up the painting: as they
 *  would on its floor (scenery/paint/plaza-view.ts). */
const tall = (bottom: number) => Math.round(((44 - bottom) / 28.4) * 225) / 10;
/** Somebody of the crowd, in their place on the square. */
const round = (
  who: CharacterId,
  x: number,
  bottom: number,
  facing: ComicActor["facing"],
  more: Partial<ComicActor> = {},
): ComicActor => ({
  who,
  pose: "idle",
  facing,
  mood: "happy",
  layer: "mid",
  spot: { x, bottom, height: tall(bottom) },
  ...more,
});
/** A Keeper, past the roofs, trying to look small. */
const beyond = (
  who: ComicActor["who"],
  x: number,
  bottom: number,
  height: number,
  more: Partial<ComicActor> = {},
): ComicActor => ({
  who,
  pose: "idle",
  facing: "right",
  layer: "far",
  noShadow: true,
  spot: { x, bottom, height },
  ...more,
});

const KEEPERS: readonly ComicActor[] = [
  beyond("prismell", 23.4, 46, 48),
  beyond("cragmuff", 35.8, 40, 44),
  beyond("snoozaku", 63, 38, 46, { pose: "sit", facing: "left" }),
  beyond("lumiwick", 80.4, 67, 15, { facing: "left" }),
  beyond("inkpurr", 72.5, 60, 14, { layer: "mid", facing: "left" }),
  // The string of lights hangs between them.
  beyond("crackle", 41.4, 46, 13, { layer: "mid" }),
  beyond("fizz", 58.6, 46, 13, { layer: "mid" }),
  {
    // In the pond, its water in front of it (THE_POND).
    who: "tidelotl",
    pose: "idle",
    facing: "left",
    layer: "mid",
    noShadow: true,
    spot: { x: 81.6, bottom: 12.6, height: 32 },
  },
];

const FRIENDS: readonly ComicActor[] = [
  // The left of the square, far row then near.
  round("duskveil", 9.8, 27, "right"),
  round("pangrove", 16.3, 26, "right"),
  round("astrabun", 22.9, 27, "right"),
  round("mystowl", 29.5, 26, "right"),
  round("lumoth", 35.4, 25, "right"),
  round("tidefin", 13, 8, "right"),
  round("coilemur", 19.6, 9, "right"),
  round("pyranda", 26.2, 8, "right"),
  round("cindrake", 32.6, 9, "right"),
  round("auralynx", 38.4, 13, "right"),
  // … and the right.
  round("shadopus", 62.6, 26, "left"),
  round("sunbara", 75.4, 24, "left"),
  round("halcyra", 93, 22, "left"),
  round("wombolder", 57, 10, "left"),
  round("voltkit", 61.8, 14, "left"),
  round("glacelle", 89.6, 11, "left"),
];

/** On the bench, side by side, the same way round as ever. */
const onTheBench = (who: CharacterId, aside: number): ComicActor => ({
  who,
  pose: "sit",
  facing: who === "terradon" ? "left" : "right",
  mood: "happy",
  layer: "mid",
  noShadow: true,
  spot: { x: BENCH_AT + aside, bottom: 9.5, height: 25 },
});

/** You, on the fountain's edge, and a chin on your knee. */
const AT_THE_EDGE: readonly ComicActor[] = [
  {
    who: "you",
    pose: "sit",
    facing: "right",
    mood: "happy",
    layer: "mid",
    spot: { x: 46.5, bottom: 16, height: 22 },
  },
  {
    who: "fawnfare",
    pose: "sit",
    facing: "left",
    mood: "happy",
    layer: "mid",
    ...TUNED,
    spot: { x: 50, bottom: 7, height: 19 },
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

const eightJets: ComicPanel = {
  // Panel 21 · establishing · eye level: across the whole crowd.
  ...SCENE,
  ms: 7000,
  cues: [
    { at: 0, cue: "fountain" },
    { at: 300, cue: "eighthNote", volume: 0.3 },
  ],
  camera: {
    from: { x: 7, y: 4, zoom: 1.14 },
    to: { x: -7, y: 4, zoom: 1.14 },
    ms: 7000,
  },
  caption: "story.finale.eightJets",
  captionAt: 600,
};

const onTheBenchTheySay: ComicPanel = {
  // … and it rests on the bench.
  ...SCENE,
  ms: 6000,
  cues: [{ at: 0, cue: "fountain", volume: 0.6 }],
  camera: {
    from: { x: -31, y: -13, zoom: 1.62 },
    to: { x: -33, y: -14, zoom: 1.68 },
    ms: 6000,
  },
  bubbles: [
    {
      who: "mossloth",
      line: "story.finale.sortItselfOut",
      left: 10,
      right: 58,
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
  ...SCENE,
  ms: 3800,
  cues: [{ at: 0, cue: "fountain", volume: 0.5 }],
  camera: {
    from: { x, y, zoom },
    to: { x: x - 1, y: y - 1, zoom: zoom + 0.1 },
    ms: 3800,
  },
  bubbles: [{ who: "mossloth", line, left: 26, right: 44, top: 10, at: 700 }],
});

const howBig: ComicPanel = {
  // Fizz, from over the lamps: and that is a question for another day.
  ...SCENE,
  ms: 3600,
  cues: [{ at: 0, cue: "fountain", volume: 0.6 }],
  camera: {
    from: { x: -10, y: 4, zoom: 1.24 },
    to: { x: -11.5, y: 3.5, zoom: 1.28 },
    ms: 3600,
  },
  bubbles: [
    {
      who: "fizz",
      line: "story.finale.howBig",
      voice: "shout",
      left: 48,
      right: 34,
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
  title: "story.finale.title",
  pages: [
    { id: "eight-jets", panels: [eightJets] },
    { id: "the-bench", panels: [onTheBenchTheySay] },
    {
      // Nearer; and Terradon has no answer to that.
      id: "was-i-wrong",
      panels: [
        mosslothSays("story.finale.wasIWrong", { x: -33, y: -14, zoom: 1.9 }),
      ],
    },
    { id: "how-big", panels: [howBig] },
    {
      id: "wake-me",
      panels: [
        mosslothSays("story.finale.wakeMeForThat", {
          x: -34,
          y: -17,
          zoom: 2.2,
        }),
      ],
    },
    ...GOING_HOME,
    ...RACE_YOU_THERE,
    ...LAST_PAGE,
  ],
};
