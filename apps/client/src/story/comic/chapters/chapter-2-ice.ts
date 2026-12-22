/** Chapter 2 after its fourth stage (T4): panel 7, at the frozen pool. */
import type { ComicActor } from "../comic-types";
import { chapter2 } from "./chapter-2";

/** On its boulder of ice, you on the ice beside it. */
const SITTING: ComicActor[] = [
  {
    who: "glacelle",
    pose: "sit",
    facing: "right",
    mood: "normal",
    noShadow: true,
    beats: [{ at: 1900, pose: "blink" }],
    spot: { x: 43.5, bottom: 26, height: 34 },
  },
  {
    who: "you",
    pose: "sit",
    facing: "left",
    tag: true,
    spot: { x: 61, bottom: 16, height: 31 },
  },
];

export const CHAPTER_2_ICE = chapter2("ice", { after: "c2-t4" }, [
  {
    // First what everybody wants to know: both of you.
    id: "together",
    panels: [
      {
        backdrop: "shallows-pool",
        width: 1,
        ms: 3600,
        cues: [{ at: 200, cue: "iceSettle", volume: 0.7 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.12 },
          to: { x: 0, y: 0, zoom: 1.03 },
          ms: 3000,
        },
        actors: SITTING.map((a) =>
          a.who === "glacelle" ? { ...a, mood: "happy" } : a,
        ),
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.ice.together",
            left: 4,
            right: 34,
            top: 8,
            at: 600,
          },
        ],
      },
    ],
  },
  {
    // Panel 7 · medium · eye level: calm, no joke in the frame. The camera
    // comes nearer over two pages, the last line on its own.
    id: "not-mean",
    panels: [
      {
        backdrop: "shallows-pool",
        width: 1,
        ms: 4600,
        cues: [{ at: 200, cue: "breeze", volume: 0.7 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 4600,
        },
        actors: SITTING,
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.ice.notMean",
            left: 4,
            right: 34,
            top: 5,
            at: 800,
          },
          {
            who: "glacelle",
            line: "story.ch2.ice.floods",
            left: 4,
            right: 34,
            top: 16,
            at: 2400,
          },
        ],
      },
    ],
  },
  {
    id: "alone",
    panels: [
      {
        backdrop: "shallows-pool",
        width: 1,
        ms: 3600,
        cues: [{ at: 300, cue: "iceSettle", volume: 0.7 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.13 },
          ms: 3400,
        },
        actors: SITTING,
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.ice.alone",
            left: 4,
            right: 40,
            top: 8,
            at: 600,
          },
        ],
      },
    ],
  },
]);
