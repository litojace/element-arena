/** Reel 1's two fights, second by second (scripted.ts). */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { scripted, type Fight } from "./scripted";

/** Slots in characters.ts: Sunbara's flash of light, Terradon's quake. */
const DAYBREAK = 2,
  AFTERSHOCK = 2;

export const ROSTER_FIGHTS = {
  // Its opening: four of them at it at once. Then a bunny with a mallet drops a
  // moon on the other three, and the tortoise shakes the ground.
  "roster-open": {
    // Clear floor all round, but for the ponds.
    on: { arena: "tide-pools", ffa: true },
    seconds: 5.6,
    warm: 40,
    blow: 82 / 30,
    path: [
      // All four whole in the opening's window.
      [0, 800, 583, 590],
      [2.0, 800, 583, 590],
      [2.6, 800, 530, 490],
    ],
    actors: [
      {
        name: "moonpie_",
        champion: "astrabun",
        starts: [800, 590],
        acts: [
          { at: -1, look: "p2" },
          { at: 1.3, strike: "p4" },
          { at: 1.6, strike: null },
          { at: 2.367, cast: ULT_SLOT, aim: [800, 480] },
          { at: 4.35, strike: "p2" },
          { at: 4.65, strike: null },
        ],
      },
      {
        name: "tofu_tank",
        champion: "terradon",
        starts: [800, 415],
        acts: [
          { at: -1, look: "me" },
          { at: 0.9, strike: "p3" },
          { at: 1.2, strike: null },
          { at: 3.1, run: [800, 385] },
          { at: 3.6, cast: AFTERSHOCK, aim: "me" },
        ],
      },
      {
        name: "zappy_z",
        champion: "voltkit",
        starts: [705, 505],
        acts: [
          { at: -1, look: "p4" },
          { at: 0.1, strike: "p4" },
          { at: 0.35, strike: null },
          // Out of the fire that goes for the tortoise.
          { at: 1.1, run: [695, 520] },
          { at: 1.7, strike: "p4" },
          { at: 1.95, strike: null },
          { at: 3.1, run: [705, 530] },
          { at: 4.8, strike: "me" },
        ],
      },
      {
        name: "toastie",
        champion: "cindrake",
        starts: [880, 500],
        acts: [
          { at: -1, look: "p3" },
          { at: 0.5, strike: "me" },
          { at: 0.8, strike: null },
          { at: 1, run: [880, 500] },
          { at: 2, strike: "p2" },
          { at: 2.3, strike: null },
          { at: 3.1, run: [890, 520] },
          { at: 4.1, look: "me" },
        ],
      },
    ],
  },
  // Its last shot: three friends, every one easy to tell. The octopus calls up
  // its kraken and throws the bunny at a rock; they trade a few blows; the sun
  // has the last word.
  "roster-brawl": {
    on: { arena: "sandstorm-canyon", ffa: true },
    seconds: 3.6,
    // Early: the canyon's lower wind still sleeps, and its upper one blows above
    // the picture.
    warm: 40,
    blow: 0.99,
    path: [[0, 790, 567, 600]],
    actors: [
      {
        name: "inkling",
        champion: "shadopus",
        starts: [800, 485],
        acts: [
          { at: -1, look: [800, 900] },
          { at: 0.22, cast: ULT_SLOT, aim: [850, 820] },
          { at: 1.27, run: [800, 535] },
          { at: 1.52, strike: "p2" },
          { at: 1.82, strike: null },
        ],
      },
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [690, 660],
        acts: [
          { at: -1, look: [800, 440] },
          { at: 1.17, run: [770, 635] },
          { at: 1.57, strike: "me" },
          { at: 1.92, strike: null },
          { at: 2.47, cast: DAYBREAK, aim: [770, 900] },
        ],
      },
      {
        name: "pebble",
        champion: "astrabun",
        starts: [820, 620],
        acts: [
          { at: -1, look: [800, 440] },
          { at: 1.72, run: [852, 690] },
          { at: 1.92, strike: "p2" },
          { at: 2.32, strike: null },
        ],
      },
    ],
  },
} satisfies Record<string, Fight>;

export const ROSTER_SCENES = Object.fromEntries(
  Object.entries(ROSTER_FIGHTS).map(([name, fight]) => [name, scripted(fight)]),
);
