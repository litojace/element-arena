/**
 * Chapter 4, panel 7: the Observatory, after the fifth stage. Astrabun looks
 * at the moon, close, says one true thing and leaves in a hurry; then
 * Mystowl, whose own dream you just beat.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type { Comic, ComicActor } from "../comic-types";

const nebula: ComicActor = {
  who: "nebula",
  pose: "idle",
  asleep: true,
  facing: "right",
  layer: "mid",
  spot: { x: 37.4, bottom: HEIGHTS_GROUND.observatory, height: 17 },
};
/** You, by the wall where you fought, looking at whoever speaks. */
const you: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  mood: "normal",
  spot: { x: 9.8, bottom: HEIGHTS_GROUND.observatory, height: 28 },
};
/** On the stand, its eye to the telescope. */
const looking: ComicActor = {
  who: "astrabun",
  pose: "idle",
  facing: "left",
  mood: "happy",
  on: "the telescope's stand",
  spot: { x: 61.7, bottom: 42.1, height: 25 },
};
/** You, when it is Astrabun up there you look at. */
const lookingUp: ComicActor = { ...you, gaze: "up-right", headLean: -9 };
const atTheTelescope = { backdrop: "heights-observatory", width: 1 } as const;
/** The whole dome, you and Nebula on the floor. */
const AT_THE_STAND = { x: 1, y: 0, zoom: 1.06 };

export const CHAPTER_4_DOME: Comic = {
  id: "ch4.dome",
  place: { after: "c4-t5" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.dome.title",
  pages: [
    {
      // The Professor, asleep on its cushion, and you beside it. The caption
      // says who sleeps, so the shot stays on them.
      id: "nebula-slept",
      panels: [
        {
          ...atTheTelescope,
          ms: 3400,
          camera: {
            from: { x: 46, y: -46, zoom: 2 },
            to: { x: 42, y: -42, zoom: 1.9 },
            ms: 3400,
          },
          actors: [nebula, you, looking],
          caption: "story.ch4.dome.nebulaSlept",
          captionAt: 200,
        },
      ],
    },
    {
      // The whole dome: Astrabun on the stand, its eye to the telescope; it
      // goes still.
      id: "nice-view",
      panels: [
        {
          ...atTheTelescope,
          ms: 3400,
          // "The telescope creaking."
          cues: [{ at: 300, cue: "lanternCreak", semitones: -4 }],
          camera: { from: AT_THE_STAND, to: AT_THE_STAND, ms: 1 },
          actors: [
            nebula,
            lookingUp,
            { ...looking, moods: [{ at: 1100, mood: "normal" }] },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.dome.niceView",
              left: 69,
              right: 3,
              top: 18,
              at: 1600,
            },
          ],
        },
      ],
    },
    {
      // What it sees. It says it from out of the picture.
      id: "in-the-eyepiece",
      panels: [
        {
          backdrop: "heights-eyepiece",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 2, y: -7, zoom: 1.55 },
            at: 600,
            ms: 4200,
          },
          actors: [],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.dome.otherMallet",
              // Beside the eyepiece, out of the picture.
              offstage: "left",
              left: 0,
              right: 60,
              top: 6,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // Then it goes.
      id: "anyway",
      panels: [
        {
          ...atTheTelescope,
          ms: 2800,
          // "A hop."
          cues: [{ at: 1700, cue: "hop" }],
          camera: { from: AT_THE_STAND, to: AT_THE_STAND, ms: 1 },
          actors: [
            nebula,
            lookingUp,
            {
              ...looking,
              mood: "normal",
              moods: [{ at: 600, mood: "happy" }],
              blinkOff: { at: 1700 },
            },
          ],
          sounds: [
            {
              text: "fwip",
              x: 71,
              bottom: 41,
              tilt: -9,
              size: "loud",
              at: 1750,
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.dome.anyway",
              left: 66,
              right: 3,
              top: 10,
              at: 600,
            },
          ],
        },
      ],
    },
    {
      id: "prove-me-wrong",
      panels: [
        {
          // Down to the floor: Mystowl, awake and ruffled, the last sparks
          // of the Echo that wore its face going out round it.
          backdrop: "heights-observatory",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 14, y: 14, zoom: 1.5 },
            to: { x: 21, y: -17, zoom: 1.42 },
            ms: 1000,
          },
          actors: [
            nebula,
            you,
            {
              who: "mystowl",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              moods: [{ at: 1500, mood: "normal" }],
              spot: { x: 22, bottom: HEIGHTS_GROUND.observatory, height: 28 },
            },
          ],
          props: [
            {
              picture: "heights-sparks",
              front: true,
              spot: { x: 22, bottom: 1, height: 36 },
              motion: { kind: "fade", at: 900 },
            },
          ],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.dome.thatWasMe",
              left: 14,
              right: 60,
              top: 3,
              at: 1200,
            },
            {
              who: "mystowl",
              line: "story.ch4.dome.proveMeWrong",
              left: 36,
              right: 36,
              top: 16,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
