/**
 * Chapter 6 before its Keeper (T8): panels 11 and 12 of
 * docs/story/chapter-6.md on claude/story-design. Lumiwick close at last,
 * and Pyranda says the clue to its phase: it hides in the sky.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_TERRACE: Comic = {
  id: "ch6.terrace",
  place: { before: "c6-t8" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.terrace.title",
  pages: [
    {
      // Panel 11 · wide · low angle · 4.5 s: it swoops over the party.
      id: "all-the-way-up",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 4500,
          camera: {
            from: { x: 0, y: 6, zoom: 1.26 },
            to: { x: 0, y: 1, zoom: 1.03 },
            ms: 1500,
          },
          shake: { at: 500, strength: "light" },
          props: [
            {
              picture: "sky-terrace-pier",
              spot: { x: 6, bottom: -4, height: 66 },
              front: true,
            },
          ],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              facing: "down",
              mood: "happy",
              light: 0.8,
              beats: [
                { at: 300, pose: "dash" },
                { at: 3000, pose: "basic" },
              ],
              begins: { x: -46, up: 30 },
              legs: [{ at: 100, ms: 1100, to: { x: 0, up: 0 } }],
              noShadow: true,
              spot: { x: 55, bottom: 13, height: 47 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 23, bottom: 9, height: 30 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 90, bottom: 9, height: 30 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 79, bottom: 13, height: 30 },
            },
          ],
          sounds: [
            {
              text: "WHOOSH",
              x: 15,
              bottom: 58,
              tilt: -9,
              size: "loud",
              at: 500,
              until: 1600,
            },
          ],
          cues: [
            { at: 100, cue: "hotAir" },
            { at: 1500, cue: "cackle" },
          ],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.terrace.allTheWayUp",
              left: 24,
              right: 12,
              top: 3,
              at: 1800,
            },
            {
              who: "lumiwick",
              line: "story.ch6.terrace.soup",
              left: 24,
              right: 12,
              top: 26,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Panel 12 · medium: at eye level, its flame guttering.
      id: "where-it-hides",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: -1, y: -2, zoom: 1.1 },
            ms: 4200,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              light: 0.22,
              noShadow: true,
              spot: { x: 66, bottom: 15, height: 42 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 12, bottom: 15, height: 38 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 29, bottom: 11, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 90, bottom: 13, height: 42 },
            },
          ],
          cues: [{ at: 100, cue: "flameFlutters" }],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.terrace.whereItHides",
              left: 46,
              right: 4,
              top: 3,
              at: 400,
            },
            {
              who: "lumiwick",
              line: "story.ch6.terrace.snuffIt",
              left: 46,
              right: 4,
              top: 21,
              at: 1700,
            },
            {
              who: "cindrake",
              line: "story.ch6.terrace.makeYou",
              left: 8,
              right: 62,
              top: 16,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // …then close: Pyranda steps out, and the laugh comes late.
      id: "hide-in-the-sky",
      panels: [
        {
          backdrop: "sky-terrace",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: -7, y: 3, zoom: 1.34 },
            ms: 4000,
          },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              moods: [
                { at: 1600, mood: "hurt" },
                { at: 3300, mood: "happy" },
              ],
              light: 0.12,
              noShadow: true,
              beats: [{ at: 3300, pose: "basic" }],
              spot: { x: 66, bottom: 15, height: 42 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              moods: [{ at: 900, mood: "focus" }],
              begins: { x: -16 },
              legs: [{ at: 100, ms: 900, to: { x: 0 }, gait: "walk" }],
              spot: { x: 38, bottom: 15, height: 42 },
            },
          ],
          cues: [
            { at: 100, cue: "flameFlutters" },
            { at: 3300, cue: "cackle", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.terrace.hideInTheSky",
              left: 5,
              right: 46,
              top: 5,
              at: 1000,
            },
            {
              who: "lumiwick",
              line: "story.ch6.terrace.lateLaugh",
              left: 62,
              right: 4,
              top: 7,
              at: 3300,
            },
          ],
        },
      ],
    },
  ],
};
