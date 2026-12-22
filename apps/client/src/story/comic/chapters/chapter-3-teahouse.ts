/**
 * Chapter 3, panel 6 of docs/story/chapter-3.md on claude/story-design: in
 * the teahouse, where one lamp still burns and Mystowl already knows how
 * the match ends. Which match, it doesn't say.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_3_TEAHOUSE: Comic = {
  id: "ch3.teahouse",
  place: { after: "c3-t4" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.teahouse.title",
  pages: [
    {
      id: "hush",
      panels: [
        {
          // Panel 6 · medium · eye level · 4 s.
          backdrop: "gardens-teahouse",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 3000,
          },
          props: [
            {
              picture: "gardens-table",
              front: true,
              spot: { x: 46, bottom: 5, height: 30 },
            },
            {
              picture: "gardens-table-plum",
              front: true,
              spot: { x: 70, bottom: 10, height: 22 },
            },
            {
              picture: "gardens-spout",
              front: true,
              soft: true,
              spot: { x: 4, bottom: -14, height: 44 },
            },
          ],
          actors: [
            {
              who: "matcha",
              pose: "idle",
              facing: "left",
              spot: { x: 25, bottom: 21, height: 25 },
            },
            {
              // Two of them, off key, in the doorway.
              who: "wombolder",
              pose: "victory",
              facing: "left",
              echo: true,
              spot: { x: 79.5, bottom: 26, height: 25 },
            },
            {
              who: "tidefin",
              pose: "victory",
              facing: "left",
              echo: true,
              spot: { x: 83.5, bottom: 26, height: 23 },
            },
            {
              who: "mystowl",
              pose: "idle",
              facing: "down",
              spot: { x: 46, bottom: 20, height: 45 },
            },
            {
              who: "oldPlum",
              pose: "idle",
              facing: "down",
              mood: "happy",
              spot: { x: 70, bottom: 19, height: 29 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "left",
              spot: { x: 92, bottom: 3, height: 47 },
            },
          ],
          cues: [
            { at: 100, cue: "kettle", volume: 0.7 },
            { at: 1400, cue: "cup", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "mystowl",
              line: "quips.mystowl.spoilers",
              left: 13,
              right: 53,
              top: 3,
              at: 600,
            },
            {
              who: "duskveil",
              line: "story.ch3.teahouse.which",
              left: 78,
              right: 2,
              top: 3,
              at: 1800,
            },
            {
              who: "mystowl",
              line: "story.ch3.teahouse.hush",
              left: 54,
              right: 22,
              top: 20,
              at: 3000,
            },
          ],
        },
      ],
    },
  ],
};
