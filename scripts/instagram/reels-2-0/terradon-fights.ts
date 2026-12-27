/**
 * Terradon's four fights (Reel 5), played to a script (script.ts): each one
 * has its own foes and court, and builds up to its move. It is the colour of
 * sand and wood, so none is on a court of either.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { openedEarly, type Fight } from "./scripted";

const RICOCHET = 0;
const SHELL_UP = 1;
const AFTERSHOCK = 2;
/** Voltkit's and Lumoth's big shots, and Halcyra's. */
const STATIC_LANCE = 0;
const WING_DUST = 0;
const FOCUS_SHOT = 1;

export const TERRADON_FIGHTS: Record<string, Fight> = {
  // It dozes. Two hit it, one after the other; it wakes as a mountain, stands
  // there a moment and walks through all three.
  "terradon-wake": openedEarly(2.4, {
    on: { arena: "frostbite-lake" },
    seconds: 4.8,
    warm: 40,
    blow: 2.15,
    path: [
      [-0.4, 300, 314, 290],
      // Its flower clear of its move's name.
      [0.15, 288, 335, 450],
      [2.45, 288, 335, 450],
      [3.4, 290, 518, 560],
    ],
    actors: [
      {
        name: "tofu_tank",
        champion: "terradon",
        starts: [252, 290],
        acts: [
          // Under the opening it comes in, and shows its back and its flower.
          { at: -2.4, run: [300, 290] },
          { at: -1.8, look: [300, 100] },
          { at: -1, look: [300, 700] },
          { at: 1.95, cast: ULT_SLOT, aim: [300, 700] },
          { at: 2.6, run: [285, 380] },
          { at: 2.95, run: [325, 425] },
          { at: 3.4, run: [318, 520] },
          { at: 3.9, look: [300, 900] },
        ],
      },
      {
        name: "inkling",
        champion: "shadopus",
        side: 1,
        starts: [250, 640],
        acts: [
          { at: 0.1, run: [280, 400] },
          { at: 1.05, strike: "me" },
          { at: 1.2, strike: null },
        ],
      },
      {
        name: "shiny_",
        champion: "auralynx",
        side: 1,
        starts: [380, 690],
        acts: [
          { at: 0.1, run: [345, 375] },
          { at: 1.5, strike: "me" },
          { at: 1.65, strike: null },
          { at: 2.3, run: [345, 480] },
        ],
      },
      {
        name: "fern",
        champion: "pangrove",
        side: 1,
        starts: [330, 850],
        acts: [{ at: 2, run: [300, 555] }],
      },
    ],
  }),
  // Three keep their distance from the slowest one there is and take turns. It
  // stands there unmoved. Then its shell goes through two of them, off a wall,
  // and through the third.
  "terradon-bank": {
    on: { arena: "neon-rooftop" },
    seconds: 5,
    // No rail sparks where the picture is.
    warm: 225,
    blow: 2.83,
    path: [
      [0, 895, 250, 500],
      [2.65, 895, 250, 500],
      [3, 875, 430, 500],
      [3.45, 775, 690, 500],
    ],
    actors: [
      {
        name: "tofu_tank",
        champion: "terradon",
        starts: [845, 200],
        acts: [
          { at: -1, look: [825, 700] },
          { at: 2.7, cast: RICOCHET, aim: [976, 420] },
          { at: 3.45, look: [790, 1200] },
        ],
      },
      {
        name: "snowdrop",
        champion: "glacelle",
        side: 1,
        starts: [905, 305],
        acts: [
          { at: -1, look: "me" },
          { at: 0.55, strike: "me" },
          { at: 0.65, strike: null },
          { at: 2.6, look: "me" },
        ],
      },
      {
        name: "napoleon",
        champion: "mystowl",
        side: 1,
        starts: [956, 387],
        acts: [
          { at: -1, look: "me" },
          { at: 1.05, strike: "me" },
          { at: 1.15, strike: null },
        ],
      },
      {
        name: "bubbles",
        champion: "tidefin",
        side: 1,
        starts: [925, 465],
        acts: [
          { at: -1, look: "me" },
          { at: 1.55, strike: "me" },
          { at: 1.65, strike: null },
          { at: 2.5, look: [860, -300] },
          { at: 3.7, look: "me" },
        ],
      },
    ],
  },
  // A game of statues. Three sneak up; the ground shakes, and whoever moves is
  // out. One tiptoes on, one hops, and the third has understood.
  "terradon-statues": {
    on: { arena: "crystal-hollow" },
    seconds: 5,
    warm: 40,
    blow: 1.63,
    path: [
      [0, 260, 372, 500],
      [5, 260, 372, 500],
    ],
    actors: [
      {
        name: "tofu_tank",
        champion: "terradon",
        starts: [260, 290],
        acts: [
          { at: -1, look: [260, 800] },
          { at: 1.1, cast: AFTERSHOCK, aim: [260, 800] },
        ],
      },
      {
        name: "coily",
        champion: "coilemur",
        side: 1,
        starts: [170, 775],
        acts: [
          { at: 0.1, run: [175, 425] },
          { at: 3.1, run: [185, 350] },
        ],
      },
      {
        name: "mochi_",
        champion: "astrabun",
        side: 1,
        starts: [350, 730],
        acts: [
          { at: 0.1, run: [345, 492] },
          { at: 2.2, jump: true },
        ],
      },
      {
        name: "tater",
        champion: "wombolder",
        side: 1,
        starts: [260, 790],
        acts: [{ at: 0.1, run: [260, 555] }],
      },
    ],
  },
  // Off for a nap: it tucks in, and three big shots break on its shell. All is
  // quiet. They come and look.
  "terradon-shell": {
    on: { arena: "tide-pools" },
    seconds: 4.8,
    // Between two of the pools' bubblings.
    warm: 150,
    blow: 3.13,
    path: [
      [0, 745, 305, 460],
      [2.3, 745, 305, 460],
      [3.1, 738, 434, 575],
    ],
    actors: [
      {
        name: "tofu_tank",
        champion: "terradon",
        starts: [745, 268],
        acts: [
          { at: -1, look: [745, 700] },
          { at: 1.6, cast: SHELL_UP, aim: [745, 700] },
        ],
      },
      {
        name: "moth_",
        champion: "lumoth",
        side: 1,
        starts: [745, 640],
        acts: [
          { at: 0.2, run: [745, 468] },
          { at: 1.75, cast: WING_DUST, aim: "me" },
          { at: 2.4, run: [745, 398] },
        ],
      },
      {
        name: "zappy_z",
        champion: "voltkit",
        side: 1,
        starts: [620, 640],
        acts: [
          { at: 0.35, run: [660, 440] },
          { at: 1.95, cast: STATIC_LANCE, aim: "me" },
          { at: 2.45, run: [711, 344] },
        ],
      },
      {
        name: "skye",
        champion: "halcyra",
        side: 1,
        starts: [850, 640],
        acts: [
          { at: 0.45, run: [830, 440] },
          { at: 1.9, cast: FOCUS_SHOT, aim: "me" },
          { at: 2.5, run: [776, 335] },
        ],
      },
    ],
  },
};
