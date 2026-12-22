/**
 * The finale's panel 17 (docs/story/finale.md on claude/story-design,
 * "After T5"): the bump, landed. A page of its own for now: panels 18 to 22
 * join it, and it takes its place in comics.ts, once the finale's stages
 * are in the catalog. Until then only the harness and the clips open it.
 *
 * It opens on the instant of the player's press, out of the room's own
 * light, with the note already sounding (story/finale/last-note.ts); read
 * again from the map, it sounds the note itself.
 */
import type { Comic } from "../comic-types";

export const FINALE_BUMP: Comic = {
  id: "c8.bump",
  place: { after: "finale-t5" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.title",
  pages: [
    {
      id: "note",
      panels: [
        {
          // Panel 17 · full bleed · low angle · 6 s.
          backdrop: "meet",
          width: 1,
          ms: 6000,
          cues: [{ at: 0, cue: "eighthNote", carried: true }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 6000,
          },
          shake: { at: 0, strength: "light" },
          rings: { x: 40, bottom: 28 },
          touch: {
            from: "fawnfare",
            on: "you",
            deep: 1.5,
            reach: [0.45, 0.72],
          },
          actors: [
            {
              // You, leaning down to it, eyes shut.
              who: "you",
              pose: "idle",
              mood: "happy",
              facing: "right",
              lean: 8,
              spot: { x: 40, bottom: 15, height: 82 },
            },
            {
              // Its brow against your middle, its coat turning as we watch.
              who: "fawnfare",
              pose: "basic",
              at: 0,
              stays: true,
              mood: "happy",
              facing: "left",
              changes: { at: 300, ms: 1600 },
              shade: { aside: 0.16, width: 0.9 },
              spot: { x: 40, bottom: 10, height: 41 },
            },
          ],
          sounds: [
            {
              text: "bonk.",
              x: 47,
              bottom: 62,
              tilt: -4,
              size: "soft",
              // It goes first: DO! is the last word of the panel.
              drift: true,
            },
            {
              text: { line: "story.finale.sung" },
              x: 77,
              bottom: 43,
              tilt: -5,
              size: "sung",
            },
          ],
        },
      ],
    },
  ],
};
