/**
 * Chapter 4, panels 15 to 16, the cliffhanger: round the mortar that
 * evening, what they will do about the wrong note; far out, a white light
 * that doesn't set; something in the dark, trying its new note; and home,
 * where the fountain misses a beat.
 */
import { fountain } from "../backdrops/plaza-fountain";
import { HUM_IN_THE_DARK } from "../cues/notes";
import type { Comic, ComicActor, ComicPanel } from "../comic-types";
import { nextCard } from "../next-card";

/** On the Nest's deck, round the mortar (heights-nest.ts). */
const seated = (
  who: ComicActor["who"],
  x: number,
  bottom: number,
): ComicActor => ({
  who,
  pose: "sit",
  facing: x < 50 ? "right" : "left",
  mood: "normal",
  spot: { x, bottom, height: 21 },
});

/** Panel 15 · medium · eye level · 9 s · round the mortar. */
const weFindIt: ComicPanel = {
  backdrop: "heights-nest",
  width: 1,
  ms: 5600,
  cues: [
    { at: 0, cue: "breeze", volume: 0.5 },
    { at: 4500, cue: "cup" },
  ],
  camera: {
    from: { x: 0, y: 7, zoom: 1.24 },
    to: { x: 0, y: 7, zoom: 1.34 },
    ms: 4000,
  },
  actors: [
    {
      // Fed, and asleep in earnest.
      who: "snoozaku",
      pose: "sit",
      facing: "down",
      spot: { x: 50, bottom: 36.2, height: 24 },
    },
    seated("you", 19.5, 25.5),
    {
      // The first to stand up.
      ...seated("wombolder", 28, 24),
      holds: [{ at: 300, pose: "idle" }],
      mood: "focus",
    },
    seated("tidefin", 39.5, 22.6),
    seated("astrabun", 60.5, 22.6),
    seated("auralynx", 72, 24),
    {
      ...seated("mystowl", 80.5, 25.5),
      // It looks into its tea. There is nothing in the tea.
      mood: "happy",
      moods: [{ at: 4400, mood: "normal" }],
    },
  ],
  props: [
    {
      picture: "heights-mortar",
      front: true,
      spot: { x: 50, bottom: 21.6, height: 15 },
    },
    {
      picture: "heights-tea",
      front: true,
      spot: { x: 77.1, bottom: 24, height: 4.4 },
    },
  ],
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch4.evening.weFindIt",
      left: 3,
      right: 60,
      top: 6,
      at: 600,
    },
    {
      who: "tidefin",
      line: "story.ch4.evening.weStopIt",
      left: 24,
      right: 55.5,
      top: 38,
      at: 1800,
    },
    {
      who: "auralynx",
      line: "story.ch4.evening.outThere",
      left: 60,
      right: 3,
      top: 6,
      at: 2800,
    },
    {
      who: "astrabun",
      line: "story.ch4.evening.theWrongNote",
      left: 54.5,
      right: 23,
      top: 38,
      at: 4000,
    },
  ],
};
/** … and out over the rail, where a white light doesn't set. */
const nobodysSlept: ComicPanel = {
  backdrop: "heights-lookout",
  width: 1,
  ms: 5000,
  cues: [{ at: 0, cue: "breeze", volume: 0.6 }],
  camera: {
    from: { x: 0, y: -3, zoom: 1.08 },
    to: { x: 0, y: -14, zoom: 1.32 },
    at: 1800,
    ms: 2400,
  },
  actors: [
    {
      who: "wombolder",
      pose: "idle",
      facing: "right",
      mood: "normal",
      spot: { x: 35, bottom: 9, height: 26 },
    },
    {
      who: "auralynx",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { x: 46, bottom: 10, height: 26 },
      reach: { by: -1.4, at: 1300 },
    },
  ],
  props: [
    {
      picture: "heights-glare",
      layer: "mid",
      spot: { x: 57.5, bottom: 34.2, height: 24.4 },
      motion: { kind: "brighten", at: 1900 },
    },
  ],
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch4.evening.whereStart",
      left: 6,
      right: 62,
      top: 7,
      at: 400,
    },
    {
      who: "auralynx",
      line: "story.ch4.evening.nobodysSlept",
      left: 42,
      right: 2,
      top: 24,
      at: 1400,
    },
  ],
};

/** Panel 15a · in the dark · 5.5 s: no words, never named. */
const inTheDark: ComicPanel = {
  backdrop: "black",
  width: 1,
  ms: 5500,
  cues: [
    { at: 400, cue: "mm", volume: HUM_IN_THE_DARK },
    { at: 1400, cue: "mm", volume: HUM_IN_THE_DARK },
    { at: 2000, cue: "muffled" },
    // The word never finishes.
    { at: 2400, cue: "mm", volume: HUM_IN_THE_DARK, cutAfter: 420 },
    { at: 2900, cue: "gasp", volume: 0.5 },
  ],
  actors: [],
  sounds: [
    {
      text: "mm~",
      x: 47,
      bottom: 46,
      tilt: 0,
      size: "soft",
      at: 400,
      until: 1250,
    },
    {
      text: "mm~",
      x: 49,
      bottom: 49,
      tilt: 3,
      size: "soft",
      at: 1400,
      until: 2200,
    },
    {
      text: "m",
      x: 48,
      bottom: 46,
      tilt: 0,
      size: "soft",
      at: 2400,
      until: 2900,
      lingers: true,
    },
  ],
};

/** Panel 16 · establishing · eye level · 5 s: home, and nobody looking. */
const missedABeat: ComicPanel = {
  backdrop: "plaza-fountain",
  width: 1,
  ms: 6200,
  cues: [
    { at: 0, cue: "fountain", cutAfter: 2300 },
    { at: 3050, cue: "fountain" },
  ],
  camera: {
    from: { x: 0, y: 0, zoom: 1 },
    to: { x: 0, y: 0, zoom: 1 },
    ms: 1,
  },
  props: [
    ...fountain({
      // The notes back in tune, in their Keepers' colours; the rest is water.
      jets: ["amber", "teal", "violet", "lilac", "plain", "plain", "plain"],
      dipAt: 2000,
    }),
    {
      // Skye's bench, empty yet.
      picture: "fountain-bench",
      front: true,
      spot: { x: 88, bottom: 1, height: 24 },
    },
  ],
  actors: [
    {
      who: "coilemur",
      pose: "idle",
      facing: "left",
      mood: "happy",
      spot: { x: 21, bottom: 20, height: 19 },
      walkIn: { from: 16, ms: 6000 },
    },
    {
      who: "mossloth",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { x: 70, bottom: 22, height: 19 },
    },
    {
      who: "voltkit",
      pose: "idle",
      facing: "left",
      mood: "happy",
      spot: { x: 77, bottom: 21.5, height: 19 },
    },
    {
      // At the rim, its back to the water, then it looks round and up.
      who: "sleeper",
      pose: "idle",
      spot: { x: 43.6, bottom: 17.8, height: 10 },
      beats: [{ at: 3400, pose: "jump" }],
    },
  ],
  caption: "story.ch4.evening.missedABeat",
  captionAt: 3800,
};

export const CHAPTER_4_EVENING: Comic = {
  id: "ch4.evening",
  place: { after: "c4-t8" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.evening.title",
  pages: [
    { id: "we-find-it", panels: [weFindIt] },
    { id: "nobodys-slept", panels: [nobodysSlept] },
    { id: "in-the-dark", panels: [inTheDark] },
    { id: "missed-a-beat", panels: [missedABeat] },
    nextCard({
      element: "light",
      picture: "prismell-shape",
      height: 70,
      caption: "story.ch4.evening.next",
      cue: "crystalChime",
      volume: 0.6,
    }),
  ],
};
