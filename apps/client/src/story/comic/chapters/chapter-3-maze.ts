/**
 * Chapter 3, panel 5 of docs/story/chapter-3.md on claude/story-design: the
 * maze's clearing after the guessing game. One of the copies is running at
 * its edge, like wet ink, and Shadopus stops finding it funny.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_3_MAZE: Comic = {
  id: "ch3.maze",
  place: { after: "c3-t2" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.maze.title",
  pages: [
    {
      id: "smudging",
      panels: [
        {
          // Panel 5 · close · eye level · 5 s. It grins on: that is how you
          // tell a copy.
          backdrop: "gardens-path-close",
          width: 1,
          ms: 5400,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 2, y: 0, zoom: 1.08 },
            ms: 3000,
          },
          props: [
            {
              picture: "gardens-hedge",
              spot: { x: 24, bottom: 2.1, height: 81.9 },
            },
            {
              picture: "gardens-smudge",
              front: true,
              spot: { x: 38.5, bottom: -2, height: 50 },
            },
          ],
          actors: [
            {
              who: "inkpurrCopy",
              noShadow: "a copy",
              pose: "idle",
              facing: "down",
              mood: "happy",
              spot: { x: 27, bottom: -6, height: 78 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 73, bottom: -6, height: 46 },
            },
          ],
          cues: [
            { at: 700, cue: "drip" },
            { at: 2300, cue: "drip", volume: 0.7, semitones: -2 },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.maze.smudging",
              left: 46,
              right: 2,
              top: 3,
              at: 800,
            },
            {
              who: "shadopus",
              line: "story.ch3.maze.notFun",
              left: 46,
              right: 2,
              top: 15,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // Medium · low angle: what to do about it.
      id: "up-on-the-roofs",
      panels: [
        {
          backdrop: "gardens-path-close",
          width: 1,
          ms: 4600,
          actors: [
            {
              who: "shadopus",
              pose: "idle",
              facing: "right",
              mood: "focus",
              moods: [{ at: 3000, mood: "happy" }],
              spot: { x: 26, bottom: 14, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 62, bottom: 14, height: 46 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "left",
              spot: { x: 83, bottom: 14, height: 48 },
            },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.maze.hide",
              left: 3,
              right: 46,
              top: 3,
              at: 500,
            },
            {
              who: "shadopus",
              line: "story.ch3.maze.grinning",
              left: 3,
              right: 46,
              top: 22,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // Wide · eye level: up there, and somebody else is too.
      id: "echoes-on-the-roof",
      panels: [
        {
          backdrop: "gardens-wide-crowded",
          width: 1,
          ms: 4400,
          props: [
            {
              picture: "gardens-roof",
              spot: { x: 50, bottom: -14, height: 44 },
            },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 10, bottom: 18, height: 37 },
            },
            {
              who: "shadopus",
              pose: "idle",
              facing: "right",
              mood: "focus",
              // Left of the garden's copy, whose tail would else pass for Shadopus's.
              spot: { x: 23.5, bottom: 18, height: 36 },
            },
            {
              who: "mystowl",
              pose: "idle",
              facing: "left",
              mood: "focus",
              echo: "dense",
              comes: { at: 300, ms: 500 },
              begins: { up: 16 },
              legs: [{ at: 300, ms: 900, to: { up: 0 } }],
              spot: { x: 70, bottom: 18, height: 38 },
            },
            {
              who: "lumoth",
              pose: "idle",
              facing: "left",
              mood: "focus",
              echo: "dense",
              comes: { at: 600, ms: 500 },
              begins: { up: 16 },
              legs: [{ at: 600, ms: 900, to: { up: 0 } }],
              spot: { x: 87, bottom: 18, height: 38 },
            },
          ],
          cues: [{ at: 300, cue: "whoosh", volume: 0.7 }],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.maze.echoesOnRoof",
              left: 18,
              right: 42,
              top: 4,
              at: 1400,
            },
          ],
        },
      ],
    },
  ],
};
