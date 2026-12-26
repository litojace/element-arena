/**
 * Sunbara's three moves for Reel 6, played to a script (script.ts). It looks
 * after its friends: a spring for one who is nearly out, a flash of light for
 * whoever crowds it, sunlight for one who then wins the fight.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Fight } from "./scripted";

/** Slots of the moves cast here (characters.ts). */
const WARM_SPRING = 1;
const DAYBREAK = 2;
const BURROW_RUSH = 0;
const MOCHI_POUND = 1;

export const SUNBARA_FIGHTS: Record<string, Fight> = {
  // It dozes in the snow. A hurt friend runs in with a hunter behind it. A
  // spring opens there; the friend gets its breath back, turns round and
  // pounds the hunter.
  "sunbara-spa": {
    on: { arena: "frostbite-lake" },
    seconds: 5,
    warm: 40,
    blow: 1.85,
    path: [[0, 365, 388, 505]],
    actors: [
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [365, 300],
        acts: [
          { at: -1, look: [365, 700] },
          { at: 1.45, cast: WARM_SPRING, aim: [365, 425] },
          { at: 2.1, look: [365, 700] },
        ],
      },
      {
        name: "mochi_",
        champion: "astrabun",
        health: 0.35,
        starts: [400, 760],
        acts: [
          { at: 0.35, run: [368, 425] },
          { at: 2.1, look: [365, 700] },
          { at: 3.2, cast: MOCHI_POUND, aim: "p3" },
          { at: 3.75, look: [365, 700] },
        ],
      },
      {
        name: "ember_",
        champion: "cindrake",
        side: 1,
        health: 0.03,
        falls: true,
        starts: [340, 860],
        acts: [
          { at: 0.45, run: [350, 540] },
          { at: 2.05, strike: "p2" },
          { at: 2.75, strike: null },
        ],
      },
    ],
  },
  // It dozes. Three creep up and each gets a hit in. Good morning.
  "sunbara-morning": {
    on: { arena: "crystal-hollow" },
    seconds: 4.8,
    warm: 40,
    blow: 2.9,
    path: [
      [0, 800, 575, 450],
      [2.1, 800, 575, 450],
      [2.95, 820, 575, 590],
    ],
    actors: [
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [800, 555],
        acts: [
          { at: -1, look: [800, 900] },
          { at: 2.9, cast: DAYBREAK, aim: [800, 900] },
        ],
      },
      {
        name: "inkling",
        champion: "shadopus",
        side: 1,
        starts: [560, 660],
        acts: [
          { at: -1, look: [735, 590] },
          { at: 0.5, run: [726, 566] },
          { at: 1.35, strike: "me" },
          { at: 1.5, strike: null },
        ],
      },
      {
        name: "boomer",
        champion: "wombolder",
        side: 1,
        health: 0.03,
        falls: true,
        starts: [800, 880],
        acts: [
          { at: 0.7, run: [800, 645] },
          { at: 2.15, strike: "me" },
          { at: 2.3, strike: null },
        ],
      },
      {
        name: "shiny_",
        champion: "auralynx",
        side: 1,
        starts: [1040, 660],
        acts: [
          { at: -1, look: [866, 590] },
          { at: 0.6, run: [880, 556] },
          { at: 1.3, look: [700, 556] },
          { at: 1.75, strike: "me" },
          { at: 1.9, strike: null },
        ],
      },
    ],
  },
  // A friend pinned down by two gets the sun, walks through their shots and
  // sends one flying.
  "sunbara-sun": {
    on: { arena: "ember-forge" },
    seconds: 4.8,
    // The hob has just had its flame.
    warm: 150,
    blow: 1.35,
    path: [[0, 774, 668, 500]],
    actors: [
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [800, 575],
        acts: [
          { at: -1, look: [800, 960] },
          { at: 1.35, cast: ULT_SLOT, aim: "p2" },
          { at: 1.85, look: [800, 960] },
        ],
      },
      {
        name: "tater",
        champion: "wombolder",
        health: 0.5,
        starts: [650, 700],
        acts: [
          { at: -0.95, run: [726, 700] },
          { at: -0.5, look: [726, 960] },
          { at: 2, run: [757, 735] },
          { at: 2.98, cast: BURROW_RUSH, aim: "p3" },
          { at: 3.08, look: [757, 960] },
        ],
      },
      {
        name: "bubbles",
        champion: "tidefin",
        side: 1,
        health: 0.08,
        falls: true,
        starts: [785, 828],
        acts: [
          { at: -0.5, look: "p2" },
          { at: 0.1, strike: "p2" },
          { at: 0.85, strike: null },
          { at: 1.95, strike: "p2" },
          { at: 2.5, strike: null },
        ],
      },
      {
        name: "napsack",
        champion: "mossloth",
        side: 1,
        starts: [885, 790],
        acts: [
          { at: -0.5, look: "p2" },
          { at: 0.3, strike: "p2" },
          { at: 0.5, strike: null },
          { at: 3.45, run: [1010, 825] },
        ],
      },
    ],
  },
};
