/** Chapter 2 after its second stage (T2): panel 5, Tidefin comes back. */
import { chapter2, ORDER_ON_CHEST } from "./chapter-2";

export const CHAPTER_2_WRECK = chapter2("wreck", { after: "c2-t2" }, [
  {
    // Panel 5 · medium · eye level · 3.5 s: at the Wreck's anchor.
    id: "obviously",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 4600,
        cues: [{ at: 100, cue: "trickle", volume: 0.8 }],
        camera: {
          from: { x: 4, y: 0, zoom: 1.1 },
          to: { x: 4, y: 0, zoom: 1.1 },
          ms: 1000,
        },
        props: [
          {
            picture: "shallows-pearls",
            spot: { x: 69, bottom: 14, height: 14 },
          },
        ],
        actors: [
          {
            // Out of breath, and not quite looking at you.
            who: "tidefin",
            pose: "idle",
            facing: "left",
            mood: "hurt",
            moods: [{ at: 3300, mood: "focus" }],
            turns: [
              { at: 900, facing: "right" },
              { at: 3200, facing: "left" },
            ],
            has: ORDER_ON_CHEST,
            spot: { x: 34, bottom: 11, height: 34 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            tag: true,
            spot: { x: 60, bottom: 15, height: 32 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            beats: [{ at: 2900, pose: "blink" }],
            spot: { x: 80, bottom: 14, height: 38 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.wreck.theScroll",
            left: 5,
            right: 34,
            top: 3,
            at: 400,
          },
          {
            who: "glacelle",
            line: "story.ch2.wreck.youHaveIt",
            left: 68,
            right: 4,
            top: 12,
            at: 2100,
          },
          {
            who: "tidefin",
            line: "story.ch2.wreck.forNothing",
            left: 5,
            right: 34,
            top: 25,
            at: 3300,
          },
        ],
      },
    ],
  },
]);
