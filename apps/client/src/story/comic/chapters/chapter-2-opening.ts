/**
 * Chapter 2's opening comic, before its first stage (T1): panels 1 to 3b
 * of docs/story/chapter-2.md on claude/story-design (section 10,
 * "Opening", with their drawing and motion notes).
 */
import { ROW } from "../backdrops/shallows-ground";
import { HORIZON } from "../scenery/vale-frame";
import { humSoFar } from "../hum-so-far";
import { previously } from "../previously";
import {
  chapter2,
  ORDER_HELD_UP,
  ORDER_ON_CHEST,
  ORDER_UNDER_ARM,
} from "./chapter-2";
import { splashAt } from "./chapter-2-waters";
import { CHAPTER_1_ONE_NIGHT } from "./chapter-1-one-night";

/** When Tidefin has the order off you (3). */
const TAKEN_AT = 1350;
/** Where Tidefin stands on the boardwalk as it talks to you (3, 3a). */
const TIDEFIN_ON_DECK = { x: 60, bottom: ROW.dock, height: 37.5 } as const;

export const CHAPTER_2_OPENING = chapter2("opening", { before: "c2-t1" }, [
  // Before: the seven Keepers' lights, then the order in Pillarfoot's well.
  humSoFar({
    tuned: 1,
    lines: ["story.ch2.before.hum", "story.ch2.before.count"],
  }),
  previously(CHAPTER_1_ONE_NIGHT, "royal-order", {
    caption: "story.ch2.before.last",
    then: ["story.ch2.before.follow"],
    cue: "water",
    written: true,
    // It hangs from the frame's top, right where the narrator's lines are.
    without: "well-bucket",
  }),
  {
    // Panel 1 · establishing · eye level, from the ladder's top · 7.5 s.
    id: "flats",
    panels: [
      {
        backdrop: "shallows-wide",
        width: 1,
        ms: 7500,
        // From the Wreck across the Flats to Driftdock; the ladder's
        // head, nearest, slides most.
        camera: {
          from: { x: 5, y: 0, zoom: 1.11 },
          to: { x: -5, y: 0, zoom: 1.11 },
          ms: 3000,
        },
        actors: [
          {
            // It turns to watch the bubble go by.
            who: "you",
            pose: "idle",
            facing: "right",
            turns: [{ at: 3400, facing: "left" }],
            tag: true,
            moods: [{ at: 4500, mood: "listening" }],
            acts: [
              { does: "start", at: 3330 },
              { does: "listen", at: 4500 },
            ],
            has: ORDER_UNDER_ARM,
            spot: { x: 47, bottom: ROW.dock, height: 30 },
          },
          {
            // Past the boats on the roofs, across in front of you.
            who: "barnacleAdrift",
            pose: "sit",
            facing: "down",
            begins: { x: 90 },
            // (As it says hello, on its way.)
            stillComes: { at: 4000, ms: 300 },
            legs: [
              { at: 1500, ms: 3100, to: { x: 3 } },
              { at: 4600, ms: 2900, to: { x: 0 } },
            ],
            spot: { x: 24, bottom: ROW.dock + 5, height: 30 },
            floats: 4,
          },
        ],
        bubbles: [
          {
            who: "barnacleAdrift",
            line: "story.ch2.opening.holdOn",
            left: 4,
            right: 40,
            top: 24,
            at: 4300,
          },
        ],
        caption: "story.ch2.opening.place",
        captionAt: 1400,
      },
    ],
  },
  {
    // Nearer: why the sea is all over the place, over a cup of tea.
    id: "tea-bell",
    panels: [
      {
        backdrop: "shallows-low-tide",
        width: 1,
        ms: 5600,
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 5000,
        },
        actors: [
          {
            who: "you",
            pose: "idle",
            facing: "left",
            tag: true,
            mood: "listening",
            // Yes, tea at high tide; and then, a sea that is cross?
            acts: [
              { does: "listen" },
              { does: "nod", at: 1700 },
              { does: "think", at: 3700 },
            ],
            beats: [{ at: 3200, pose: "blink" }],
            has: ORDER_UNDER_ARM,
            spot: { x: 60, bottom: ROW.dock, height: 38 },
          },
          {
            who: "barnacleAdrift",
            pose: "sit",
            facing: "down",
            spot: { x: 33, bottom: ROW.dock + 5, height: 42 },
            floats: 5,
          },
        ],
        bubbles: [
          {
            who: "barnacleAdrift",
            line: "story.ch2.opening.teaTime",
            left: 4,
            right: 22,
            top: 4,
            at: 400,
          },
          {
            who: "barnacleAdrift",
            line: "story.ch2.opening.cross",
            left: 4,
            right: 22,
            top: 18,
            at: 3000,
          },
        ],
      },
    ],
  },
  {
    // What the ending rests on: the sea is trembling, too.
    id: "wobbling",
    panels: [
      {
        backdrop: "shallows-low-tide",
        width: 1,
        ms: 4200,
        cues: [{ at: 300, cue: "wobble" }],
        camera: {
          from: { x: 6, y: 0, zoom: 1.3 },
          to: { x: 6, y: 0, zoom: 1.34 },
          ms: 4000,
        },
        actors: [
          {
            who: "you",
            pose: "idle",
            facing: "left",
            moods: [
              { at: 500, mood: "worried" },
              { at: 1700, mood: "listening" },
            ],
            acts: [
              { does: "worry", at: 500 },
              { does: "listen", at: 2000 },
            ],
            gazes: [{ at: 500, gaze: "down" }, { at: 1700 }],
            has: ORDER_UNDER_ARM,
            spot: { x: 60, bottom: ROW.dock, height: 38 },
          },
          {
            // Its bubble shivers, and the tea with it.
            who: "barnacleAdrift",
            pose: "sit",
            facing: "down",
            legs: [
              { at: 400, ms: 160, to: { x: 1.2, up: 1 } },
              { at: 560, ms: 200, to: { x: -1.2, up: -0.5 } },
              { at: 760, ms: 200, to: { x: 0.9, up: 0.8 } },
              { at: 960, ms: 200, to: { x: -0.6, up: 0 } },
              { at: 1160, ms: 200, to: { x: 0 } },
            ],
            spot: { x: 33, bottom: ROW.dock + 5, height: 42 },
            floats: 5,
          },
        ],
        bubbles: [
          {
            who: "barnacleAdrift",
            line: "story.ch2.opening.wobbling",
            left: 38,
            right: 10,
            top: 6,
            at: 1500,
          },
        ],
      },
    ],
  },
  {
    // Panel 2 · wide · low angle · 4 s: the tide comes in at once.
    id: "decree",
    panels: [
      {
        backdrop: "shallows-surging",
        width: 1,
        ms: 4600,
        cues: [
          { at: 200, cue: "wave" },
          { at: 2400, cue: "corkPop" },
        ],
        // From the wave up to the idol.
        camera: {
          from: { x: 0, y: -4, zoom: 1.12 },
          to: { x: 0, y: 5, zoom: 1.12 },
          ms: 2400,
        },
        shake: { at: 700, strength: "light" },
        // One long wave nears from the horizon, behind the town.
        waters: [
          {
            of: "shallows-tide",
            layer: "far",
            x: 50,
            bottom: 0,
            lands: 100,
            at: 100,
            over: 300,
            grow: {
              from: { x: 1, y: 0.06 },
              about: { x: 50, y: HORIZON * 100 },
              at: 200,
              ms: 1700,
            },
          },
        ],
        actors: [
          {
            // Braced at the deck's edge: big eyes, not hurt.
            who: "you",
            pose: "idle",
            facing: "right",
            moods: [
              { at: 600, mood: "surprised" },
              { at: 2400, mood: "listening" },
            ],
            beats: [{ at: 600, pose: "hurt" }],
            acts: [
              { does: "start", at: 620 },
              { does: "listen", at: 2500 },
            ],
            noShadow: "cut off",
            has: ORDER_UNDER_ARM,
            spot: { x: 24, bottom: -12, height: 58 },
          },
        ],
        sounds: [
          {
            text: "FWOOOSH",
            x: 62,
            bottom: 26,
            tilt: -6,
            size: "loud",
            at: 700,
          },
          {
            text: "POP",
            x: 64,
            bottom: 80,
            tilt: 6,
            size: "soft",
            at: 2400,
            until: 2950,
          },
          {
            text: { line: "story.ch2.opening.decree" },
            x: 30,
            bottom: 60,
            tilt: -2,
            size: "loud",
            at: 3150,
          },
        ],
        bubbles: [
          {
            // The captain sat here a page ago: heard as the wave takes the tea.
            who: "barnacleAdrift",
            line: "story.ch2.opening.myTea",
            voice: "shout",
            offstage: "left",
            left: 2,
            right: 74,
            top: 6,
            at: 1100,
            until: 2900,
          },
        ],
      },
    ],
  },
  {
    // Panel 3 · medium close: Tidefin, out of the water, has the order from
    // under your arm before you know it, and holds the seal to the light.
    id: "tidefin",
    panels: [
      {
        backdrop: "shallows-flooded",
        width: 1,
        ms: 6200,
        cues: [{ at: 50, cue: "splash" }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: -2, y: 0, zoom: 1.08 },
          ms: 1900,
        },
        shake: { at: 620, strength: "light" },
        waters: [splashAt({ x: 72, bottom: 24, size: 0.75 }, 20, {})],
        actors: [
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [
              { at: 300, mood: "listening" },
              { at: 2700, mood: "listening" },
            ],
            // Its order is gone from under its arm.
            acts: [
              { does: "start", at: TAKEN_AT + 150 },
              { does: "listen", at: 2700 },
              { does: "nod", at: 5300 },
            ],
            has: { ...ORDER_UNDER_ARM, until: TAKEN_AT },
            spot: { x: 26, bottom: ROW.dock, height: 38 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "left",
            begins: { x: 13, up: -14 },
            legs: [
              { at: 120, ms: 500, to: { x: 0, up: 0 }, leap: 22 },
              { at: 850, ms: 450, to: { x: -21 }, gait: "run" },
              { at: 1700, ms: 600, to: { x: 0 }, gait: "run" },
            ],
            turns: [
              { at: 1700, facing: "right" },
              { at: 2300, facing: "down" },
            ],
            // It talks to the reader's side, its eyes on you: side on, its
            // free paw would be behind the order.
            gazes: [{ at: 2230, gaze: "left" }],
            mood: "happy",
            moods: [{ at: 2230, mood: "normal" }],
            // A paw for the seal; then the Keeper's name, chin up.
            acts: [
              { does: "explain", at: 2700, until: 4300, paw: "left" },
              { does: "hips", at: 4500, paw: "left" },
            ],
            comes: { at: 80, ms: 140 },
            has: { ...ORDER_HELD_UP, from: TAKEN_AT },
            spot: TIDEFIN_ON_DECK,
          },
        ],
        sounds: [
          {
            text: "SPLOOSH",
            x: 68,
            bottom: 62,
            tilt: 7,
            size: "loud",
            at: 200,
            until: 2300,
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.opening.sameSeal",
            left: 30,
            right: 34,
            top: 4,
            at: 2400,
          },
          {
            who: "tidefin",
            line: "story.ch2.opening.keeper",
            left: 42,
            right: 6,
            top: 22,
            at: 4400,
          },
        ],
      },
    ],
  },
  {
    // …and what that means for the sea. It looks out to the idol as it says
    // so; it is not asking for help.
    id: "sulks",
    panels: [
      {
        backdrop: "shallows-flooded",
        width: 1,
        ms: 5600,
        camera: {
          from: { x: 5, y: 0, zoom: 1.1 },
          to: { x: 0, y: -1, zoom: 1.12 },
          ms: 3000,
        },
        actors: [
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            moods: [{ at: 3700, mood: "listening" }],
            acts: [
              { does: "listen", at: 1300 },
              { does: "think", at: 4300 },
            ],
            spot: { x: 21, bottom: ROW.dock, height: 36 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            turns: [{ at: 3500, facing: "down" }],
            gazes: [{ at: 3430, gaze: "left" }],
            mood: "worried",
            moods: [{ at: 3430, mood: "determined" }],
            // Out there, the idol; then round to you: its own job.
            acts: [
              { does: "worry", at: 500, until: 3300 },
              { does: "hips", at: 3700, paw: "left" },
            ],
            has: ORDER_ON_CHEST,
            spot: { x: 40, bottom: ROW.dock, height: 36.5 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.opening.sulks",
            left: 27,
            right: 34,
            top: 4,
            at: 500,
          },
          {
            who: "tidefin",
            line: "story.ch2.opening.alone",
            left: 44,
            right: 20,
            top: 20,
            at: 3600,
          },
        ],
      },
    ],
  },
  {
    // Panel 3a · medium, over your shoulder · waits for your reply.
    id: "reply",
    panels: [
      {
        backdrop: "shallows-flooded",
        width: 1,
        ms: 3400,
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.05 },
          ms: 3000,
        },
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "down",
            gaze: "left",
            moods: [{ at: 2400, mood: "keen" }],
            // Come along, then; and: come on.
            acts: [
              { does: "explain", at: 350, until: 2000, paw: "left" },
              { does: "offer", at: 2500, paw: "left" },
            ],
            has: ORDER_ON_CHEST,
            spot: { ...TIDEFIN_ON_DECK, x: 62 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "up",
            noShadow: "cut off",
            spot: { x: 22, bottom: -34, height: 92 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.opening.keepUpWithMe",
            left: 26,
            right: 40,
            top: 7,
            at: 300,
          },
          {
            who: "tidefin",
            line: "quips.tidefin.duel",
            left: 56,
            right: 4,
            top: 22,
            at: 2400,
          },
        ],
      },
    ],
    replies: [
      { id: "related", line: "story.ch2.opening.related" },
      { id: "fast", line: "story.ch2.opening.fast" },
    ],
  },
  {
    // Panel 3b · close · 3 s, only after "Are you two related?": the
    // smile stuck in place, a look at the idol and back.
    id: "related",
    after: "related",
    panels: [
      {
        backdrop: "shallows-flooded-close",
        width: 1,
        ms: 3400,
        camera: {
          from: { x: 0, y: 0, zoom: 1.04 },
          to: { x: 0, y: 0, zoom: 1.04 },
          ms: 3000,
        },
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "down",
            turns: [
              { at: 1500, facing: "right" },
              { at: 2150, facing: "down" },
            ],
            // The smile stays stuck in place.
            moods: [
              { at: 300, mood: "proud" },
              { at: 2080, mood: "ashamed" },
            ],
            gazes: [{ at: 1430, gaze: "right" }, { at: 2080 }],
            acts: [
              { does: "proud", at: 300 },
              { does: "shy", at: 2200 },
            ],
            noShadow: "cut off",
            spot: { x: 27, bottom: -34, height: 92 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.opening.notRelated",
            left: 12,
            right: 5,
            top: 8,
            at: 400,
          },
          {
            who: "tidefin",
            line: "story.ch2.opening.mightBe",
            left: 12,
            right: 5,
            top: 22,
            at: 2300,
          },
        ],
      },
    ],
  },
]);
