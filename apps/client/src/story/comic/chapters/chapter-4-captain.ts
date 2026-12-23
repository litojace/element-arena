/**
 * Chapter 4, between Lotus' dream and the Observatory's fight: you come out
 * small again; and up in the dome a second Mystowl, huge and see-through,
 * reads its stars over the real one, which has nodded off on you.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type { Comic, ComicActor, ComicPanel } from "../comic-types";
import { lavenderAsleep } from "./chapter-4-field";

/** On the floor under the stand, looking up. */
const lookingUp = (who: ComicActor["who"], x: number): ComicActor => ({
  who,
  pose: "idle",
  facing: "right",
  mood: "normal",
  spot: { x, bottom: HEIGHTS_GROUND.observatory, height: 26 },
});
/** The Echo of it, reading its chart up on the stand. */
const itsEcho: ComicActor = {
  who: "mystowl",
  pose: "idle",
  facing: "down",
  mood: "focus",
  echo: "dense",
  afloat: true,
  noShadow: "behind a thing",
  spot: { x: 65, bottom: 36, height: 34.5 },
};
/** Everyone under the dome; Astrabun may do something of its own. */
const inTheDome = (astrabun: Partial<ComicActor> = {}) =>
  ({
    backdrop: "heights-observatory" as const,
    width: 1,
    actors: [
      itsEcho,
      {
        who: "nebula",
        pose: "idle",
        asleep: true,
        facing: "right",
        layer: "mid",
        spot: { x: 37.4, bottom: HEIGHTS_GROUND.observatory, height: 17 },
      },
      { ...lookingUp("astrabun", 22.4), ...astrabun },
      lookingUp("you", 14.8),
      {
        // The real one, its head on your shoulder.
        // (Leaning, it stands on one claw's tip: a hair lower.)
        ...lookingUp("mystowl", 8.4),
        spot: { x: 8.4, bottom: HEIGHTS_GROUND.observatory - 0.4, height: 26 },
        asleep: true,
        tilt: 13,
      },
    ],
    props: [
      {
        picture: "heights-star-chart",
        front: true,
        afloat: true,
        spot: { x: 65, bottom: 34, height: 17.5 },
      },
    ],
  }) satisfies Partial<ComicPanel>;

export const CHAPTER_4_CAPTAIN: Comic = {
  id: "ch4.captain",
  place: { after: "c4-t4" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.captain.title",
  pages: [
    {
      // Out of the dream, in the field; Lavender and Lotus sleep on.
      id: "small-again",
      panels: [
        {
          backdrop: "heights-field",
          width: 1,
          ms: 3800,
          cues: [
            { at: 150, cue: "pop", volume: 0.6 },
            { at: 900, cue: "boing", volume: 0.5 },
          ],
          camera: {
            from: { x: -8, y: -15, zoom: 1.4 },
            to: { x: -10, y: -18, zoom: 1.5 },
            ms: 3400,
          },
          actors: [
            lavenderAsleep,
            {
              who: "lotus",
              pose: "idle",
              asleep: true,
              layer: "mid",
              noShadow: "in the water",
              afloat: true,
              spot: { x: 50.8, bottom: 16.4, height: 18 },
            },
            {
              who: "astrabun",
              pose: "idle",
              facing: "left",
              mood: "happy",
              beats: [{ at: 800, pose: "jump" }],
              spot: { x: 66, bottom: HEIGHTS_GROUND.fieldFront, height: 24 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              mood: "normal",
              spot: { x: 57.6, bottom: HEIGHTS_GROUND.fieldFront, height: 24 },
            },
          ],
          props: [
            {
              picture: "heights-pond",
              layer: "mid",
              spot: { x: 50.8, bottom: 12.4, height: 10.2 },
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.field.smallAgain",
              left: 52,
              right: 24,
              top: 3,
              at: 900,
            },
            {
              who: "astrabun",
              line: "story.ch4.captain.wayUp",
              left: 64,
              right: 6,
              top: 22,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Up from the three on the floor to the one over them.
      id: "on-you-in-three",
      panels: [
        {
          ...inTheDome(),
          ms: 4400,
          cues: [
            { at: 200, cue: "snore", volume: 0.3 },
            { at: 1500, cue: "chime", volume: 0.4 },
          ],
          camera: {
            from: { x: 18, y: -20, zoom: 1.45 },
            to: { x: 2, y: -2, zoom: 1.06 },
            at: 300,
            ms: 1700,
          },
          bubbles: [
            {
              who: "mystowl",
              from: 0,
              line: "story.ch4.dome.foresee",
              left: 60,
              right: 2,
              top: 4,
              at: 1900,
            },
          ],
        },
      ],
    },
    {
      // Is that Mystowl? What it is, and what to do about it.
      id: "keep-moving",
      panels: [
        {
          // It asks, looks back at the real one, asleep, and answers itself.
          ...inTheDome({
            turns: [
              { at: 3100, facing: "left" },
              { at: 4300, facing: "right" },
            ],
          }),
          ms: 8100,
          camera: {
            from: { x: 8, y: -8, zoom: 1.24 },
            to: { x: 18.5, y: -15, zoom: 1.38 },
            ms: 2100,
          },
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.dome.isThatWhat",
              left: 18,
              right: 56,
              top: 3,
              at: 1600,
            },
            {
              who: "astrabun",
              line: "story.ch4.dome.theStars",
              left: 18,
              right: 50,
              top: 22,
              at: 4600,
            },
          ],
        },
      ],
    },
  ],
};
