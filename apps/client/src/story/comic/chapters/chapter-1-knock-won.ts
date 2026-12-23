/**
 * Chapter 1, after its seventh stage (the read-through, P11): the pillar
 * sings, and the gate opens.
 */
import type { Comic } from "../comic-types";
import { KEEPER_NOTES } from "../cues/notes";

export const CHAPTER_1_KNOCK_WON: Comic = {
  id: "ch1.knockWon",
  place: { after: "c1-t7" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.knockWon.title",
  pages: [
    {
      // The gate grinds up into the wall; it is dark in there.
      id: "gate-opens",
      panels: [
        {
          backdrop: "gate-rising",
          width: 1,
          ms: 5600,
          cues: [
            { at: 300, cue: "keeperNote", semitones: KEEPER_NOTES.do },
            { at: 1250, cue: "rumble" },
            { at: 3800, cue: "settle" },
          ],
          camera: {
            from: { x: -6, y: -3, zoom: 1.14 },
            to: { x: 3, y: 0, zoom: 1.06 },
            ms: 2600,
          },
          shake: { at: 1350, strength: "light" },
          puffs: [
            {
              of: "dust",
              x: 53,
              bottom: 24,
              size: 18,
              at: 1350,
              ms: 2600,
              blow: -12,
            },
            {
              of: "dust",
              x: 73,
              bottom: 24,
              size: 18,
              at: 1350,
              ms: 2600,
              blow: 12,
            },
          ],
          actors: [
            {
              who: "prickle",
              pose: "idle",
              facing: "left",
              mood: "happy",
              moods: [{ at: 3300, mood: "normal" }],
              spot: { x: 72, bottom: 14, height: 34 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "up",
              spot: { x: 48, bottom: 13.5, height: 36 },
            },
          ],
          sounds: [
            {
              text: "GRRRND…",
              x: 38,
              bottom: 66,
              tilt: -5,
              size: "loud",
              at: 1400,
              until: 2900,
            },
          ],
          bubbles: [
            {
              who: "prickle",
              line: "story.ch1.knock.breakfast",
              left: 52,
              right: 2,
              top: 7,
              at: 3300,
            },
          ],
        },
      ],
    },
  ],
};
