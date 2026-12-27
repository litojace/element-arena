/**
 * Sunbara's four moves for Reel 6, played to a script (script.ts). It looks
 * after its friends: a spring for one who is nearly out, a flash of light for
 * whoever crowds it, sunlight for one who then wins the fight.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { openedEarly, type Fight } from "./scripted";

/** Slots of the moves cast here (characters.ts). */
const YUZU_TOSS = 0;
const WARM_SPRING = 1;
const DAYBREAK = 2;
const BURROW_RUSH = 0;
const MOCHI_POUND = 1;

export const SUNBARA_FIGHTS: Record<string, Fight> = {
  // It dozes in the snow. A hurt friend runs in with a hunter behind it. A
  // spring opens there; the friend gets its breath back, turns round and
  // pounds the hunter.
  "sunbara-spa": openedEarly(2.4, {
    on: { arena: "frostbite-lake" },
    seconds: 5,
    warm: 40,
    blow: 1.85,
    path: [
      [-0.4, 290, 314, 290],
      [0.15, 290, 388, 505],
    ],
    actors: [
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [242, 300],
        acts: [
          // Under the opening it strolls in and hops for us.
          { at: -2.4, run: [290, 300] },
          { at: -1.9, look: [290, 700] },
          { at: -1.3, jump: true },
          { at: 1.45, cast: WARM_SPRING, aim: [290, 425] },
          { at: 2.1, look: [290, 700] },
        ],
      },
      {
        name: "mochi_",
        champion: "astrabun",
        health: 0.35,
        starts: [325, 760],
        acts: [
          { at: 0.35, run: [293, 425] },
          { at: 2.1, look: [290, 700] },
          { at: 3.2, cast: MOCHI_POUND, aim: "p3" },
          { at: 3.75, look: [290, 700] },
        ],
      },
      {
        name: "ember_",
        champion: "cindrake",
        side: 1,
        health: 0.03,
        falls: true,
        starts: [265, 860],
        acts: [
          { at: 0.45, run: [275, 540] },
          { at: 2.05, strike: "p2" },
          { at: 2.75, strike: null },
        ],
      },
    ],
  }),
  // It dozes. Three creep up and each gets a hit in. Good morning.
  // The picture is wide before the light comes, or it would hide how far they
  // are thrown.
  "sunbara-morning": {
    on: { arena: "crystal-hollow" },
    seconds: 4.8,
    warm: 40,
    blow: 2.9,
    path: [
      [0, 828, 575, 450],
      [1.8, 828, 575, 450],
      [2.6, 834, 575, 630],
    ],
    actors: [
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [828, 555],
        acts: [
          { at: -1, look: [828, 900] },
          { at: 2.9, cast: DAYBREAK, aim: [828, 900] },
        ],
      },
      {
        name: "coily",
        champion: "coilemur",
        side: 1,
        starts: [588, 660],
        acts: [
          { at: -1, look: [763, 590] },
          { at: 0.5, run: [754, 566] },
          { at: 1.35, strike: "me" },
          { at: 1.5, strike: null },
        ],
      },
      {
        name: "lullabye",
        champion: "duskveil",
        side: 1,
        health: 0.03,
        falls: true,
        starts: [828, 880],
        acts: [
          { at: 0.7, run: [828, 645] },
          { at: 2.15, strike: "me" },
          { at: 2.3, strike: null },
        ],
      },
      {
        name: "plume",
        champion: "halcyra",
        side: 1,
        starts: [1068, 660],
        acts: [
          { at: -1, look: [894, 590] },
          { at: 0.6, run: [908, 556] },
          { at: 1.3, look: [728, 556] },
          { at: 1.75, strike: "me" },
          { at: 1.9, strike: null },
        ],
      },
    ],
  },
  // One zaps it, and zaps it again. It takes the yuzu off its head and throws
  // it: the other one is out, and it feels better itself. The next one in line
  // has seen enough.
  "sunbara-yuzu": {
    on: { arena: "tide-pools" },
    seconds: 5,
    // Between two of the pools' bubblings.
    warm: 150,
    blow: 1.97,
    path: [
      // Sunbara far enough down that the zaps never push it into the words.
      [0, 800, 400, 440],
      [5, 800, 400, 440],
    ],
    actors: [
      {
        name: "biscuit",
        champion: "sunbara",
        health: 0.5,
        starts: [800, 365],
        acts: [
          { at: -1, look: [800, 800] },
          { at: 1.8, cast: YUZU_TOSS, aim: "p2" },
          { at: 2.3, look: [800, 800] },
          { at: 2.9, jump: true },
        ],
      },
      {
        name: "zappy_z",
        champion: "voltkit",
        side: 1,
        health: 0.005,
        falls: true,
        starts: [690, 700],
        acts: [
          { at: -0.1, run: [775, 525] },
          { at: 1, strike: "me" },
          { at: 1.35, strike: null },
        ],
      },
      {
        name: "snowdrop",
        champion: "glacelle",
        side: 1,
        starts: [890, 860],
        acts: [
          { at: 0.9, run: [872, 590] },
          { at: 2.5, look: "p2" },
          { at: 3.1, run: [960, 850] },
        ],
      },
    ],
  },
  // A friend pinned down by two gets the sun, walks through their shots and
  // sends one flying.
  "sunbara-sun": {
    // Its healing is what counts: what the friend takes would bury it.
    quiet: ["p2"],
    on: { arena: "ember-forge" },
    seconds: 4.8,
    warm: 150,
    blow: 1.35,
    path: [
      // Low enough that the sunlight's arch stays clear of the words.
      [0, 1262, 594, 500],
      [1.9, 1262, 594, 500],
      [2.7, 1262, 628, 500],
    ],
    actors: [
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [1296, 535],
        acts: [
          { at: -1, look: [1296, 920] },
          { at: 1.35, cast: ULT_SLOT, aim: "p2" },
          { at: 1.85, look: [1296, 920] },
        ],
      },
      {
        name: "tater",
        champion: "wombolder",
        health: 0.5,
        starts: [1165, 645],
        acts: [
          { at: -0.95, run: [1240, 645] },
          { at: -0.5, look: [1240, 920] },
          { at: 2, run: [1207, 672] },
          { at: 2.98, cast: BURROW_RUSH, aim: "p3" },
          { at: 3.08, look: [1207, 920] },
        ],
      },
      {
        name: "bubbles",
        champion: "tidefin",
        side: 1,
        health: 0.05,
        falls: true,
        starts: [1255, 725],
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
        starts: [1370, 655],
        acts: [
          { at: -0.5, look: "p2" },
          { at: 0.3, strike: "p2" },
          { at: 0.5, strike: null },
          { at: 3.45, run: [1500, 690] },
        ],
      },
    ],
  },
};
