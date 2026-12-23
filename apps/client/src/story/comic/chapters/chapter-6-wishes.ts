/**
 * Chapter 6, on S1's own stop: panel 7a of docs/story/chapter-6.md on
 * claude/story-design. Granny Maple says what the festival is, and asks you
 * to help take down a year of wishes nobody has sent up.
 */
import type { Comic, ComicActor, ComicProp } from "../comic-types";

/** The chair and its near side are two pictures, so she sits in between. */
const CHAIR = { x: 42, bottom: 11.8, height: 40 };
const HER_CHAIR: ComicProp[] = [
  { picture: "wish-wall-chair", spot: CHAIR },
  { picture: "wish-wall-chair-near", spot: CHAIR, front: true },
];
const MAPLE_IN_IT: ComicActor = {
  who: "maple",
  pose: "idle",
  facing: "left",
  mood: "happy",
  on: "the chair",
  noShadow: "behind a thing",
  spot: { x: 42, bottom: 28.8, height: 25.8 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  spot: { x: 17, bottom: 13, height: 42 },
};

export const CHAPTER_6_WISHES: Comic = {
  id: "ch6.wishes",
  place: { before: "c6-s1" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.wishes.title",
  pages: [
    {
      // The wall, wide: what these lanterns are, and who carries them.
      id: "every-year",
      panels: [
        {
          backdrop: "wish-wall-dawn",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: -6, zoom: 1.2 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 4600,
          },
          props: HER_CHAIR,
          actors: [
            { ...MAPLE_IN_IT, facing: "right" },
            { ...YOU, facing: "up" },
          ],
          cues: [
            { at: 200, cue: "paper" },
            { at: 1800, cue: "chair" },
          ],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.wall.everyYear",
              left: 33,
              right: 3,
              top: 4,
              at: 600,
            },
            {
              who: "maple",
              line: "story.ch6.wall.carriesThemUp",
              left: 33,
              right: 3,
              top: 22,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      id: "granny-maple",
      panels: [
        {
          // Panel 7a · medium · eye level · 5.6 s.
          backdrop: "wish-wall-dawn",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 2, y: -3, zoom: 1.12 },
            ms: 5600,
          },
          props: HER_CHAIR,
          actors: [MAPLE_IN_IT, YOU],
          cues: [
            { at: 100, cue: "chair" },
            { at: 2600, cue: "chair", volume: 0.7 },
          ],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.wall.nobodyToCarry",
              left: 31,
              right: 3,
              top: 3,
              at: 400,
            },
            {
              who: "maple",
              line: "story.ch6.wall.takeThemDown",
              left: 31,
              right: 3,
              top: 20,
              at: 2100,
            },
          ],
        },
      ],
    },
    {
      // What the side stage is about: who comes for a glow.
      id: "gently-now",
      panels: [
        {
          backdrop: "wish-wall-dawn",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: -4, y: -3, zoom: 1.14 },
            to: { x: -6, y: -6.5, zoom: 1.2 },
            ms: 3600,
          },
          props: HER_CHAIR,
          actors: [
            MAPLE_IN_IT,
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 68, bottom: 13, height: 40 },
            },
          ],
          cues: [{ at: 300, cue: "chair" }],
          bubbles: [
            {
              who: "maple",
              line: "story.ch6.wall.moveGently",
              left: 22,
              right: 20,
              top: 5,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
