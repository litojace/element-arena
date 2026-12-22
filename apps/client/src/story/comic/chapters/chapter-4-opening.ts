/**
 * Chapter 4's opening comic, before its first stage (T1): panel 1 of
 * docs/story/chapter-4.md on claude/story-design (section 10, "Opening",
 * with its drawing and motion notes). Panels 2 to 4 follow.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_4_OPENING: Comic = {
  id: "ch4.opening",
  place: { before: "c4-t1" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.title",
  pages: [
    {
      // Panel 1 · establishing · eye level, from the airship's rail · 4.5 s:
      // everyone in town asleep on their feet, and a small one asleep on a
      // crate beside you, who hums.
      id: "arrival",
      panels: [
        {
          backdrop: "heights-wide",
          width: 1,
          ms: 4500,
          // "Wind in a balloon; a far snore."
          cues: [
            { at: 100, cue: "breeze" },
            { at: 1500, cue: "snore", volume: 0.3 },
            { at: 3200, cue: "mm" },
          ],
          // Slowly forward, with the airship.
          camera: {
            from: { x: 0.5, y: 0, zoom: 1.02 },
            to: { x: -0.5, y: 0, zoom: 1.08 },
            ms: 4000,
          },
          actors: [
            {
              // Mid-wave, in front of the mint house.
              who: "dew",
              pose: "wave",
              at: 0.55,
              mood: "happy",
              layer: "mid",
              spot: { x: 35, bottom: 23.2, height: 11.5 },
            },
            {
              // Mid-sweep: its broom is in the picture, behind it.
              who: "zest",
              pose: "idle",
              mood: "happy",
              facing: "right",
              layer: "mid",
              spot: { x: 43.2, bottom: 23.4, height: 11 },
            },
            {
              // On the way home from the Observatory.
              who: "lotus",
              pose: "idle",
              mood: "happy",
              facing: "left",
              layer: "mid",
              spot: { x: 70.2, bottom: 30.6, height: 10 },
            },
            {
              who: "sleeper",
              pose: "idle",
              mood: "happy",
              layer: "near",
              spot: { x: 28, bottom: 15.8, height: 14.5 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 14,
              bottom: 33,
              tilt: -4,
              size: "soft",
              at: 3200,
              drift: true,
            },
          ],
          caption: "story.ch4.opening.higher",
          captionAt: 700,
        },
      ],
    },
  ],
};
