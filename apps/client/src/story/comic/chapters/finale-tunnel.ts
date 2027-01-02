/**
 * The finale after its first stage (docs/story/finale.md on
 * claude/story-design, "After T1"): a word on noise (F20 of the agreed text,
 * docs/story/read-through/finale.md on claude/story-read-through), panel 3,
 * and the old ones on their feet (F3). Down through the road, and who
 * sits at the end of the tunnel. The script stacks its two halves; on a
 * phone each would be too low to read, so each is a panel of its own.
 */
import type { Comic, ComicActor } from "../comic-types";
import { hunt } from "./finale-hunt";
import { MOSS, type OldOne } from "./finale-old-ones";

/**
 * Where they dig: across, and the hole's near lip, which cuts off who is in
 * it, percent of the panel. It opens from `at` on, and the earth out of it
 * grows with it. Its two pictures lie where they were rendered
 * (scripts/comic-blender/vale_night/pictures.py, HOLE and EARTH).
 */
const HOLE = { x: 56, lip: 17.4 };
/** The road beside it, where Cindrake waits. */
const ROAD = 20;
const OPENS = { at: 380, ms: 1150 };
/** Into it: Pangrove to its chest, Wombolder till it is gone. */
const DOWN = { at: 520, ms: 950 };

/** Cindrake has jumped in after them, once it has been read. */
const LANDS = 5200;

/**
 * An old Echo on its moss: its back to us until `TURNS`, then its face,
 * very slowly (one fades into the other: it is only an Echo).
 */
const TURNS = { at: 2300, ms: 900 };
const old = (who: OldOne, x: number, looks: "left" | "down"): ComicActor[] => {
  const seat = {
    who,
    pose: "sit",
    echo: true,
    spot: { x, bottom: 15, height: 34 },
  } as const;
  return [
    {
      ...seat,
      facing: "up",
      has: MOSS[who].back,
      leaves: { ...TURNS, inStills: true },
    },
    { ...seat, facing: looks, has: MOSS[who].side, comes: TURNS },
  ];
};

/** An old Echo getting up off its moss at `at`, to stand in the way. */
const onItsFeet = (who: OldOne, x: number, at: number): ComicActor => ({
  who,
  pose: "sit",
  holds: [{ at, pose: "idle" }],
  facing: "left",
  echo: true,
  has: MOSS[who].side,
  spot: { x, bottom: 7, height: 47 },
});

export const FINALE_TUNNEL: Comic = {
  id: "c8.tunnel",
  place: { before: "finale-t2" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.tunnel.title",
  pages: [
    {
      id: "whispering",
      panels: [
        {
          // F20 · medium close, both by the lamps · 3 s.
          backdrop: "vale-night-close",
          width: 1,
          ms: 3000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 2, y: -2, zoom: 1.12 },
            ms: 3600,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 44, bottom: -4, height: 58 },
              noShadow: "cut off",
              // It draws itself in, as small as its voice.
              lean: 5,
              leans: { at: 300, ms: 500 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              spot: { x: 66, bottom: -4, height: 62 },
              noShadow: "cut off",
              beats: [{ at: 2100, pose: "blink" }],
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.finale.nowWhispering",
              left: 22,
              right: 40,
              top: 8,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      id: "dig",
      panels: [
        {
          // Panel 3, its first half · wide · high angle · 5.7 s.
          backdrop: "vale-night",
          width: 1,
          ms: 5700,
          cues: [
            { at: 400, cue: "burst" },
            { at: LANDS, cue: "touchDown" },
          ],
          shake: { at: 400, strength: "strong" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: -1, y: -3, zoom: 1.18 },
            at: 4600,
            ms: 1000,
          },
          props: [
            {
              picture: "vale-night-hole",
              spot: { x: HOLE.x, bottom: 8.2, height: 24 },
              at: OPENS.at,
              over: 160,
              grow: {
                from: { x: 0.3, y: 0.24 },
                about: { x: HOLE.x, y: 100 - HOLE.lip },
                ...OPENS,
              },
            },
            {
              picture: "vale-night-earth",
              spot: { x: HOLE.x, bottom: 7.1, height: 34 },
              front: true,
              at: OPENS.at + 120,
              over: 160,
              grow: {
                from: { x: 0.4, y: 0.2 },
                about: { x: HOLE.x, y: 92 },
                ...OPENS,
              },
            },
          ],
          puffs: [
            // At the feet that dig, thickest there.
            { x: 50, size: 26, at: 200, blow: -6 },
            { x: 63, size: 26, at: 260, blow: 6 },
            { x: 53, size: 32, at: 480, blow: -4 },
            { x: 61, size: 32, at: 560, blow: 8 },
            { x: 47, size: 26, at: 900, blow: -16 },
            { x: 66, size: 26, at: 1000, blow: 16 },
          ]
            .map((p) => ({
              of: "dust" as const,
              bottom: HOLE.lip - 9,
              ms: 1300,
              front: true,
              ...p,
            }))
            // Cindrake lands down there: up out of the hole, behind the heap.
            .concat({
              of: "dust",
              x: 61,
              bottom: HOLE.lip + 1,
              size: 22,
              at: LANDS - 30,
              ms: 1300,
              blow: 5,
              front: false,
            }),
          actors: [
            ...hunt(["pangrove", "wombolder"]),
            {
              // Straight down, and it can't stop talking: out of the hole
              // to its chest, the earth before it.
              who: "pangrove",
              pose: "idle",
              facing: "left",
              spot: { x: 54.5, bottom: HOLE.lip - 6.5, height: 32 },
              on: "the hole",
              into: { bottom: HOLE.lip },
              begins: { up: 7.5 },
              noShadow: "behind a thing",
              beats: [
                { at: 150, pose: "skill2" },
                { at: 900, pose: "basic" },
              ],
              legs: [{ ...DOWN, to: { up: 0 } }],
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              noShadow: "behind a thing",
              spot: { x: 63, bottom: HOLE.lip - 38, height: 34 },
              on: "the hole",
              into: { bottom: HOLE.lip },
              begins: { up: 39 },
              beats: [{ at: 100, pose: "skill0" }],
              legs: [{ ...DOWN, to: { up: 0 } }],
            },
            {
              who: "cindrake",
              pose: "idle",
              // On the hole's far side from the crowd: it ran ahead.
              facing: "left",
              spot: { x: 85, bottom: ROAD, height: 29 },
              // Cut off by the lip once it is over the hole.
              on: "the hole",
              into: { bottom: HOLE.lip, at: LANDS - 260 },
              beats: [{ at: 2200, pose: "basic" }],
              legs: [
                { at: LANDS - 910, ms: 350, to: { x: -10 }, gait: "run" },
                { at: LANDS - 560, ms: 560, to: { x: -24, up: -36 }, leap: 40 },
              ],
              // (A still can't run: it goes as its words do.)
              leaves: {
                at: LANDS,
                ms: 1,
                inStills: { at: LANDS - 910, ms: 350 },
              },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 15, bottom: 16, height: 30 },
              beats: [{ at: 480, pose: "hurt" }],
              moods: [{ at: 480, mood: "focus" }],
            },
          ],
          bubbles: [
            {
              who: "pangrove",
              line: "quips.pangrove.seeMeDig",
              left: 26,
              right: 34,
              top: 6,
              at: 800,
            },
            {
              who: "cindrake",
              line: "story.finale.meFirst",
              left: 62,
              right: 2,
              top: 24,
              at: 2200,
              // Gone before it leaps.
              until: LANDS - 910,
            },
          ],
        },
      ],
    },
    {
      id: "old-ones",
      panels: [
        {
          // Panel 3, its second half · the camera comes down after them.
          backdrop: "root-tunnel",
          width: 1,
          ms: 5400,
          lamp: { from: 0.55, to: 0.9, at: 0, ms: 1100 },
          camera: {
            from: { x: 0, y: -16, zoom: 1.34 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 1000,
          },
          actors: [
            ...old("terradon", 80, "left"),
            ...old("mossloth", 71, "left"),
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              spot: { x: 57, bottom: 9, height: 40 },
              beats: [{ at: 2800, pose: "blink" }],
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 45.6, bottom: 15, height: 34 },
              beats: [{ at: 1100, pose: "basic" }],
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              spot: { x: 31, bottom: 9, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.finale.whoAreThey",
              left: 16,
              right: 50,
              top: 8,
              at: 1100,
            },
            {
              who: "auralynx",
              line: "story.finale.oldOnes",
              left: 53,
              right: 3,
              top: 16,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      id: "guarding",
      panels: [
        {
          // F3 · the same place, nearer: they are up, and in the way · 4.6 s.
          backdrop: "root-tunnel",
          width: 1.25,
          ms: 3200,
          lamp: { from: 0.9 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -1, y: 1, zoom: 1.08 },
            ms: 3600,
          },
          actors: [
            onItsFeet("terradon", 87, 500),
            onItsFeet("mossloth", 66, 900),
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              spot: { x: 15, bottom: 7, height: 47 },
              beats: [{ at: 1500, pose: "blink" }],
            },
            {
              // By its own light, as in the pictures before and after.
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 40, bottom: 7, height: 43 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.finale.guarding",
              left: 4,
              right: 20,
              top: 8,
              at: 900,
            },
          ],
        },
        {
          backdrop: "root-tunnel",
          width: 1,
          ms: 2600,
          lamp: { from: 0.9 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 1, y: 1, zoom: 1.08 },
            ms: 3000,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 38, bottom: -4, height: 66 },
              moods: [{ at: 1300, mood: "focus" }],
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.finale.politely",
              left: 4,
              right: 14,
              top: 8,
              at: 600,
            },
          ],
        },
      ],
    },
  ],
};
