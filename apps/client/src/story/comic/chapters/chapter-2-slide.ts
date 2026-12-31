/** Chapter 2 after its third stage (T3): panel 6, the tea-time flood. */
import { wearing } from "./wearing";
import { ROW } from "../backdrops/shallows-ground";
import type { ComicActor } from "../comic-types";
import { chapter2 } from "./chapter-2";

/** Its foot is behind everybody's (it is painted a little above its box's).
 *  Where the wave stands when Glacelle stops it, and the slide it leaves. */
export const WAVE_AT = { x: 73, bottom: 13, height: 64 } as const;
const FREEZES_AT = 1100;
/** Where the camera rests on the slide: the next page starts there. */
const AT_THE_SLIDE = { x: -3, y: 1, zoom: 1.08 } as const;

/** Those who saw it freeze, in a row before it. */
const WATCHING: ComicActor[] = [
  {
    who: "puddle",
    pose: "idle",
    facing: "right",
    spot: { x: 12, bottom: ROW.wreck, height: 19 },
  },
  {
    who: "snowball",
    pose: "idle",
    facing: "right",
    spot: { x: 21, bottom: ROW.wreck, height: 19 },
  },
];
const FLURRY: ComicActor = {
  who: "flurry",
  pose: "idle",
  facing: "right",
  mood: "normal",
  spot: { x: 28, bottom: ROW.wreck, height: 23 },
};
const GLACELLE: ComicActor = {
  who: "glacelle",
  pose: "idle",
  facing: "left",
  mood: "happy",
  spot: { x: 43, bottom: ROW.wreck, height: 40 },
};

export const CHAPTER_2_SLIDE = chapter2("slide", { after: "c2-t3" }, [
  {
    // Panel 6 · wide · low angle · 4.5 s.
    id: "made-a-slide",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 4400,
        cues: [
          { at: 100, cue: "wave" },
          { at: FREEZES_AT, cue: "iceCrack" },
        ],
        // Up along the slide.
        camera: {
          from: { x: 0, y: -4, zoom: 1.1 },
          to: AT_THE_SLIDE,
          ms: 3000,
        },
        shake: { at: FREEZES_AT, strength: "light" },
        props: [
          {
            picture: "shallows-wave",
            spot: WAVE_AT,
            slide: { from: { x: 60, y: 0 }, at: 0, ms: FREEZES_AT },
            until: FREEZES_AT + 500,
            over: 500,
            // Water first, then a slide: with Reduce motion too.
            always: true,
          },
          // The same wave, gone to ice where it stands.
          {
            picture: "shallows-slide",
            spot: WAVE_AT,
            at: FREEZES_AT,
            over: 800,
            always: true,
          },
        ],
        actors: [
          ...WATCHING,
          FLURRY,
          {
            ...GLACELLE,
            facing: "right",
            beats: [{ at: 700, pose: "skill1" }],
            turns: [{ at: 2300, facing: "left" }],
            mood: "determined",
            moods: [{ at: 2200, mood: "gentle" }],
          },
        ],
        sounds: [
          {
            text: "KRRRIK",
            x: 72,
            bottom: 62,
            tilt: -7,
            size: "loud",
            at: FREEZES_AT,
          },
        ],
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.slide.madeASlide",
            left: 22,
            right: 42,
            top: 14,
            at: 2300,
          },
        ],
      },
    ],
  },
  {
    // The same panel, a breath later: its first two customers. On a page of
    // its own, so that each language reads "Oops" before "AGAIN!".
    id: "again",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 4000,
        cues: [{ at: 750, cue: "cheer" }],
        // A little closer to them.
        camera: {
          from: AT_THE_SLIDE,
          to: { x: 4, y: 1, zoom: 1.16 },
          ms: 2600,
        },
        props: [{ picture: "shallows-slide", spot: WAVE_AT }],
        actors: [
          ...WATCHING,
          {
            ...FLURRY,
            moods: [{ at: 650, mood: "happy" }],
            holds: [
              { at: 650, pose: "victory" },
              { at: 3650, pose: "idle" },
            ],
          },
          { ...GLACELLE, mood: "gentle" },
        ],
        sounds: [
          {
            text: "mm~",
            // From Flurry's mouth, off every face.
            x: 31,
            bottom: 13,
            tilt: -6,
            size: "soft",
            at: 1500,
            drift: true,
          },
        ],
        bubbles: [
          {
            who: "flurry",
            line: "story.ch2.slide.again",
            voice: "shout",
            left: 14,
            right: 58,
            top: 24,
            at: 750,
          },
          {
            who: "glacelle",
            line: "quips.glacelle.summerRumor",
            // (Past its ears.)
            left: 52,
            right: 12,
            top: 4,
            at: 2000,
          },
        ],
      },
    ],
  },
]);

/** Before T4, the queue: Flurry, you, and the referee, small and crowned. */
const PUDDLE: ComicActor = {
  who: "puddle",
  pose: "idle",
  facing: "right",
  spot: { x: 40, bottom: ROW.wreck, height: 23 },
};
const IN_THE_QUEUE: ComicActor[] = [
  {
    who: "flurry",
    pose: "idle",
    facing: "right",
    mood: "happy",
    spot: { x: 10, bottom: ROW.wreck, height: 22 },
  },
  {
    who: "you",
    pose: "idle",
    facing: "right",
    tag: true,
    spot: { x: 22, bottom: ROW.wreck, height: 33 },
  },
];
/** In front of its slide, on its feet: nobody past. (Its victory's end is a
 *  dancer's pose, up in the air.) */
const NOBODY_PAST: ComicActor = {
  who: "glacelle",
  pose: "idle",
  facing: "left",
  mood: "focus",
  spot: { x: 60, bottom: ROW.wreck, height: 40 },
};
/** Where the camera rests on the queue, on both its pages. */
const AT_THE_QUEUE = { x: -3, y: 0, zoom: 1.08 } as const;

/** Before T4: who goes down it first. */
export const CHAPTER_2_RULES = chapter2("rules", { before: "c2-t4" }, [
  {
    // T4, a match everybody is in on.
    id: "i-go-first",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 2600,
        cues: [{ at: 300, cue: "iceSettle", volume: 0.6 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.04 },
          to: AT_THE_QUEUE,
          ms: 2400,
        },
        props: [{ picture: "shallows-slide", spot: WAVE_AT }],
        actors: [
          ...IN_THE_QUEUE,
          PUDDLE,
          { ...NOBODY_PAST, mood: "determined" },
        ],
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.slide.iGoFirst",
            left: 40,
            right: 4,
            top: 10,
            at: 500,
          },
        ],
      },
    ],
  },
  {
    // The referee is not to be argued with; and Glacelle does not.
    id: "the-rules",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 4200,
        camera: { from: AT_THE_QUEUE, to: AT_THE_QUEUE, ms: 1000 },
        props: [{ picture: "shallows-slide", spot: WAVE_AT }],
        actors: [
          ...wearing(IN_THE_QUEUE, {
            you: { mood: "normal", moods: [{ at: 2700, mood: "gentle" }] },
          }),
          {
            ...PUDDLE,
            holds: [
              { at: 300, pose: "wave" },
              { at: 2400, pose: "idle" },
            ],
          },
          {
            ...NOBODY_PAST,
            mood: "determined",
            moods: [
              { at: 500, mood: "listening" },
              { at: 2500, mood: "normal" },
            ],
            beats: [{ at: 2600, pose: "blink" }],
          },
        ],
        bubbles: [
          {
            who: "puddle",
            line: "story.ch2.slide.rules",
            left: 14,
            right: 42,
            top: 12,
            at: 300,
          },
          {
            who: "glacelle",
            line: "story.ch2.slide.acceptable",
            left: 56,
            right: 12,
            top: 18,
            at: 2700,
          },
        ],
      },
    ],
  },
  {
    // One more in the queue, and nobody asked it: the fight's third.
    id: "one-more-in-line",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 5000,
        cues: [
          { at: 300, cue: "chime", volume: 0.6 },
          { at: 500, cue: "wetSteps", volume: 0.6 },
        ],
        camera: {
          from: { x: 4, y: 0, zoom: 1.08 },
          to: { x: 4, y: 0, zoom: 1.1 },
          ms: 3600,
        },
        props: [{ picture: "shallows-slide", spot: WAVE_AT }],
        actors: [
          {
            who: "pangrove",
            pose: "idle",
            facing: "right",
            echo: true,
            mood: "happy",
            begins: { x: -30 },
            legs: [{ at: 300, ms: 1700, to: { x: 0 }, gait: "walk" }],
            spot: { x: 11, bottom: ROW.wreck, height: 32 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [{ at: 1900, mood: "listening" }],
            turns: [{ at: 1900, facing: "left" }],
            spot: { x: 27, bottom: ROW.wreck, height: 33 },
          },
          {
            who: "puddle",
            pose: "idle",
            facing: "left",
            holds: [
              { at: 2100, pose: "wave" },
              { at: 4200, pose: "idle" },
            ],
            spot: { x: 44, bottom: ROW.wreck, height: 23 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            mood: "normal",
            beats: [{ at: 3600, pose: "blink" }],
            spot: { x: 60, bottom: ROW.wreck, height: 40 },
          },
        ],
        bubbles: [
          {
            who: "puddle",
            line: "story.ch2.slide.pangroveToo",
            left: 26,
            right: 34,
            top: 10,
            at: 2000,
          },
        ],
      },
    ],
  },
]);
