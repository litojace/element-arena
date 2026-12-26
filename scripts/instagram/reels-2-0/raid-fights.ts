/**
 * Reel 2's fights, played to a script (script.ts), each one small story: a
 * boss warns, the friends get out, one just in time, its blow lands, and a
 * friend's big move answers it. Other friends for every boss.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Scene } from "./scene";
import { scripted, type Fight } from "./scripted";

const FIGHTS: Record<string, Fight> = {
  // It charges at the little mouse, who is off at the last moment; the pillar
  // is not, and there it stands, dizzy, as they all let go at it.
  "cragmuff-charge": {
    // It charges the bait, who dashes out from under its horns: it hits the
    // stone instead, and lies there dizzy. Then one answer at a time.
    on: {
      boss: "grumblecrag",
      cue: {
        stands: [1300, 420],
        attacks: [{ kind: "charge", lands: 0.75 }],
        travels: true,
      },
    },
    seconds: 4.15,
    blow: 1.1,
    path: [
      [0, 1262, 540, 800],
      [0.75, 1262, 545, 800],
      [1.25, 1145, 600, 710],
      [3.8, 1140, 605, 690],
    ],
    actors: [
      {
        name: "zappy_z",
        champion: "voltkit",
        starts: [1155, 750],
        acts: [
          { at: 0.9, dash: [1000, 700] },
          { at: 1.25, run: [1010, 725] },
          { at: 1.6, cast: ULT_SLOT, aim: "boss" },
          { at: 3.4, jump: true },
        ],
      },
      // These two sprint across the lane, one each way.
      {
        name: "bubbles",
        champion: "tidefin",
        starts: [1110, 685],
        acts: [
          { at: -0.05, run: [1280, 640] },
          { at: 1.3, cast: ULT_SLOT, aim: "boss" },
          { at: 3.5, jump: true },
        ],
      },
      {
        name: "shardy",
        champion: "auralynx",
        starts: [1320, 800],
        acts: [
          { at: -0.05, run: [1040, 820] },
          { at: 2.8, cast: 0, aim: "boss" },
          { at: 3.45, jump: true },
        ],
      },
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [1290, 715],
        acts: [
          { at: 0.35, run: [1265, 800] },
          { at: 2.0, cast: 0, aim: "boss" },
          { at: 3.55, jump: true },
        ],
      },
    ],
  },
  // Its ripple hunts the pangolin, who gets out; it bursts up, and a shell
  // does not mind. Claws, leaves, and the magnet holds it fast.
  "tidelotl-dive": {
    on: {
      boss: "tidewyrm",
      cue: {
        stands: [800, 380],
        attacks: [{ kind: "dive", lands: 0.64 }],
        facesUs: true,
        travels: true,
      },
    },
    seconds: 3,
    blow: 0.64,
    path: [
      [0, 800, 600, 690],
      [0.6, 800, 600, 700],
      [1.2, 790, 580, 780],
      [3, 775, 580, 740],
    ],
    actors: [
      {
        name: "fern",
        champion: "pangrove",
        starts: [800, 600],
        acts: [
          { at: -0.24, run: [925, 690] },
          { at: 0.95, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "wattson",
        champion: "coilemur",
        starts: [900, 500],
        acts: [
          { at: -0.6, run: [675, 630] },
          { at: 1.95, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "shardy",
        champion: "auralynx",
        starts: [860, 710],
        acts: [
          { at: -0.5, run: [800, 790] },
          { at: 1.3, run: [800, 715] },
          { at: 1.65, cast: 1, aim: "boss" },
        ],
      },
      {
        name: "tank",
        champion: "terradon",
        starts: [690, 700],
        acts: [
          { at: -0.5, run: [675, 765] },
          { at: -0.15, cast: 1, aim: "boss" },
        ],
      },
    ],
  },
  // Ink bursts out of it; they are just outside. They step in: a leap, a
  // sunrise, a quill, and the big moth flare bursts on it.
  "inkpurr-pulse": {
    on: {
      boss: "gloomshade",
      cue: {
        stands: [800, 420],
        attacks: [{ kind: "pulse", lands: 0.86 }],
        facesUs: true,
      },
    },
    seconds: 3.05,
    blow: 0.86,
    path: [
      [0, 800, 530, 800],
      [0.9, 800, 530, 800],
      [1.5, 800, 530, 730],
      [2.4, 800, 505, 650],
      [3.05, 800, 500, 630],
    ],
    actors: [
      {
        name: "glim",
        champion: "lumoth",
        starts: [760, 560],
        acts: [
          { at: -0.5, run: [690, 710] },
          { at: 0.3, cast: ULT_SLOT, aim: "boss" },
          { at: 1.05, run: [705, 635] },
        ],
      },
      {
        name: "sky",
        champion: "halcyra",
        starts: [840, 570],
        acts: [
          { at: -0.3, run: [910, 730] },
          { at: 1.1, run: [890, 645] },
          { at: 2.25, cast: 0, aim: "boss" },
        ],
      },
      {
        name: "toast",
        champion: "cindrake",
        starts: [690, 480],
        acts: [
          { at: -0.1, run: [625, 640] },
          { at: 1.1, cast: 1, aim: "boss" },
        ],
      },
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [910, 480],
        acts: [
          { at: -0.1, run: [975, 640] },
          { at: 0.95, run: [905, 500] },
          { at: 1.7, cast: 2, aim: "boss" },
        ],
      },
    ],
  },
  // Stars fall in a ring and the safe place is the middle: they run in, the
  // last one in one hop. The moon comes down on its nightcap.
  "snoozaku-stars": {
    on: {
      boss: "somnara",
      cue: {
        stands: [800, 400],
        attacks: [{ kind: "falling-stars", lands: 0.86 }],
        facesUs: true,
      },
    },
    seconds: 3.1,
    blow: 0.86,
    path: [
      [0, 800, 560, 840],
      [0.9, 800, 560, 840],
      [1.5, 800, 520, 740],
      [3.1, 800, 510, 690],
    ],
    actors: [
      {
        name: "mochi",
        champion: "astrabun",
        starts: [800, 590],
        acts: [
          { at: 0, run: [840, 655] },
          { at: 1.95, cast: ULT_SLOT, aim: [800, 470] },
        ],
      },
      {
        name: "frosty",
        champion: "glacelle",
        starts: [600, 700],
        acts: [
          { at: -0.05, run: [720, 595] },
          { at: 1.5, cast: 2, aim: "boss" },
        ],
      },
      {
        name: "napsack",
        champion: "mossloth",
        starts: [1010, 660],
        acts: [
          { at: -0.15, run: [885, 590] },
          { at: 1, cast: 0, aim: [850, 460] },
        ],
      },
      {
        name: "marron",
        champion: "pyranda",
        starts: [900, 822],
        acts: [
          { at: 0.5, dash: [748, 692] },
          { at: 1.25, cast: 0, aim: "boss" },
        ],
      },
    ],
  },
  // A lance of light at the little ghost, who slips aside at the last moment
  // and looks back at it. A flare, a ray, ink; then its wraith,
  // whose first blow swings before the snail (it stands behind it later on).
  "prismell-lance": {
    on: {
      boss: "prismatail",
      cue: {
        stands: [1120, 440],
        attacks: [{ kind: "prism-lance", lands: 0.86 }],
      },
    },
    seconds: 2.4,
    blow: 0.86,
    path: [
      [0, 1120, 560, 700],
      [1.1, 1120, 560, 710],
      [1.6, 1105, 550, 730],
      [2.4, 1085, 525, 680],
    ],
    actors: [
      {
        name: "boo",
        champion: "duskveil",
        starts: [1110, 660],
        acts: [
          { at: 0.42, run: [957, 517] },
          { at: 1.4, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "inkling",
        champion: "shadopus",
        starts: [1210, 690],
        acts: [
          { at: -0.4, run: [1205, 590] },
          { at: 1.65, cast: 1, aim: "boss" },
        ],
      },
      {
        name: "hoot",
        champion: "mystowl",
        starts: [1010, 800],
        acts: [
          { at: -0.4, run: [1030, 750] },
          { at: 1.35, cast: 0, aim: "boss" },
        ],
      },
      {
        name: "toast",
        champion: "cindrake",
        starts: [1290, 640],
        acts: [
          { at: -0.4, run: [1265, 480] },
          { at: 1.0, cast: 0, aim: "boss" },
        ],
      },
    ],
  },
  // They clap where the four stood. Seeds, light, a hop; then one rush breaks
  // the floor under both, worn down already, and their cores open.
  "storm-twins-clap": {
    on: {
      boss: "storm-twins",
      cue: {
        stands: [800, 420],
        attacks: [{ kind: "thunderclap", lands: 0.86 }],
        plain: true,
        stagger: 96.5,
      },
    },
    seconds: 2.75,
    blow: 0.86,
    path: [
      [0, 800, 540, 780],
      [0.9, 800, 540, 780],
      [1.5, 790, 540, 740],
      [2.75, 785, 520, 690],
    ],
    actors: [
      {
        name: "pebble",
        champion: "wombolder",
        starts: [720, 600],
        acts: [
          { at: -0.1, run: [655, 650] },
          { at: 1.3, run: [650, 500] },
          { at: 1.95, cast: ULT_SLOT, aim: [885, 420] },
        ],
      },
      {
        name: "glim",
        champion: "lumoth",
        starts: [890, 560],
        acts: [
          { at: -0.2, run: [930, 700] },
          { at: 1.35, cast: 0, aim: "boss" },
        ],
      },
      {
        name: "sprout",
        champion: "pangrove",
        starts: [770, 560],
        acts: [
          { at: 0.38, run: [780, 730] },
          { at: 1.1, cast: 1, aim: [800, 420] },
        ],
      },
      {
        name: "mochi",
        champion: "astrabun",
        starts: [870, 740],
        acts: [
          { at: -0.3, run: [890, 800] },
          { at: 1.7, cast: 0, aim: [930, 480] },
        ],
      },
    ],
  },
  // A ring of fire rolls out and all four jump it; the blizzard answers, then
  // the long lance.
  "lumiwick-fire": {
    on: {
      boss: "emberwing",
      cue: {
        stands: [1250, 400],
        attacks: [{ kind: "flame-ring", lands: 0.6 }],
        facesUs: true,
      },
    },
    seconds: 3.5,
    blow: 1.75,
    path: [
      [0, 1250, 530, 820],
      [1.2, 1250, 530, 820],
      [1.8, 1250, 550, 770],
      [3.4, 1250, 550, 760],
    ],
    actors: [
      {
        name: "frosty",
        champion: "glacelle",
        starts: [1250, 590],
        acts: [
          { at: 0.3, run: [1160, 740] },
          { at: 1.68, jump: true },
          { at: 2.0, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "sky",
        champion: "halcyra",
        starts: [1330, 600],
        acts: [
          { at: 0.2, run: [1390, 740] },
          { at: 1.75, jump: true },
          { at: 2.45, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "boo",
        champion: "duskveil",
        starts: [1160, 560],
        acts: [
          { at: 0.2, run: [1085, 640] },
          { at: 1.45, jump: true },
          { at: 1.95, cast: 1, aim: "boss" },
        ],
      },
      {
        name: "zappy_z",
        champion: "voltkit",
        starts: [1250, 760],
        acts: [
          { at: 0.2, run: [1275, 770] },
          { at: 1.75, jump: true },
          { at: 2.6, cast: 0, aim: "boss" },
        ],
      },
    ],
  },
};

/** By film. */
export const RAID_FIGHTS: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([film, fight]) => [film, scripted(fight)]),
);
