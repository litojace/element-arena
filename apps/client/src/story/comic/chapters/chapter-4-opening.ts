/**
 * Chapter 4's opening comic, before its first stage (T1): panels 1 to 4 of
 * docs/story/chapter-4.md on claude/story-design (section 10, "Opening",
 * with its drawing and motion notes).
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
              at: 0.3,
              asleep: true,
              layer: "mid",
              tilt: -15,
              spot: { x: 35, bottom: 23.4, height: 11.5 },
            },
            {
              // Mid-sweep: its broom is in the picture, behind it.
              who: "zest",
              pose: "idle",
              asleep: true,
              layer: "mid",
              tilt: 17,
              spot: { x: 41.8, bottom: 26.4, height: 11 },
            },
            {
              // On the way home from the Observatory.
              who: "lotus",
              pose: "idle",
              asleep: true,
              facing: "left",
              layer: "mid",
              tilt: -14,
              spot: { x: 70.2, bottom: 30.6, height: 10 },
            },
            {
              who: "sleeper",
              pose: "idle",
              asleep: true,
              layer: "near",
              tilt: 15,
              spot: { x: 33, bottom: 17.1, height: 14 },
            },
          ],
          props: [
            {
              // A sheep cloud turns over in its sleep.
              picture: "heights-sheep",
              layer: "mid",
              spot: { x: 56.25, bottom: 21.8, height: 12 },
              motion: { kind: "stir", at: 2000 },
            },
            {
              // The small one's sleep bubble, at its nose.
              picture: "heights-bubble",
              layer: "near",
              front: true,
              spot: { x: 34.7, bottom: 17.5, height: 5.2 },
              motion: { kind: "snooze", at: 300 },
            },
          ],
          sounds: [
            {
              // Now over one sleeper, now over another, never together.
              text: "z",
              layer: "mid",
              x: 71.5,
              bottom: 40,
              tilt: 8,
              size: "soft",
              at: 600,
              drift: true,
            },
            {
              text: "z",
              layer: "mid",
              x: 36,
              bottom: 35,
              tilt: -8,
              size: "soft",
              at: 2500,
              drift: true,
            },
            {
              // From the small one, just over its leaves.
              text: "mm~",
              layer: "near",
              x: 33.5,
              bottom: 31,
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
    {
      // Panel 2 · wide, then close · 5.5 s: everyone on the airship asleep,
      // and Astrabun drops in on you, upside down.
      id: "deck",
      panels: [
        {
          backdrop: "heights-deck",
          width: 1,
          ms: 5500,
          // "A snore, a whistle of air, a soft thump."
          cues: [
            { at: 700, cue: "snore", volume: 0.5 },
            { at: 1100, cue: "hop" },
            { at: 1600, cue: "boing" },
          ],
          shake: { at: 1600, strength: "light" },
          // Wide until it has landed, then closer, all of it still in view (a
          // bunny standing on its ears); it speaks once the camera is most of
          // the way there, so its bubble points at it.
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -2, y: 1, zoom: 1.36 },
            at: 2000,
            ms: 1500,
          },
          actors: [
            {
              // Asleep at the wheel, steering perfectly.
              who: "skye",
              pose: "idle",
              asleep: true,
              facing: "right",
              layer: "mid",
              tilt: 11,
              spot: { x: 31.4, bottom: 18.6, height: 21 },
            },
            {
              // Asleep on the mast's yard, upside down, holding on by its feet.
              who: "mystowl",
              pose: "idle",
              mood: "happy",
              layer: "mid",
              tilt: 180,
              noShadow: true,
              spot: { x: 68.7, bottom: 54.9, height: 21 },
            },
            {
              // On the coil of rope; awake, once someone lands on it.
              who: "you",
              pose: "idle",
              mood: "happy",
              moods: [{ at: 3200, mood: "normal" }],
              tilt: 90,
              noShadow: true,
              spot: { x: 47.2, bottom: 21.5, height: 21 },
            },
            {
              who: "astrabun",
              pose: "idle",
              mood: "happy",
              moods: [{ at: 1700, mood: "normal" }],
              tilt: 180,
              // Its mallet away from its bubble's tail.
              mirrored: true,
              noShadow: true,
              fall: { at: 1150, ms: 450 },
              spot: { x: 46.5, bottom: 32, height: 44 },
            },
          ],
          sounds: [
            {
              text: "Zzz",
              layer: "mid",
              x: 69.8,
              bottom: 65,
              tilt: -8,
              size: "soft",
              at: 800,
              drift: true,
            },
            {
              text: "BOING",
              x: 16.5,
              bottom: 47,
              tilt: -7,
              size: "loud",
              at: 1600,
              // Gone before Astrabun speaks.
              until: 2250,
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.opening.onTop",
              left: 3,
              right: 62,
              top: 9,
              at: 2600,
            },
            {
              who: "astrabun",
              line: "story.ch4.opening.awake",
              left: 3,
              right: 62,
              top: 36,
              at: 4000,
            },
          ],
        },
      ],
    },
    {
      // Panel 3 · wide · 5 s: the only other one awake, across the gap.
      id: "awake",
      panels: [
        {
          backdrop: "heights-dock",
          width: 1,
          ms: 5000,
          // "A soft breath; wind."
          cues: [
            { at: 100, cue: "breeze", volume: 0.7 },
            { at: 700, cue: "gasp", volume: 0.35 },
          ],
          // From you, slowly over to Auralynx.
          camera: {
            from: { x: 14, y: 0, zoom: 1.3 },
            to: { x: -13, y: 3, zoom: 1.3 },
            at: 300,
            ms: 2000,
          },
          actors: [
            {
              who: "astrabun",
              pose: "idle",
              facing: "right",
              mood: "normal",
              layer: "mid",
              spot: { x: 38.2, bottom: 18.4, height: 27 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              mood: "normal",
              layer: "mid",
              spot: { x: 43, bottom: 16.2, height: 27 },
            },
            {
              // Eyes shut, perfectly still.
              who: "auralynx",
              pose: "sit",
              mood: "happy",
              layer: "mid",
              noShadow: true,
              afloat: true,
              spot: { x: 61, bottom: 24.4, height: 27 },
            },
          ],
          props: [
            {
              picture: "heights-perch",
              layer: "mid",
              afloat: true,
              spot: { x: 61, bottom: 0.2, height: 33.33 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.ch4.opening.yawned",
              left: 4,
              right: 44,
              top: 5,
              at: 2300,
            },
            {
              who: "auralynx",
              line: "story.ch4.opening.tooFull",
              left: 4,
              right: 44,
              top: 32,
              at: 3500,
            },
            {
              who: "auralynx",
              line: "story.ch4.opening.lastWord",
              left: 60.5,
              right: 3,
              top: 52,
              at: 4900,
            },
          ],
        },
      ],
    },
    {
      // Panel 4 · medium · 3.5 s: something crosses Astrabun's face; then it
      // grins too wide and is gone.
      id: "catch-me",
      panels: [
        {
          backdrop: "heights-dock",
          width: 1,
          ms: 5200,
          // "A hop, then nothing."
          cues: [{ at: 4500, cue: "hop" }],
          camera: {
            from: { x: 9, y: -3, zoom: 1.4 },
            to: { x: 9, y: -3, zoom: 1.4 },
            ms: 1000,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              mood: "normal",
              spot: { x: 27.5, bottom: 17.4, height: 27 },
            },
            {
              who: "astrabun",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 1400, mood: "happy" }],
              blinkOff: { at: 4500 },
              spot: { x: 38, bottom: 16.8, height: 27 },
            },
          ],
          sounds: [
            {
              text: "fwip",
              // Beside where it stood (with Reduce motion, stands).
              x: 48.5,
              bottom: 17,
              tilt: -9,
              size: "loud",
              at: 4600,
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.opening.anyway",
              left: 56,
              right: 4,
              top: 12,
              at: 1800,
            },
            {
              who: "astrabun",
              line: "story.ch4.opening.catchMe",
              left: 56,
              right: 4,
              top: 40,
              at: 3100,
            },
          ],
        },
      ],
    },
  ],
};
