/**
 * Chapter 1's opening comic, before its first stage (T1): panels 1 to 3b
 * of docs/story/03-chapter-1.md on claude/story-design, "Sample panels",
 * "Opening". The road, the boulder that is Terradon, Wombolder bursting out
 * to say hi, and your reply. Lines marked † there are the champions' own
 * Lobby lines (quips keys), so they read word for word in every language.
 *
 * Framing is data: where each figure stands, its pose and which way it
 * looks, where its bubble sits. The design may still change the panels
 * (06-review.md), and changing them changes only this file.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_OPENING: Comic = {
  id: "ch1.opening",
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.title",
  pages: [
    {
      // Panel 1: wide. The road, a boulder across it, you in front, small.
      id: "road",
      panels: [
        {
          backdrop: "ground",
          width: 1,
          // A slow drift across the valley, east, toward the boulder.
          camera: {
            from: { x: 2, y: 0, zoom: 1.05 },
            to: { x: -2, y: 0, zoom: 1.08 },
            ms: 7000,
          },
          props: [
            { rock: 7, spot: { x: 88, bottom: 14, height: 16 } },
            { rock: 3, spot: { x: 9, bottom: 15, height: 12 } },
          ],
          actors: [
            {
              who: "terradon",
              pose: "idle",
              shell: true,
              spot: { x: 62, bottom: 14, height: 56 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 27, bottom: 13, height: 38 },
              walkIn: { from: -30, ms: 1800 },
            },
          ],
          sounds: [
            {
              text: "hmmMMmm~",
              x: 40,
              bottom: 4,
              tilt: -3,
              size: "soft",
              at: 1400,
            },
          ],
          caption: "story.ch1.opening.road",
        },
      ],
    },
    {
      // Panels 2 and 3, and Wombolder's second line close up (the mock).
      id: "wake",
      panels: [
        {
          // Panel 2: the boulder opens one eye. Terradon, idle.
          backdrop: "ground",
          width: 0.8,
          // Pushing in on the sleeper.
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: -1, zoom: 1.1 },
            ms: 6000,
          },
          props: [
            { rock: 3, spot: { x: 16, bottom: 14, height: 13 } },
            { rock: 11, spot: { x: 86, bottom: 15, height: 11 } },
          ],
          actors: [
            {
              who: "terradon",
              pose: "idle",
              at: 0.3,
              spot: { x: 48, bottom: 10, height: 46 },
            },
          ],
          sounds: [
            {
              text: "Zzz",
              x: 66,
              bottom: 50,
              tilt: -10,
              size: "soft",
              at: 200,
            },
          ],
          bubbles: [
            {
              who: "terradon",
              at: 800,
              line: "quips.terradon.fiveMore",
              left: 7,
              right: 7,
              top: 12,
              tail: 46,
            },
          ],
        },
        {
          // Panel 3: the ground bursts. Wombolder, victory; you, knocked back.
          backdrop: "burst",
          width: 1.3,
          // The impact, then the camera settles back.
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 2400,
          },
          hole: { x: 70, width: 42 },
          props: [
            { rock: 7, spot: { x: 94, bottom: 27, height: 7 }, tilt: -25 },
            { rock: 11, spot: { x: 48, bottom: 27, height: 6 }, tilt: 15 },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "victory",
              at: 0.5,
              spot: { x: 71, bottom: 12, height: 50 },
              rise: { at: 150, ms: 380 },
            },
            {
              who: "you",
              pose: "hurt",
              at: 0.15,
              facing: "right",
              tag: true,
              spot: { x: 22, bottom: 9, height: 36 },
              beats: [{ at: 320, pose: "hurt" }],
            },
          ],
          sounds: [
            {
              text: "KRUMP!",
              x: 2,
              bottom: 49,
              tilt: -9,
              size: "loud",
              at: 260,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "quips.wombolder.tunnel",
              at: 1000,
              left: 30,
              right: 4,
              top: 10,
              tail: 66,
            },
          ],
        },
        {
          // Wombolder, close: "You're new. New ones get a tussle."
          backdrop: "close",
          width: 1,
          // In on its grin: the challenge.
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: 2, zoom: 1.12 },
            ms: 4000,
          },
          actors: [
            {
              who: "wombolder",
              // Its cheer acts for about 2 s, then holds: the still is the
              // held pose, so the live rig settles exactly onto it.
              pose: "victory",
              at: 3,
              spot: { x: 50, bottom: -24, height: 82 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.opening.newOnes",
              at: 500,
              left: 7,
              right: 7,
              top: 12,
              tail: 46,
            },
          ],
        },
      ],
      replies: [
        { id: "bringIt", line: "story.ch1.opening.bringIt" },
        { id: "rockOkay", line: "story.ch1.opening.rockOkay" },
      ],
    },
    {
      // Panel 3b, only after "…Is the rock okay?": Wombolder, not looking round.
      id: "rock",
      after: "rockOkay",
      panels: [
        {
          backdrop: "ground",
          width: 1,
          actors: [
            {
              who: "terradon",
              pose: "idle",
              shell: true,
              spot: { x: 26, bottom: 14, height: 40 },
            },
            {
              who: "wombolder",
              pose: "idle",
              at: 0.4,
              facing: "right",
              spot: { x: 66, bottom: 12, height: 52 },
            },
          ],
          sounds: [
            {
              text: "Zzz",
              x: 12,
              bottom: 52,
              tilt: -10,
              size: "soft",
              at: 300,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.opening.itsFine",
              at: 600,
              left: 36,
              right: 6,
              top: 10,
              tail: 58,
            },
          ],
        },
      ],
    },
  ],
};
