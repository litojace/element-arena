/**
 * The finale after its second stage (docs/story/finale.md on
 * claude/story-design, "After T2 (the reveal)"): what the season hunted is
 * a newborn, holding its breath. Being built panel by panel; it takes its
 * place in comics.ts once the finale's stages are in the catalog.
 */
import type { Comic } from "../comic-types";

export const FINALE_REVEAL: Comic = {
  id: "c8.reveal",
  place: { after: "finale-t2" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.title",
  pages: [
    {
      id: "mystowl",
      panels: [
        {
          // Panel 7 · medium · eye level · 10 s.
          backdrop: "root-cavern",
          width: 1,
          ms: 10000,
          lamp: { from: 0.62, to: 0.8, at: 400, ms: 3000 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 2, zoom: 1.1 },
            ms: 3000,
          },
          actors: [
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "right",
              // Crouched, its feet are behind its middle.
              shade: { aside: -0.1, width: 0.5 },
              spot: { x: 36, bottom: 15, height: 30 },
            },
            {
              who: "mystowl",
              pose: "sit",
              facing: "left",
              spot: { x: 59, bottom: 13, height: 42 },
            },
          ],
          bubbles: [
            {
              who: "mystowl",
              line: "story.finale.didntSay",
              left: 69,
              right: 2,
              top: 23,
              at: 4600,
            },
            {
              who: "mystowl",
              line: "story.finale.wouldnt",
              left: 69,
              right: 2,
              top: 38,
              at: 6200,
            },
            {
              who: "mystowl",
              line: "story.finale.listening",
              left: 69,
              right: 2,
              top: 53,
              at: 7800,
            },
          ],
          caption: "story.finale.breath",
          captionAt: 600,
        },
      ],
    },
  ],
};
