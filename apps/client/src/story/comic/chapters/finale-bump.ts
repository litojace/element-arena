/**
 * The finale's panel 17 (docs/story/finale.md on claude/story-design,
 * "After T5"): the bump, landed, and what comes of it (finale-name.ts,
 * finale-aura.ts). It
 * takes its place in comics.ts once the finale's stages are in the catalog. Until then only the harness and the clips open it.
 *
 * Fawnfare comes up to you, bows and lays its brow on you; you lean down to
 * it. Out of the fight it opens on the touch, the instant of the player's
 * press, in the room's own light and with the note already sounding
 * (story/finale/last-note.ts): the way there was the fight. Read again from
 * the map, it plays from the start and sounds the note itself.
 */
import { BOW_MS } from "../cast/fawnfare-moves";
import type { Comic } from "../comic-types";
import { WHAT_AURA_IS } from "./finale-aura";
import { EVERYWHERE } from "./finale-everywhere";
import { DIRT_IN_MY_EYE, WHAT_DO_WE_CALL_IT } from "./finale-name";

/** It walks this long, then bows: its brow lands with a little "bonk.". */
const WALK_MS = 1500;
const TOUCH = WALK_MS + BOW_MS;
/** A held beat, "bonk." going; then everything answers at once: the note, its
 *  name, the first ring, the coat. */
const DO_AT = TOUCH + 650;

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
          // Panel 17 · full bleed · low angle · 6.3 s from the note.
          backdrop: "meet",
          width: 1,
          ms: DO_AT + 6300,
          cues: [
            { at: TOUCH, cue: "bonk", volume: 0.7, carried: true },
            { at: DO_AT, cue: "eighthNote", carried: true },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: DO_AT + 6300,
          },
          shake: { at: DO_AT, strength: "light" },
          rings: { x: 40, bottom: 28, at: DO_AT },
          touch: {
            at: TOUCH,
            from: "fawnfare",
            on: "you",
            deep: 1.5,
            reach: [0.45, 0.72],
          },
          actors: [
            {
              // You, leaning down to it once it touches you, eyes shut.
              who: "you",
              pose: "idle",
              mood: "normal",
              moods: [{ at: TOUCH + 200, mood: "happy" }],
              facing: "right",
              lean: 8,
              leans: { at: TOUCH + 150, ms: 650 },
              spot: { x: 40, bottom: 15, height: 82 },
            },
            {
              // Its brow against your middle, its coat turning as we watch.
              who: "fawnfare",
              pose: "basic",
              at: 0,
              stays: true,
              mood: "normal",
              moods: [{ at: DO_AT, mood: "happy" }],
              facing: "left",
              begins: { x: 26 },
              // It stops with its nose just off you: the last step is the bow.
              legs: [
                { at: 0, ms: WALK_MS, to: { x: 4 }, gait: "walk" },
                { at: WALK_MS, ms: BOW_MS, to: { x: 0 } },
              ],
              changes: { at: DO_AT, ms: 1600 },
              shade: { aside: 0.16, width: 0.9 },
              spot: { x: 40, bottom: 9.5, height: 39.5 },
            },
          ],
          sounds: [
            {
              text: "bonk.",
              x: 47,
              bottom: 62,
              tilt: -4,
              size: "soft",
              at: TOUCH,
              // Gone before DO! comes: that is the last word of the panel.
              until: DO_AT - 300,
              carried: true,
            },
            {
              text: { line: "story.finale.sung" },
              x: 77,
              bottom: 43,
              tilt: -5,
              size: "sung",
              at: DO_AT,
            },
          ],
        },
      ],
    },
    DIRT_IN_MY_EYE,
    ...WHAT_DO_WE_CALL_IT,
    ...EVERYWHERE,
    ...WHAT_AURA_IS,
  ],
};
