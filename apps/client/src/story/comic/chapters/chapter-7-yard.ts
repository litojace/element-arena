/**
 * Chapter 7 after stage 5: Voltkit had two free minutes, and comes back.
 * Then a small hero on a lamp post, the game the Twins used to play here, and
 * the last switch before the Ring.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_YARD: Comic = {
  id: "ch7.yard",
  place: { after: "c7-t5" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.yard.title",
  pages: [
    {
      // The mark over it goes out, and the tail has it again.
      id: "two-minutes",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 3800,
          cues: [
            { at: 500, cue: "whoosh", volume: 0.7 },
            { at: 1200, cue: "clang" },
            { at: 1500, cue: "rain", volume: 0.8 },
          ],
          shake: { at: 1200, strength: "light" },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 34, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 1500, mood: "normal" }],
              spot: { x: 56, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "happy",
              moods: [
                { at: 1200, mood: "dizzy" },
                { at: 1800, mood: "normal" },
              ],
              walkIn: { from: 42, at: 350, ms: 850, how: "run" },
              spot: { x: 65.2, bottom: 14, height: 30 },
            },
          ],
          sounds: [
            {
              text: "THWACK",
              x: 74,
              bottom: 40,
              tilt: -8,
              size: "loud",
              at: 1200,
              until: 1900,
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.yard.free",
              left: 46,
              right: 3,
              top: 8,
              at: 1900,
            },
          ],
        },
      ],
    },
    {
      // The question, and its answer.
      id: "shush",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 3400,
          camera: {
            from: { x: -14, y: 4, zoom: 1.5 },
            to: { x: -15, y: 4, zoom: 1.54 },
            ms: 3400,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              spot: { x: 56, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "normal",
              moods: [{ at: 1900, mood: "happy" }],
              spot: { x: 65.2, bottom: 14, height: 30 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.yard.likeIt",
              left: 12,
              right: 52,
              top: 8,
              at: 500,
            },
            {
              who: "voltkit",
              line: "story.ch7.yard.shush",
              left: 54,
              right: 6,
              top: 14,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // Held to the lamp's post by the clasp of its cape, and very brave.
      id: "superpup",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 5400,
          cues: [
            { at: 200, cue: "buzz", volume: 0.4 },
            { at: 500, cue: "rain", volume: 0.5 },
          ],
          camera: {
            from: { x: -21, y: -8.5, zoom: 1.45 },
            to: { x: -24, y: -10.5, zoom: 1.52 },
            ms: 5400,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 47, bottom: 22, height: 30 },
            },
            {
              who: "superpup",
              pose: "idle",
              facing: "left",
              layer: "mid",
              floats: 4,
              tilt: 8,
              spot: { x: 71.6, bottom: 28, height: 14.5 },
            },
          ],
          bubbles: [
            {
              who: "superpup",
              line: "story.ch7.yard.guarding",
              left: 4,
              right: 32,
              top: 10,
              at: 600,
            },
            {
              who: "superpup",
              line: "story.ch7.yard.theirGame",
              left: 4,
              right: 32,
              top: 30,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // What it saw from here, on evenings before the storm.
      id: "catch",
      panels: [
        {
          backdrop: "magnet-yard-evening",
          width: 1,
          ms: 6800,
          cues: [
            { at: 300, cue: "breeze", volume: 0.5 },
            { at: 900, cue: "sparkThrow" },
            { at: 1850, cue: "sparkCatch" },
          ],
          props: [
            { picture: "fizz-shade", spot: { x: 51.4, bottom: 0, height: 18 } },
            {
              picture: "crackle-shade",
              spot: { x: 75.5, bottom: 0, height: 18 },
            },
            {
              picture: "lightning-ball",
              spot: { x: 62, bottom: 40, height: 21 },
              slide: { from: { x: -6, y: -6 }, at: 900, ms: 1000, asLeg: true },
            },
          ],
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "happy",
              on: "the air",
              noShadow: "hanging",
              spot: { x: 60, bottom: 26, height: 7, width: 24, inset: 9.5 },
            },
            {
              who: "fizz",
              pose: "idle",
              facing: "right",
              mood: "happy",
              on: "the air",
              noShadow: "painted",
              grips: 1,
              spot: { x: 48, bottom: 18, height: 30 },
            },
            {
              who: "crackle",
              pose: "idle",
              facing: "left",
              mood: "happy",
              on: "the air",
              noShadow: "painted",
              grips: -1,
              spot: { x: 72, bottom: 18, height: 30 },
            },
            {
              who: "superpup",
              pose: "idle",
              facing: "right",
              mood: "happy",
              // They haven't since the Hum slipped.
              moods: [{ at: 3600, mood: "normal" }],
              spot: { x: 15, bottom: 14, height: 24 },
            },
          ],
          bubbles: [
            {
              who: "superpup",
              line: "story.ch7.yard.playedCatch",
              left: 3,
              right: 34,
              top: 8,
              at: 700,
            },
            {
              who: "superpup",
              line: "story.ch7.yard.justInCase",
              left: 3,
              right: 34,
              top: 28,
              at: 3600,
            },
          ],
        },
      ],
    },
    {
      // Past the far gate: a dark stair, its lever, and who is holding it.
      id: "last-switch",
      panels: [
        {
          backdrop: "yard-gate",
          width: 1,
          ms: 5200,
          cues: [
            { at: 300, cue: "rain", volume: 0.6 },
            { at: 900, cue: "grumble", volume: 0.4 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 5200,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 70.8, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              spot: { x: 80.3, bottom: 14, height: 30 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 91, bottom: 14, height: 34 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              mood: "focus",
              echo: true,
              spot: { x: 17, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "focus",
              echo: true,
              spot: { x: 45, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.yard.thatLever",
              left: 3,
              right: 32,
              top: 8,
              at: 500,
            },
            {
              who: "coilemur",
              line: "story.ch7.yard.sameTime",
              left: 3,
              right: 32,
              top: 28,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // Closer, on who will be at the other end of the tail.
      id: "right-here",
      panels: [
        {
          backdrop: "yard-gate",
          width: 1,
          ms: 2600,
          cues: [{ at: 200, cue: "rain", volume: 0.5 }],
          camera: {
            from: { x: -22, y: 4, zoom: 1.46 },
            to: { x: -24, y: 4, zoom: 1.52 },
            ms: 2600,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 70.8, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 80.3, bottom: 14, height: 30 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              spot: { x: 91, bottom: 14, height: 34 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "focus",
              echo: true,
              spot: { x: 45, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.yard.rightHere",
              left: 52,
              right: 3,
              top: 10,
              at: 400,
            },
          ],
        },
      ],
    },
  ],
};
