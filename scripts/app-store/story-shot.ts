/** Shot 2: the story mode (its screen: story-scene.ts). */
import { storyC1 } from "../../apps/client/src/i18n/areas/story/c1-en";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { comicBubble, type ComicBubble } from "./comic-bubble";
import {
  backdrop,
  headline,
  painting,
  screen,
  sticker,
  type Ctx,
  type Shot,
} from "./compose";
import { ACTS, actor, mirrored, type Actor } from "./figures";

/**
 * Stonewool Vale by day, chapter 1's own place, modeled for the story and
 * rendered again at the pictures' size (docs/app-store-screenshots.md, "The
 * story's shot"): 2,100 by 900 of the comic's units, its road at 74% to 90%
 * of the height.
 */
const VALE = painting("vale-day.webp");
/** The story's chapters before its finale, all in 2.0. */
const CHAPTERS = STORY_CHAPTERS.length - 1;
/** The row's one ground line, on the road (the comic's FLOOR, vale.ts). */
const ON_THE_ROAD = { y: 0.88, floor: 0.73 };

/** Where everything is, on each device. */
type Layout = {
  /** Which part of the Vale shows (0 its left end, 1 its right), and how much nearer, from its foot. */
  vale: { at: number; zoom: number };
  /** Wombolder, Terradon and you, side by side. */
  row: { x: number; h: number }[];
  hum: Pick<ComicBubble, "x" | "y" | "tip">;
  note: Pick<ComicBubble, "x" | "y" | "tip">;
  letters: number;
  screen: { x: number; y: number; w: number };
  headline: { x: number; y: number; size: number };
  count: { x: number; y: number };
  fresh: { x: number; y: number };
};
const IPHONE: Layout = {
  // Past the signpost, which the side would cut.
  vale: { at: 1, zoom: 1.08 },
  row: [
    { x: 0.125, h: 45 },
    { x: 0.325, h: 40 },
    { x: 0.5, h: 40 },
  ],
  hum: { x: 0.18, y: 0.305, tip: { x: 0.145, y: 0.47 } },
  note: { x: 0.405, y: 0.335, tip: { x: 0.34, y: 0.495 } },
  letters: 2.7,
  screen: { x: 0.605, y: 0.38, w: 0.35 },
  headline: { x: 0.5, y: 0.03, size: 10 },
  count: { x: 0.785, y: 0.375 },
  fresh: { x: 0.79, y: 0.16 },
};
const IPAD: Layout = {
  vale: { at: 0.5, zoom: 1 },
  row: [
    { x: 0.14, h: 36 },
    { x: 0.35, h: 31 },
    { x: 0.535, h: 31 },
  ],
  hum: { x: 0.175, y: 0.36, tip: { x: 0.15, y: 0.545 } },
  note: { x: 0.46, y: 0.43, tip: { x: 0.365, y: 0.575 } },
  letters: 2.4,
  screen: { x: 0.645, y: 0.495, w: 0.335 },
  headline: { x: 0.5, y: 0.04, size: 9.5 },
  count: { x: 0.81, y: 0.49 },
  fresh: { x: 0.885, y: 0.31 },
};

/** Chapter 1's three friends, each with an act of its own. */
const CAST: [Parameters<typeof actor>[1], Partial<Actor>][] = [
  ["wombolder", { mood: "happy", pose: ACTS.cheer }],
  ["terradon", { mood: "happy", pose: ACTS.chill }],
  ["pyranda", { mood: "listening", pose: mirrored(ACTS.wave) }],
];

const compose = (c: Ctx) => {
  const at = c.ipad ? IPAD : IPHONE;
  const size = at.letters;
  return [
    backdrop({ left: 0.06, right: 0.06 }, [
      `<img src="${VALE}" style="position:absolute;left:0;bottom:0;width:100%;height:${at.vale.zoom * 100}%;object-fit:cover;object-position:${at.vale.at * 100}% 0">`,
    ]),
    ...CAST.map(([id, act], i) =>
      actor(c, id, { ...act, ...at.row[i], ...ON_THE_ROAD, z: 6 }),
    ),
    comicBubble(c, {
      ...at.hum,
      line: storyC1["story.ch1.planA.theHum"],
      rows: [
        "That's the Hum, the",
        "song under everything.",
        "The whole world",
        "keeps time to it.",
      ],
      a: size * 7,
      b: size * 3.5,
      size,
    }),
    comicBubble(c, {
      ...at.note,
      line: storyC1["story.ch1.planA.ourNote"],
      rows: [
        "Seven lands, seven",
        "notes, seven Keepers.",
        "Ours is the first note: DO.",
      ],
      a: size * 8.1,
      b: size * 3,
      size,
    }),
    screen(c, { ...at.screen, tilt: 2 }),
    headline(c, {
      ...at.headline,
      text: "The world's off-key.",
      kicker: "Story mode · The Eighth Note",
      align: "center",
      rot: -1,
    }),
    sticker(c, "New", { ...at.fresh, rot: -10, kind: "new" }),
    sticker(c, `${CHAPTERS} chapters + a finale`, {
      ...at.count,
      rot: 2,
      size: 3.1,
      kind: "gold",
    }),
  ].join("");
};

export const story: Shot = { scene: "story", color: "mode-story", compose };
