/**
 * The finale after its first stage (docs/story/finale.md on
 * claude/story-design, "After T1"): panel 3. Down through the road, and who
 * sits at the end of the tunnel. The script stacks its two halves; on a
 * phone each would be too low to read, so each is a panel of its own.
 */
import type { Comic, ComicActor, ThingInHand } from "../comic-types";
import { hunt } from "./finale-hunt";

/** Where they dig: across, and the road there, percent of the panel. */
const HOLE = { x: 56, bottom: 20 };

/**
 * An old Echo on its moss: its back to us until `TURNS`, then its face,
 * very slowly (one fades into the other: it is only an Echo).
 */
const TURNS = { at: 2300, ms: 900 };
const old = (
  who: "mossloth" | "terradon",
  x: number,
  moss: ThingInHand,
  looks: "left" | "down",
): ComicActor[] => {
  const seat = {
    who,
    pose: "sit",
    echo: true,
    noShadow: true,
    has: moss,
    spot: { x, bottom: 15, height: 34 },
  } as const;
  return [
    { ...seat, facing: "up", leaves: TURNS },
    { ...seat, facing: looks, comes: TURNS },
  ];
};

export const FINALE_TUNNEL: Comic = {
  id: "c8.tunnel",
  place: { before: "finale-t2" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.title",
  pages: [
    {
      id: "dig",
      panels: [
        {
          // Panel 3, its first half · wide · high angle · 4.6 s.
          backdrop: "vale-night",
          width: 1,
          ms: 4600,
          cues: [
            { at: 400, cue: "burst" },
            { at: 850, cue: "patter" },
          ],
          shake: { at: 400, strength: "strong" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: -1, y: -3, zoom: 1.18 },
            at: 3300,
            ms: 1200,
          },
          props: [
            {
              picture: "vale-night-hole",
              spot: { x: HOLE.x, bottom: HOLE.bottom, height: 24 },
              at: 620,
              over: 250,
            },
            {
              picture: "vale-night-earth",
              spot: { x: HOLE.x, bottom: HOLE.bottom - 13, height: 34 },
              front: true,
              at: 700,
              over: 250,
            },
          ],
          puffs: [
            { x: 63, size: 40, at: 120, blow: 6 },
            { x: 49, size: 40, at: 160, blow: -6 },
            { x: 63, size: 48, at: 220, blow: 12 },
            { x: 55, size: 58, at: 260, blow: 0 },
            { x: 51, size: 40, at: 900, blow: -14 },
            { x: 58, size: 38, at: 1000, blow: 16 },
            { x: 54, size: 26, at: 3750, blow: 6 },
          ].map((p) => ({
            of: "dust" as const,
            bottom: 2,
            ms: 1700,
            front: true,
            ...p,
          })),
          actors: [
            ...hunt(["pangrove", "wombolder"]),
            {
              // Straight down, and it can't stop talking: out of the hole
              // to its chest, the earth before it.
              who: "pangrove",
              pose: "idle",
              facing: "left",
              spot: { x: 50, bottom: HOLE.bottom + 2, height: 32 },
              noShadow: true,
              beats: [
                { at: 150, pose: "skill2" },
                { at: 900, pose: "basic" },
              ],
              legs: [{ at: 420, ms: 380, to: { up: -14 } }],
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              noShadow: true,
              spot: { x: 63, bottom: HOLE.bottom + 2, height: 34 },
              beats: [{ at: 100, pose: "skill0" }],
              legs: [{ at: 380, ms: 420, to: { up: -20 } }],
              leaves: { at: 640, ms: 160 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 27, bottom: HOLE.bottom, height: 29 },
              beats: [{ at: 2200, pose: "basic" }],
              legs: [
                { at: 3150, ms: 350, to: { x: 12 }, gait: "run" },
                { at: 3500, ms: 420, to: { x: 35, up: -9 }, leap: 26 },
              ],
              leaves: { at: 3840, ms: 80 },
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
              left: 44,
              right: 8,
              top: 8,
              at: 800,
            },
            {
              who: "cindrake",
              line: "story.finale.meFirst",
              left: 4,
              right: 48,
              top: 26,
              at: 2200,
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
          cues: [{ at: 900, cue: "drip" }],
          lamp: { from: 0.55, to: 0.9, at: 0, ms: 1100 },
          camera: {
            from: { x: 0, y: -16, zoom: 1.34 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 1000,
          },
          actors: [
            ...old(
              "terradon",
              69,
              { picture: "old-moss-crown", x: 0, up: 18, width: 46 },
              "left",
            ),
            ...old(
              "mossloth",
              61,
              { picture: "old-moss-shoulder", x: 0, up: 14, width: 46 },
              "left",
            ),
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              spot: { x: 18, bottom: 12, height: 40 },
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
              left: 40,
              right: 4,
              top: 6,
              at: 1100,
            },
            {
              who: "auralynx",
              line: "story.finale.oldOnes",
              left: 2,
              right: 44,
              top: 26,
              at: 2700,
            },
          ],
        },
      ],
    },
  ],
};
