/**
 * Chapter 6 after the Echo Captain (T7): panel 10 of docs/story/chapter-6.md
 * on claude/story-design. Cindrake watched a proper tussle; Pyranda knows
 * that laugh, and what nobody asks.
 */
import type { Comic, ComicActor } from "../comic-types";

/** The three of them on the Terrace stair, as both pages see them. */
const CINDRAKE: ComicActor = {
  who: "cindrake",
  pose: "sit",
  facing: "right",
  mood: "happy",
  on: "the stair",
  spot: { x: 26, bottom: 15.3, height: 36 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  on: "the stair",
  spot: { x: 48, bottom: 15.3, height: 36 },
};
const PYRANDA: ComicActor = {
  who: "pyranda",
  pose: "sit",
  facing: "right",
  mood: "focus",
  on: "the stair",
  spot: { x: 70, bottom: 15.3, height: 36 },
};

export const CHAPTER_6_STEPS: Comic = {
  id: "ch6.steps",
  place: { after: "c6-t7" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.steps.title",
  pages: [
    {
      // Panel 10 · medium · eye level: first on Cindrake…
      id: "proper-tussle",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: 5, y: -3, zoom: 1.12 },
            to: { x: 6, y: -4, zoom: 1.16 },
            ms: 3400,
          },
          props: [
            {
              // The last of the Echo Captain.
              picture: "high-steps-bubble",
              spot: { x: 11, bottom: 14, height: 40 },
              until: 300,
              over: 900,
            },
          ],
          actors: [CINDRAKE, YOU, PYRANDA],
          cues: [
            { at: 300, cue: "blip" },
            { at: 700, cue: "rockWind", volume: 0.7 },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.properTussle",
              left: 5,
              right: 46,
              top: 2,
              at: 600,
            },
            {
              who: "cindrake",
              line: "story.ch6.steps.lookGood",
              left: 5,
              right: 46,
              top: 20,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // …then on Pyranda, looking up at the small light.
      id: "that-laugh",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 0, y: -3, zoom: 1.12 },
            to: { x: -8, y: -4, zoom: 1.16 },
            ms: 1600,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              edged: true,
              on: "the air",
              noShadow: "in the air",
              spot: { x: 92, bottom: 70, height: 10 },
            },
            CINDRAKE,
            YOU,
            PYRANDA,
          ],
          sounds: [
            {
              text: "hah-hah-hah",
              x: 74,
              bottom: 84,
              tilt: 6,
              size: "soft",
              at: 100,
              until: 2000,
            },
          ],
          cues: [{ at: 100, cue: "cackleFar", volume: 0.5 }],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.soSmug",
              left: 3,
              right: 66,
              top: 5,
              at: 900,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.notSmug",
              left: 34,
              right: 14,
              top: 1,
              at: 2300,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.nobodyAsks",
              left: 34,
              right: 14,
              top: 17,
              at: 4000,
            },
          ],
        },
      ],
    },
    {
      // The question, after a beat. The plan turns: ask first.
      id: "so-we-ask",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: -3, zoom: 1.2 },
            to: { x: 0, y: -4, zoom: 1.26 },
            ms: 5600,
          },
          actors: [
            {
              who: "cindrake",
              pose: "sit",
              facing: "right",
              mood: "focus",
              moods: [
                { at: 3300, mood: "normal" },
                { at: 4800, mood: "happy" },
              ],
              on: "the stair",
              spot: { x: 34, bottom: 15.3, height: 37 },
            },
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "focus",
              on: "the stair",
              spot: { x: 64, bottom: 15.3, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.asksWhat",
              left: 6,
              right: 58,
              top: 8,
              at: 1000,
            },
            {
              who: "pyranda",
              line: "story.ch6.steps.ifYoureOkay",
              left: 56,
              right: 8,
              top: 8,
              at: 2200,
            },
          ],
        },
      ],
    },
    {
      // The plan turns: ask first.
      id: "ask-first",
      panels: [
        {
          backdrop: "high-steps-stair",
          width: 1,
          ms: 3800,
          camera: {
            from: { x: 0, y: -2, zoom: 1.12 },
            to: { x: 0, y: -3, zoom: 1.18 },
            ms: 3800,
          },
          actors: [
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "normal",
              moods: [{ at: 2000, mood: "happy" }],
              on: "the stair",
              spot: { x: 36, bottom: 15.3, height: 39 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              on: "the stair",
              spot: { x: 62, bottom: 15.3, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.steps.weAskFirst",
              left: 16,
              right: 30,
              top: 6,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
