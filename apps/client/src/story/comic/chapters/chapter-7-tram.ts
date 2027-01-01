/**
 * Chapter 7 after stage 4: the tram gets its power back, with its driver
 * still stuck to it. It brings two old friends, something in its rail stops
 * humming, and one of them asks what you know.
 */
import type { Comic, ComicActor } from "../comic-types";

/** Down from the roof with you, and behind you as long as the tram stands
 *  whole in the picture. */
const BEHIND_YOU: ComicActor[] = [
  {
    who: "voltkit",
    pose: "idle",
    facing: "right",
    spot: { x: 19, bottom: 14, height: 30 },
  },
  {
    who: "coilemur",
    pose: "idle",
    facing: "right",
    spot: { x: 10.5, bottom: 14, height: 34 },
  },
];

export const CHAPTER_7_TRAM: Comic = {
  id: "ch7.tram",
  place: { after: "c7-t4" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.tram.title",
  pages: [
    {
      // Its pole snaps onto the wire; its lamps come up under Old Ampere, who
      // is held by the crown to the iron foot of the pole.
      id: "back-on-the-wire",
      panels: [
        {
          backdrop: "coilworks-tram-roof",
          width: 1,
          ms: 3600,
          cues: [
            { at: 200, cue: "static", volume: 0.7 },
            { at: 1150, cue: "onTheWire" },
            { at: 1900, cue: "tramBell", volume: 0.7 },
          ],
          shake: { at: 1200, strength: "light" },
          props: [
            {
              picture: "shell-rest",
              spot: { x: 59.2, bottom: 13, height: 5.6 },
            },
            {
              picture: "crown-grip",
              spot: { x: 67.4, bottom: 16.6, height: 12 },
              front: true,
            },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 13, bottom: 16, height: 31.7 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              spot: { x: 32.5, bottom: 16, height: 31.7 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "focus",
              moods: [{ at: 1300, mood: "happy" }],
              spot: { x: 24, bottom: 16, height: 28 },
            },
            {
              who: "ampere",
              pose: "idle",
              facing: "left",
              tilt: 160,
              floats: 2.5,
              spot: { x: 61.2, bottom: 16, height: 26 },
            },
          ],
          bubbles: [
            {
              who: "ampere",
              line: "story.ch7.tram.allAboard",
              left: 40,
              right: 12,
              top: 10,
              at: 1800,
            },
          ],
        },
      ],
    },
    {
      // Closer, on the two who can't be hurried.
      id: "never-late",
      panels: [
        {
          backdrop: "coilworks-tram-roof",
          width: 1,
          ms: 4200,
          cues: [
            { at: 100, cue: "current", volume: 0.5 },
            { at: 2000, cue: "buzz", volume: 0.3 },
          ],
          camera: {
            from: { x: 2, y: 0, zoom: 1.04 },
            to: { x: 4, y: 0, zoom: 1.09 },
            ms: 4200,
          },
          props: [
            {
              picture: "shell-rest",
              spot: { x: 59.2, bottom: 13, height: 5.6 },
            },
            {
              picture: "crown-grip",
              spot: { x: 67.4, bottom: 16.6, height: 12 },
              front: true,
            },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              spot: { x: 13, bottom: 16, height: 31.7 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              spot: { x: 32.5, bottom: 16, height: 31.7 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 24, bottom: 16, height: 28 },
            },
            {
              who: "ampere",
              pose: "idle",
              facing: "left",
              tilt: 160,
              floats: 2.5,
              spot: { x: 61.2, bottom: 16, height: 26 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.tram.weeksLate",
              left: 3,
              right: 60,
              top: 10,
              at: 500,
            },
            {
              who: "ampere",
              line: "story.ch7.tram.neverLate",
              left: 44,
              right: 3,
              top: 10,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // An empty rail that hums, then the tram.
      id: "arrives",
      panels: [
        {
          backdrop: "coilworks-stop",
          width: 1,
          ms: 5000,
          cues: [
            { at: 300, cue: "mm" },
            { at: 1200, cue: "tramBell" },
          ],
          shake: { at: 1900, strength: "light" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.03 },
            at: 900,
            ms: 1200,
          },
          props: [
            {
              picture: "coilworks-tram",
              spot: { x: 60, bottom: 17, height: 52 },
              motion: { kind: "arrive", at: 1100 },
            },
          ],
          actors: [
            ...BEHIND_YOU,
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 29.5, bottom: 14, height: 34 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              rise: { at: 2200, ms: 300 },
              spot: { x: 52, bottom: 14, height: 34 },
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              rise: { at: 2500, ms: 300 },
              spot: { x: 72, bottom: 14, height: 34 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 36,
              bottom: 5,
              tilt: -4,
              size: "soft",
              at: 300,
              drift: true,
            },
            {
              text: "ding-ding",
              x: 78,
              bottom: 74,
              tilt: 5,
              size: "soft",
              at: 1200,
              until: 2300,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch7.tram.fastest",
              left: 14,
              right: 46,
              top: 8,
              at: 2700,
            },
            {
              who: "tidefin",
              line: "story.ch7.tram.aSnail",
              left: 57,
              right: 3,
              top: 8,
              at: 4100,
            },
          ],
        },
      ],
    },
    {
      // Why they are here, and whom they asked.
      id: "why-they-came",
      panels: [
        {
          backdrop: "coilworks-stop",
          width: 1,
          ms: 5600,
          cues: [{ at: 200, cue: "rain", volume: 0.35 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 5600,
          },
          props: [
            {
              picture: "coilworks-tram",
              spot: { x: 60, bottom: 17, height: 52 },
            },
          ],
          actors: [
            ...BEHIND_YOU,
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 29.5, bottom: 14, height: 34 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 52, bottom: 14, height: 34 },
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 72, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch7.tram.gettingWorse",
              left: 8,
              right: 46,
              top: 8,
              at: 500,
            },
            {
              who: "tidefin",
              line: "story.ch7.tram.everyGardener",
              left: 57,
              right: 3,
              top: 8,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // The gardener they didn't wake: chapter 7 never says which one.
      id: "asleep",
      panels: [
        {
          backdrop: "coilworks-stop",
          width: 1,
          ms: 6400,
          cues: [{ at: 200, cue: "rain", volume: 0.35 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 6400,
          },
          props: [
            {
              picture: "coilworks-tram",
              spot: { x: 60, bottom: 17, height: 52 },
            },
          ],
          actors: [
            ...BEHIND_YOU,
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 29.5, bottom: 14, height: 34 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "normal",
              moods: [{ at: 500, mood: "happy" }],
              spot: { x: 52, bottom: 14, height: 34 },
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              mood: "normal",
              moods: [{ at: 2700, mood: "happy" }],
              spot: { x: 72, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch7.tram.oneAsleep",
              left: 8,
              right: 46,
              top: 8,
              at: 500,
            },
            {
              who: "tidefin",
              line: "story.ch7.tram.lastKeeper",
              left: 57,
              right: 3,
              top: 8,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // The rail again, and it is cut off. Nobody looks down.
      id: "find-it",
      panels: [
        {
          backdrop: "coilworks-stop",
          width: 1,
          ms: 3600,
          cues: [{ at: 300, cue: "mm", cutAfter: 350 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.12 },
            ms: 3600,
          },
          props: [
            {
              picture: "coilworks-tram",
              spot: { x: 60, bottom: 17, height: 52 },
            },
          ],
          actors: [
            ...BEHIND_YOU,
            {
              who: "you",
              pose: "idle",
              facing: "right",
              spot: { x: 29.5, bottom: 14, height: 34 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              moods: [{ at: 600, mood: "focus" }],
              spot: { x: 52, bottom: 14, height: 34 },
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              spot: { x: 72, bottom: 14, height: 34 },
            },
          ],
          sounds: [
            {
              text: "m",
              x: 37,
              bottom: 5,
              tilt: -4,
              size: "soft",
              at: 300,
              until: 750,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch7.tram.findIt",
              left: 14,
              right: 24,
              top: 8,
              at: 650,
            },
          ],
        },
      ],
    },
    {
      // The rail by itself: its hum dies away, seen and heard at once, and
      // then only rain. No words.
      id: "rail",
      panels: [
        {
          backdrop: "coilworks-rail-close",
          width: 1,
          ms: 2600,
          cues: [
            { at: 400, cue: "mm", cutAfter: 700, fadeOut: 400 },
            { at: 1500, cue: "rain", volume: 0.35 },
          ],
          sounds: [
            {
              text: "mm~",
              x: 41,
              bottom: 13,
              tilt: -4,
              size: "soft",
              at: 400,
              until: 1100,
            },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 2600,
          },
          actors: [],
        },
      ],
    },
    {
      // Over your shoulder, and the question you have an answer to.
      id: "secret",
      panels: [
        {
          backdrop: "coilworks-stop",
          width: 1,
          ms: 1800,
          camera: {
            from: { x: 0, y: -13, zoom: 1.28 },
            to: { x: 0, y: -13.5, zoom: 1.3 },
            ms: 1800,
          },
          props: [
            {
              picture: "coilworks-tram",
              spot: { x: 80, bottom: 17, height: 52 },
            },
          ],
          actors: [
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              mood: "normal",
              tilt: -7,
              spot: { x: 57.5, bottom: 18.2, height: 29.4 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 34.5, bottom: 13, height: 35.1 },
            },
          ],
          bubbles: [
            {
              who: "tidefin",
              line: "story.ch7.tram.nobodyKnows",
              left: 36,
              right: 3,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
      replies: [
        { id: "twinsFirst", line: "story.ch7.tram.twinsFirst" },
        { id: "lookATram", line: "story.ch7.tram.lookATram" },
      ],
    },
    {
      // It lets you off.
      id: "being-weird",
      panels: [
        {
          backdrop: "coilworks-stop",
          width: 1,
          ms: 2400,
          camera: {
            from: { x: 0, y: -13.5, zoom: 1.3 },
            to: { x: -6, y: -14, zoom: 1.42 },
            ms: 1200,
          },
          props: [
            {
              picture: "coilworks-tram",
              spot: { x: 80, bottom: 17, height: 52 },
            },
          ],
          actors: [
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 1300, mood: "happy" }],
              spot: { x: 57.5, bottom: 18.2, height: 29.4 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              spot: { x: 34.5, bottom: 13, height: 35.1 },
            },
          ],
          bubbles: [
            {
              who: "tidefin",
              line: "story.ch7.tram.beingWeird",
              left: 36,
              right: 3,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
    },
  ],
};
