/**
 * The finale, the Hall afterwards (docs/story/finale.md, panel 20, with F11
 * of docs/story/read-through/finale.md on claude/story-read-through):
 * everybody too happy and too tired to go up, somebody who has never stayed
 * anywhere staying put, and what Aura is.
 */
import { TUNED } from "./finale-name";
import type { ComicActor, ComicPage, ComicProp } from "../comic-types";

/** Farther off, asleep where they sat down: stills of the hall's own. */
const dozing = (
  who: ComicActor["who"],
  x: number,
  bottom: number,
  height = 21,
): ComicActor => ({
  who,
  pose: "sit",
  asleep: true,
  facing: x < 50 ? "right" : "left",
  layer: "mid",
  noShadow: true,
  spot: { x, bottom, height },
});

/** Where they are heaped: past the hall's light, which would hang on a face. */
const HEAP_AT = 67;

/** Everybody where they lie, on both pages. */
const HEAP: readonly ComicActor[] = [
  dozing("terradon", 44, 33, 26),
  dozing("pangrove", 51.5, 34),
  dozing("sunbara", 24, 32),
  dozing("pyranda", 76, 31),
  {
    // Everybody's cushion.
    who: "snoozaku",
    pose: "sit",
    facing: "right",
    spot: { x: HEAP_AT, bottom: 23, height: 46 },
  },
  {
    who: "voltkit",
    pose: "idle",
    facing: "left",
    spot: { x: 91, bottom: 9, height: 42 },
  },
  {
    who: "you",
    pose: "sit",
    facing: "right",
    mood: "happy",
    spot: { x: HEAP_AT, bottom: 14, height: 37, aside: -0.58 },
  },
  {
    // Not moving a whisker.
    who: "astrabun",
    pose: "sit",
    facing: "left",
    mood: "happy",
    spot: { x: HEAP_AT, bottom: 17, height: 38, aside: 0.12 },
  },
  {
    who: "cindrake",
    pose: "sit",
    asleep: true,
    facing: "left",
    spot: { x: HEAP_AT, bottom: 13, height: 35, aside: 0.76 },
  },
  {
    // Across all three.
    who: "fawnfare",
    pose: "sit",
    asleep: true,
    facing: "left",
    ...TUNED,
    spot: { x: HEAP_AT, bottom: 6, height: 29, aside: 0.16 },
  },
];
const MOCHI: ComicProp = {
  picture: "hall-mochi",
  spot: { x: HEAP_AT, bottom: 5, height: 7, aside: -2.6 },
  front: true,
};

/** Its last bad dream comes up off it, and is eaten. */
const DREAM = { at: 1400, ms: 1500 };

/** Where two of them touch: a ring there, one after another. */
const touching = (aside: number, bottom: number, nth: number): ComicProp => ({
  picture: "aura-ring",
  spot: { x: HEAP_AT, bottom, height: 13, aside },
  front: true,
  at: 3300 + nth * 350,
  over: 1000,
});

export const WHAT_AURA_IS: readonly ComicPage[] = [
  {
    id: "nobody-move",
    panels: [
      {
        backdrop: "root-seven",
        width: 1,
        ms: 8600,
        lamp: { from: 0.95 },
        actors: [
          ...HEAP,
          {
            who: "auralynx",
            pose: "sit",
            facing: "right",
            spot: { x: 22, bottom: 9, height: 44 },
          },
        ],
        props: [
          MOCHI,
          {
            picture: "gray-dream",
            spot: { x: HEAP_AT, bottom: 43, height: 11, aside: 2.1 },
            front: true,
            at: DREAM.at,
            over: 400,
            until: DREAM.at + DREAM.ms - 200,
            slide: { from: { x: -4, y: 12 }, ...DREAM, asLeg: true },
          },
        ],
        bubbles: [
          {
            who: "astrabun",
            line: "story.finale.nobodyMove",
            left: 52,
            right: 27,
            top: 4,
            at: 700,
          },
          {
            who: "voltkit",
            line: "story.finale.whoKeepsAura",
            left: 76,
            right: 0,
            top: 14,
            at: 5000,
          },
        ],
      },
    ],
  },
  {
    id: "two-notes-meet",
    panels: [
      {
        backdrop: "root-seven",
        width: 1,
        ms: 9800,
        lamp: { from: 0.95 },
        // Very slowly, to the one who knows.
        camera: {
          from: { x: 0, y: 0, zoom: 1 },
          to: { x: 8, y: 0, zoom: 1.16 },
          ms: 8000,
        },
        actors: [
          ...HEAP,
          {
            // Straight at us, for once.
            who: "auralynx",
            pose: "sit",
            facing: "down",
            spot: { x: 22, bottom: 9, height: 44 },
          },
        ],
        props: [
          MOCHI,
          touching(-0.95, 15, 0),
          touching(1.05, 13, 1),
          touching(-0.45, 28, 2),
          touching(1.25, 27, 3),
        ],
        bubbles: [
          {
            who: "auralynx",
            line: "story.finale.neverANote",
            left: 3,
            right: 74,
            top: 3,
            at: 600,
          },
          {
            who: "auralynx",
            line: "story.finale.twoNotesMeet",
            left: 22,
            right: 54,
            top: 5,
            at: 3200,
          },
          {
            who: "auralynx",
            line: "story.finale.sinceHello",
            left: 42,
            right: 32,
            top: 7,
            at: 6000,
          },
        ],
      },
    ],
  },
];
