/**
 * Chapter 4, panels 15 to 16, the cliffhanger: round the mortar that
 * evening (chapter-4-table.ts), what they will do about the wrong note; far
 * out, a white light that doesn't set; something in the dark, trying its new
 * note; and home, where the fountain misses a beat.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import { fountain } from "../backdrops/plaza-fountain";
import { HUM_IN_THE_DARK } from "../cues/notes";
import type { Comic, ComicPanel } from "../comic-types";
import { nextCard } from "../next-card";
import {
  areYouIn,
  hearNothing,
  nothingAtAll,
  hidesBetter,
  inMyMouth,
  notAKeeper,
  notTheMountain,
  notTheSea,
  everySong,
  theWrongNote,
  weFindIt,
} from "./chapter-4-table";

/** Out over the rail, where a white light doesn't set. */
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
      spot: { x: 38, bottom: HEIGHTS_GROUND.balcony, height: 26 },
    },
    {
      who: "auralynx",
      pose: "idle",
      facing: "left",
      mood: "happy",
      // Its answer is out there, over the rail.
      turns: [{ at: 1250, facing: "right" }],
      spot: { x: 49, bottom: HEIGHTS_GROUND.balcony, height: 26 },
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

/** … and Wombolder sees it too. */
const midnightSun: ComicPanel = {
  ...nobodysSlept,
  ms: 3200,
  cues: [{ at: 0, cue: "breeze", volume: 0.6 }],
  camera: {
    from: { x: -6, y: -24, zoom: 1.6 },
    to: { x: -10, y: -30, zoom: 1.8 },
    ms: 3000,
  },
  actors: nobodysSlept.actors.map((a) => ({
    ...a,
    facing: "right" as const,
    turns: undefined,
    reach: undefined,
  })),
  props: nobodysSlept.props?.map((p) => ({ ...p, motion: undefined })),
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch4.evening.midnightSun",
      left: 3,
      right: 50,
      top: 8,
      at: 700,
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
      until: 1050,
    },
    {
      text: "mm~",
      x: 49,
      bottom: 49,
      tilt: 3,
      size: "soft",
      at: 1400,
      until: 2050,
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
      spot: { x: 21, bottom: HEIGHTS_GROUND.plaza, height: 19 },
      walkIn: { from: 16, ms: 6000 },
    },
    {
      who: "mossloth",
      pose: "idle",
      facing: "right",
      mood: "happy",
      spot: { x: 70, bottom: HEIGHTS_GROUND.plaza, height: 19 },
    },
    {
      who: "voltkit",
      pose: "idle",
      facing: "left",
      mood: "happy",
      spot: { x: 77, bottom: HEIGHTS_GROUND.plaza, height: 19 },
    },
    {
      // At the rim, its back to the water, then it looks round and up.
      who: "sleeper",
      pose: "idle",
      on: "the fountain's rim",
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
    { id: "not-the-mountain", panels: [notTheMountain] },
    { id: "not-the-sea", panels: [notTheSea] },
    { id: "hides-better", panels: [hidesBetter] },
    { id: "in-my-mouth", panels: [inMyMouth] },
    { id: "not-a-keeper", panels: [notAKeeper] },
    { id: "hear-nothing", panels: [hearNothing] },
    { id: "nothing-at-all", panels: [nothingAtAll] },
    { id: "we-find-it", panels: [weFindIt] },
    { id: "every-song", panels: [everySong] },
    { id: "the-wrong-note", panels: [theWrongNote] },
    { id: "are-you-in", panels: [areYouIn] },
    { id: "nobodys-slept", panels: [nobodysSlept] },
    { id: "midnight-sun", panels: [midnightSun] },
    { id: "in-the-dark", panels: [inTheDark] },
    { id: "missed-a-beat", panels: [missedABeat] },
    nextCard({
      chapter: 5,
      element: "light",
      picture: "prismell-shape",
      height: 70,
      cue: "crystalChime",
      volume: 0.6,
    }),
  ],
};
