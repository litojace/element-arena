/**
 * Chapter 1, panel 4 of docs/story/03-chapter-1.md on claude/story-design:
 * after the first tussle. Wombolder, dizzy and pleased, says what is wrong
 * and what the plan is; the boulder behind has heard every plan before.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_PLAN_A: Comic = {
  id: "ch1.planA",
  place: { before: "c1-t2" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.planA.title",
  pages: [
    {
      id: "feel-that",
      panels: [
        {
          // Panel 4 · wide · 7 s.
          backdrop: "vale-wide",
          width: 1,
          ms: 7000,
          // "Tiếng Ngân again, louder; wind; a distant rumble."
          cues: [
            { at: 300, cue: "breeze", volume: 0.8 },
            { at: 1800, cue: "hum", volume: 1.5 },
            { at: 1950, cue: "rumble" },
          ],
          // It stands and points: the camera goes to the Coliseum with it.
          camera: {
            from: { x: 2, y: 0, zoom: 1.05 },
            to: { x: -3, y: 0, zoom: 1.1 },
            ms: 5600,
          },
          shake: { at: 1850, strength: "light" },
          // The hole it came out of, across the road behind the near tuft.
          props: [
            { picture: "vale-hole", spot: { x: 11, bottom: 5, height: 22 } },
          ],
          puffs: [
            {
              of: "dust",
              x: 50,
              bottom: 43,
              size: 10,
              at: 1900,
              ms: 2600,
              blow: 14,
            },
            {
              of: "dust",
              x: 57,
              bottom: 43,
              size: 8,
              at: 2300,
              ms: 2600,
              blow: 18,
            },
          ],
          actors: [
            {
              // Its bubble's speaker, asleep: the boulder by the road. Eyes shut.
              who: "terradon",
              pose: "sit",
              mood: "happy",
              spot: { x: 80, bottom: 18, height: 36 },
            },
            {
              who: "wombolder",
              pose: "sit",
              mood: "dizzy",
              moods: [{ at: 1000, mood: "happy" }],
              holds: [
                { at: 2600, pose: "victory" },
                { at: 3900, pose: "idle" },
              ],
              spot: { x: 43, bottom: 16, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              mood: "happy",
              facing: "right",
              tag: true,
              spot: { x: 27, bottom: 17, height: 32 },
            },
          ],
          sounds: [
            {
              text: "hmmMMmm~",
              x: 50,
              bottom: 20,
              tilt: -4,
              size: "soft",
              at: 1800,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.feelThat",
              left: 3,
              right: 60,
              top: 9,
              at: 600,
            },
            {
              who: "wombolder",
              line: "story.ch1.planA.wonky",
              left: 41,
              right: 3,
              top: 9,
              at: 2800,
            },
          ],
        },
      ],
    },
    {
      id: "bulldoze",
      panels: [
        {
          // The same moment, closer: the plan, and who has heard it before.
          backdrop: "vale-medium",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: -2, y: 1, zoom: 1.08 },
            to: { x: -3, y: 1, zoom: 1.12 },
            ms: 3600,
          },
          actors: [
            {
              who: "terradon",
              pose: "sit",
              mood: "happy",
              spot: { x: 69, bottom: 14, height: 46 },
            },
            {
              who: "wombolder",
              pose: "idle",
              mood: "happy",
              beats: [{ at: 500, pose: "basic" }],
              spot: { x: 36, bottom: 12, height: 48 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.bulldoze",
              left: 3,
              right: 50,
              top: 9,
              at: 400,
            },
            {
              who: "terradon",
              line: "story.ch1.planA.everyPlan",
              left: 53,
              right: 3,
              top: 12,
              at: 1900,
            },
          ],
        },
      ],
    },
  ],
};
