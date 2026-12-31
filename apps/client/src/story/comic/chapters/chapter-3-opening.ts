/**
 * Chapter 3's opening comic, before its first stage (T1): panels 0 to 3b of
 * docs/story/chapter-3.md on claude/story-design (section 10, "Opening",
 * with their drawing and motion notes).
 */
import type { Comic, ComicPage } from "../comic-types";
import { humSoFar } from "../hum-so-far";
import { previously } from "../previously";
import type { PictureTiming } from "../timed-picture";
import { CHAPTER_2_ENDING } from "./chapter-2-ending";

/** Tidefin's rowboat at the jetty, its far side and its near side. */
const BOAT = { x: 18, bottom: 2, height: 17.5 };
/** The last stretch it glides, and how long that takes. */
const GLIDE = { from: -16, ms: 3500 };
const gliding: PictureTiming = {
  slide: { from: { x: GLIDE.from, y: 0 }, at: 0, ms: GLIDE.ms, asLeg: true },
};
/** Where you stand on the jetty; in the boat you stand `BOW` off that. */
const JETTY = { x: 43, bottom: 15, height: 21 };
const BOW = { x: -19, up: -5 };

/** The last lantern lit in the gardens, and the flame in its window. */
const LANTERN = { x: 47, bottom: -23, height: 82 };
const PHFF = { at: 1000, ms: 600 };

const HEDGE = { x: 18, bottom: 9.3, height: 48.7 };

/** Panel 3b, Duskveil close up; which of the two you get is your reply's. */
const close = (
  id: "terrifying" | "aww",
  face: Pick<ComicPage["panels"][number]["actors"][number], "mood" | "moods">,
  answer: "story.ch3.opening.beingNice" | "story.ch3.opening.notAww",
): ComicPage => ({
  id: `after-${id}`,
  after: id,
  panels: [
    {
      backdrop: "gardens-path-close",
      width: 1,
      ms: 3400,
      actors: [
        {
          who: "duskveil",
          pose: "idle",
          facing: "down",
          noShadow: "cut off",
          spot: { x: 31, bottom: -30, height: 112 },
          ...face,
        },
      ],
      cues: [{ at: 200, cue: "lanternCreak", volume: 0.8 }],
      bubbles: [
        { who: "duskveil", line: answer, left: 50, right: 3, top: 6, at: 400 },
        {
          who: "duskveil",
          line: "story.ch3.opening.tussle",
          left: 50,
          right: 3,
          top: 40,
          at: 1800,
        },
      ],
    },
  ],
});

export const CHAPTER_3_OPENING: Comic = {
  id: "ch3.opening",
  place: { before: "c3-t1" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.title",
  pages: [
    // Panel 0 · "Previously", two pages: the Hum so far; then last time, the
    // garden across the water, gone dark.
    humSoFar({
      tuned: 2,
      lines: ["story.ch3.before.hum", "story.ch3.before.count"],
    }),
    previously(CHAPTER_2_ENDING, "went-dark", {
      caption: "story.ch3.previously",
      then: ["story.ch3.before.rowed"],
      backdrop: "shallows-idol-top-moonless",
    }),
    {
      // Panel 1 · establishing · high angle, down to the boat · 6 s.
      id: "gardens",
      panels: [
        {
          backdrop: "gardens-wide-copies",
          width: 1,
          ms: 6000,
          // Down from the moon, over the dark garden, to the boat.
          camera: {
            from: { x: 0, y: 28, zoom: 1.6 },
            to: { x: 0, y: 2.5, zoom: 1.05 },
            ms: 4000,
          },
          props: [
            // The rings it sends out as it stops at the jetty.
            {
              picture: "gardens-boat-wake",
              spot: BOAT,
              at: 3300,
              until: 4500,
              over: 700,
            },
            { picture: "gardens-boat-far", spot: BOAT, ...gliding },
            {
              picture: "gardens-boat-near",
              front: true,
              spot: BOAT,
              ...gliding,
            },
          ],
          actors: [
            {
              who: "tidefin",
              pose: "idle",
              facing: "right",
              mood: "normal",
              noShadow: "behind a thing",
              spot: { x: 16.5, bottom: 9.5, height: 20 },
              begins: { x: GLIDE.from },
              legs: [{ at: 0, ms: GLIDE.ms, to: { x: 0 } }],
            },
            {
              // In the bow; out onto the planks as it stops.
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: JETTY,
              begins: { x: BOW.x + GLIDE.from, up: BOW.up },
              legs: [
                { at: 0, ms: GLIDE.ms, to: BOW },
                { at: GLIDE.ms + 100, ms: 480, to: { x: 0, up: 0 }, leap: 9 },
              ],
            },
          ],
          sounds: [
            {
              text: "hee hee",
              x: 72,
              bottom: 27,
              tilt: -6,
              size: "soft",
              at: 3400,
              until: 4500,
            },
          ],
          cues: [
            // Its last strokes, done just before it stops.
            { at: 900, cue: "oars", ofMotion: true },
            { at: 3400, cue: "copyGiggle", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "tidefin",
              line: "story.ch3.opening.wait",
              left: 2,
              right: 63,
              top: 27,
              at: 4000,
            },
            {
              who: "tidefin",
              line: "story.ch3.opening.waiting",
              left: 2,
              right: 63,
              top: 46,
              at: 5000,
            },
          ],
          caption: "story.ch3.opening.place",
          captionAt: 2000,
        },
      ],
    },
    {
      // Panel 2 · close · eye level · 4 s: the last flame in sight.
      id: "last-flame",
      panels: [
        {
          backdrop: "gardens-wide-close",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: -2, zoom: 1.1 },
            ms: 2000,
          },
          props: [
            { picture: "gardens-lantern", spot: LANTERN },
            // It goes out with Reduce motion too: that is what they do here.
            {
              picture: "gardens-lantern-lit",
              spot: LANTERN,
              until: PHFF.at,
              over: PHFF.ms,
              always: true,
            },
            {
              picture: "gardens-flame",
              spot: { x: 47, bottom: 19.5, height: 8.5 },
              motion: { kind: "swing", at: PHFF.at },
              until: PHFF.at + 100,
              over: PHFF.ms - 100,
              always: true,
            },
          ],
          actors: [
            {
              who: "inkpurrCopy",
              pose: "idle",
              facing: "down",
              mood: "happy",
              noShadow: "a copy",
              beats: [{ at: PHFF.at - 280, pose: "skill0" }],
              spot: { x: 45.8, bottom: 47.4, height: 25 },
            },
            {
              who: "inkpurrCopy",
              pose: "idle",
              facing: "left",
              mood: "happy",
              noShadow: "a copy",
              spot: { x: 66, bottom: -13, height: 43 },
            },
            {
              who: "inkpurrCopy",
              pose: "idle",
              facing: "down",
              mood: "happy",
              noShadow: "a copy",
              spot: { x: 85.5, bottom: -13, height: 43 },
            },
            {
              // Over your shoulder: only the top of your head.
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: "cut off",
              spot: { x: 9, bottom: -84, height: 118 },
            },
          ],
          sounds: [
            {
              text: "phff",
              x: 56,
              bottom: 25,
              tilt: -7,
              size: "soft",
              at: PHFF.at,
              until: 2100,
            },
          ],
          cues: [
            { at: PHFF.at, cue: "puff" },
            { at: 1800, cue: "copyGiggle", volume: 0.8 },
            { at: 2500, cue: "copyGiggle", volume: 0.6, semitones: 3 },
            { at: 3200, cue: "copyGiggle", volume: 0.7, semitones: -3 },
          ],
          bubbles: [
            {
              who: "inkpurrCopy",
              from: 0,
              line: "story.ch3.opening.lightsOut",
              left: 10,
              right: 57,
              top: 4,
              at: 1800,
            },
            {
              who: "inkpurrCopy",
              from: 1,
              line: "story.ch3.opening.nobody",
              left: 56,
              right: 25,
              top: 30,
              at: 2500,
            },
            {
              who: "inkpurrCopy",
              from: 2,
              line: "story.ch3.opening.sees",
              left: 80,
              right: 2,
              top: 10,
              at: 3200,
            },
          ],
        },
      ],
    },
    {
      // Panel 3 · wide · low angle · 4 s: from behind a hedge.
      id: "boo",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 4000,
          shake: { at: 1400, strength: "light" },
          props: [
            { picture: "gardens-hedge", front: true, spot: HEDGE },
            {
              picture: "gardens-hedge-lit",
              front: true,
              spot: HEDGE,
              at: 500,
              over: 1000,
            },
          ],
          actors: [
            {
              who: "inkpurrCopy",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: "a copy",
              spot: { x: 7, bottom: 53, height: 20 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "down",
              mood: "focus",
              noShadow: "behind a thing",
              emptyHands: true,
              has: {
                picture: "gardens-held-lantern",
                x: 0,
                up: 2,
                width: 34,
              },
              // Not there before it leaps: its hem swings out under the hedge.
              comes: { at: 700, ms: 100 },
              begins: { up: -30 },
              legs: [{ at: 800, ms: 600, to: { up: 0 } }],
              beats: [{ at: 1400, pose: "skill0" }],
              moods: [{ at: 2300, mood: "happy" }],
              spot: { x: 36, bottom: 48, height: 39 },
            },
            {
              who: "inkpurrCopy",
              pose: "victory",
              facing: "right",
              mood: "happy",
              noShadow: "a copy",
              spot: { x: 20, bottom: 53, height: 20 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              beats: [{ at: 2000, pose: "blink" }],
              spot: { x: 83, bottom: 14, height: 45 },
            },
          ],
          sounds: [
            {
              text: { line: "story.ch3.opening.boo" },
              x: 7,
              bottom: 78,
              tilt: -8,
              size: "loud",
              at: 1400,
            },
          ],
          cues: [
            { at: 550, cue: "whoosh" },
            { at: 1400, cue: "boo" },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "quips.duskveil.boo",
              left: 41,
              right: 6,
              top: 2,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      // Panel 3a · your reply · over your shoulder.
      id: "well",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 1200,
          actors: [
            {
              who: "duskveil",
              pose: "idle",
              facing: "down",
              mood: "happy",
              spot: { x: 60, bottom: 10, height: 66 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: "cut off",
              spot: { x: 24, bottom: -62, height: 132 },
            },
          ],
        },
      ],
      replies: [
        { id: "terrifying", line: "story.ch3.opening.terrifying" },
        { id: "aww", line: "story.ch3.opening.aww" },
      ],
    },
    // Panel 3b · close · 3 s, by your reply.
    close(
      "terrifying",
      { mood: "happy", moods: [{ at: 1100, mood: "focus" }] },
      "story.ch3.opening.beingNice",
    ),
    close(
      "aww",
      { mood: "hurt", moods: [{ at: 1700, mood: "focus" }] },
      "story.ch3.opening.notAww",
    ),
  ],
};
