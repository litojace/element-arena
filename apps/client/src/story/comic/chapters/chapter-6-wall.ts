/**
 * Chapter 6 after "Embers" (T2): panels 6 and 7 of docs/story/chapter-6.md
 * on claude/story-design. Lumiwick won't come down; and Lumoth, who flew up
 * to it every night, says what it does up there.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_WALL: Comic = {
  id: "ch6.wall",
  place: { after: "c6-t2" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.wall.title",
  pages: [
    {
      // Panel 6 · wide · low angle · 4 s, pushing in a little on Pyranda.
      id: "say-that",
      panels: [
        {
          backdrop: "canyon",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 1, zoom: 1.03 },
            to: { x: 1, y: 1, zoom: 1.08 },
            ms: 4600,
          },
          props: [
            {
              picture: "canyon-rock",
              spot: { x: 37, bottom: 12, height: 20 },
            },
            {
              picture: "festival-ember",
              spot: { x: 9, bottom: 9, height: 15 },
              slide: { from: { x: 5, y: -62 }, at: 0, ms: 2600 },
              until: 2700,
              over: 1200,
              front: true,
            },
            {
              picture: "festival-ember",
              spot: { x: 82, bottom: 22, height: 9 },
              slide: { from: { x: 4, y: -56 }, at: 700, ms: 2800 },
              at: 700,
              until: 3500,
              over: 900,
            },
          ],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              noShadow: true,
              beats: [{ at: 1500, pose: "basic" }],
              spot: { x: 80, bottom: 66, height: 13 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 60, bottom: 14, height: 36 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 500, pose: "basic" }],
              spot: { x: 37, bottom: 29, height: 36 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 90, bottom: 14, height: 36 },
            },
          ],
          cues: [
            { at: 2400, cue: "sizzle" },
            { at: 3400, cue: "sizzle", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.canyon.sayThat",
              left: 4,
              right: 62,
              top: 4,
              at: 500,
            },
            {
              who: "lumiwick",
              line: "story.ch6.canyon.noThankYou",
              left: 44,
              right: 26,
              top: 3,
              at: 1400,
            },
            {
              who: "cindrake",
              line: "story.ch6.canyon.rude",
              left: 3,
              right: 70,
              top: 34,
              at: 2200,
            },
            {
              who: "pyranda",
              line: "story.ch6.canyon.pastUs",
              left: 47,
              right: 24,
              top: 24,
              at: 3200,
            },
          ],
        },
      ],
    },
    {
      // Panel 7 · wide · slightly low · night: up to keep it company.
      id: "company",
      panels: [
        {
          backdrop: "wish-wall-night",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: -4, zoom: 1.12 },
            to: { x: 0, y: 5, zoom: 1.12 },
            ms: 4600,
          },
          props: [
            {
              picture: "wish-wall-lantern",
              spot: { x: 90, bottom: 26, height: 88 },
              front: true,
              motion: { kind: "swing", at: 1200 },
            },
          ],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.4,
              noShadow: true,
              spot: { x: 64, bottom: 76, height: 9 },
            },
            {
              who: "lumoth",
              pose: "idle",
              facing: "right",
              noShadow: true,
              begins: { x: -30, up: -44 },
              legs: [{ at: 1500, ms: 2600, to: { x: 0, up: 0 } }],
              spot: { x: 53, bottom: 64, height: 13 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "left",
              begins: { x: 26 },
              legs: [{ at: 600, ms: 3600, to: { x: 0 }, gait: "walk" }],
              spot: { x: 22, bottom: 9, height: 22 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 76,
              bottom: 40,
              tilt: -4,
              size: "soft",
              at: 500,
              until: 1100,
            },
          ],
          cues: [
            { at: 100, cue: "paper" },
            { at: 500, cue: "mm", semitones: 9, cutAfter: 700, volume: 0.6 },
            { at: 1600, cue: "flutter" },
          ],
          caption: "story.ch6.wall.company",
          captionAt: 2400,
        },
      ],
    },
    {
      // …and at first light, back at its foot, up all night.
      id: "one-spot",
      panels: [
        {
          backdrop: "wish-wall-daybreak",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.14 },
            ms: 4600,
          },
          actors: [
            {
              who: "lumoth",
              pose: "sit",
              facing: "right",
              mood: "dizzy",
              moods: [{ at: 1500, mood: "normal" }],
              spot: { x: 34, bottom: 14, height: 38 },
              comes: { at: 200, ms: 900 },
            },
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              spot: { x: 60, bottom: 14, height: 40 },
              comes: { at: 200, ms: 900 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 80, bottom: 14, height: 40 },
              comes: { at: 200, ms: 900 },
            },
          ],
          cues: [{ at: 700, cue: "smallYawn" }],
          bubbles: [
            {
              who: "lumoth",
              line: "story.ch6.wall.oneSpot",
              left: 5,
              right: 46,
              top: 5,
              at: 1600,
            },
            {
              who: "lumoth",
              line: "story.ch6.wall.hummedAtMe",
              left: 5,
              right: 46,
              top: 28,
              at: 3200,
            },
          ],
        },
      ],
    },
  ],
};
