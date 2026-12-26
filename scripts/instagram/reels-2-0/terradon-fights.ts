/**
 * Terradon's three fights (Reel 5), played to a script (script.ts): each one
 * has its own foes and court, and builds up to its move. It is the colour of
 * sand and wood, so none is on a court of either.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Fight } from "./scripted";

const RICOCHET = 0;
const SHELL_UP = 1;
/** Voltkit's and Lumoth's big shots, and Halcyra's. */
const STATIC_LANCE = 0;
const WING_DUST = 0;
const FOCUS_SHOT = 1;

export const TERRADON_FIGHTS: Record<string, Fight> = {
  // Two run up and beat on the sleeper. It wakes up as a mountain and walks
  // through them, and through a third who comes too late.
  "terradon-wake": {
    on: { arena: "frostbite-lake" },
    seconds: 3.4,
    warm: 40,
    blow: 1.25,
    path: [
      // Its peak stays below the words.
      [0, 290, 352, 620],
      [1.75, 290, 352, 620],
      [2.5, 405, 408, 640],
    ],
    actors: [
      {
        name: "tofu_tank",
        champion: "terradon",
        starts: [235, 330],
        acts: [
          { at: -1, look: [235, 700] },
          { at: 1.05, cast: ULT_SLOT, aim: [235, 700] },
          { at: 1.4, run: [235, 395] },
          { at: 1.9, run: [365, 390] },
          { at: 2.17, run: [430, 425] },
        ],
      },
      {
        name: "inkling",
        champion: "shadopus",
        side: 1,
        starts: [255, 690],
        acts: [
          { at: -0.6, run: [250, 440] },
          { at: 0.4, strike: "me" },
          { at: 1.4, strike: null },
          { at: 2.05, run: [190, 800] },
        ],
      },
      {
        name: "shiny_",
        champion: "auralynx",
        side: 1,
        starts: [410, 660],
        acts: [
          { at: -0.6, run: [335, 345] },
          { at: 0.7, strike: "me" },
          { at: 1.4, strike: null },
          { at: 2.8, run: [600, 150] },
        ],
      },
      // It stops short as the mountain turns to it.
      {
        name: "fern",
        champion: "pangrove",
        side: 1,
        starts: [440, 800],
        acts: [
          { at: 0.4, run: [415, 470] },
          { at: 2.0, strike: "me" },
          { at: 2.35, strike: null },
        ],
      },
    ],
  },
  // Three keep their distance from the slowest one there is. Its shell goes
  // through two of them, off a wall, and through the third.
  "terradon-bank": {
    on: { arena: "neon-rooftop" },
    seconds: 2.9,
    // The upper rail has just had its spark, the lower one's comes after.
    warm: 128,
    blow: 1.65,
    path: [
      [0, 880, 370, 680],
      [1.65, 880, 370, 680],
      [2.45, 870, 555, 680],
    ],
    actors: [
      {
        name: "tofu_tank",
        champion: "terradon",
        starts: [820, 120],
        acts: [
          { at: -1, look: [860, 700] },
          { at: -0.4, run: [835, 135] },
          { at: 0.7, run: [835, 125] },
          { at: 1.45, cast: RICOCHET, aim: [976, 420] },
          { at: 2.2, look: [790, 1200] },
        ],
      },
      {
        name: "snowdrop",
        champion: "glacelle",
        side: 1,
        starts: [890, 310],
        acts: [
          { at: -1, look: "me" },
          { at: -0.15, run: [905, 295] },
          { at: 0.1, strike: "me" },
          { at: 0.7, strike: null },
        ],
      },
      {
        name: "hoot",
        champion: "mystowl",
        side: 1,
        starts: [945, 320],
        acts: [
          { at: -1, look: "me" },
          { at: 0.1, run: [955, 380] },
          { at: 0.5, strike: "me" },
          { at: 1.1, strike: null },
        ],
      },
      {
        name: "splash",
        champion: "tidefin",
        side: 1,
        starts: [910, 505],
        acts: [
          { at: -1, look: "me" },
          { at: 0.9, strike: "me" },
          { at: 1.2, strike: null },
          { at: 1.45, look: [830, 100] },
          { at: 2.5, look: "me" },
        ],
      },
    ],
  },
  // Its back to a rock: everything they have breaks on its shell. They come
  // closer to look, and it bursts out.
  "terradon-shell": {
    on: { arena: "tide-pools" },
    seconds: 3,
    warm: 40,
    blow: 2.06,
    path: [[0, 815, 380, 700]],
    actors: [
      {
        name: "tofu_tank",
        champion: "terradon",
        starts: [800, 268],
        acts: [
          { at: -1, look: [800, 700] },
          { at: 0.5, cast: SHELL_UP, aim: [800, 700] },
        ],
      },
      {
        name: "moth_",
        champion: "lumoth",
        side: 1,
        starts: [800, 540],
        acts: [
          { at: -0.3, strike: "me" },
          { at: 0.05, strike: null },
          { at: 0.65, cast: WING_DUST, aim: "me" },
          { at: 1.3, run: [813, 405] },
        ],
      },
      {
        name: "zappy_z",
        champion: "voltkit",
        side: 1,
        starts: [675, 480],
        acts: [
          { at: -0.15, strike: "me" },
          { at: 0.05, strike: null },
          { at: 0.95, cast: STATIC_LANCE, aim: "me" },
          { at: 1.3, run: [768, 363] },
        ],
      },
      {
        name: "skye",
        champion: "halcyra",
        side: 1,
        starts: [925, 480],
        acts: [
          { at: -0.15, strike: "me" },
          { at: 0.05, strike: null },
          { at: 0.8, cast: FOCUS_SHOT, aim: "me" },
          { at: 1.4, run: [857, 363] },
        ],
      },
    ],
  },
};
