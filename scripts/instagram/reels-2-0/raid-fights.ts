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
  // It dives at the bait, who tunnels away: it comes up among them, and is
  // held fast by the magnet while the leaves cut it.
  "tidelotl-dive": {
    on: {
      boss: "tidewyrm",
      cue: {
        stands: [800, 380],
        attacks: [{ kind: "dive", lands: 1.23 }],
        travels: true,
      },
    },
    seconds: 3.1,
    blow: 1.23,
    path: [
      [0, 800, 520, 800],
      [0.9, 800, 560, 800],
      [1.3, 800, 590, 760],
      [3, 800, 590, 740],
    ],
    actors: [
      {
        name: "fern",
        champion: "pangrove",
        starts: [800, 600],
        acts: [
          { at: 0.35, run: [925, 690] },
          { at: 1.4, run: [905, 640] },
          { at: 1.75, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "wattson",
        champion: "coilemur",
        starts: [900, 500],
        acts: [
          { at: 0, run: [660, 640] },
          { at: 1.75, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "marron",
        champion: "pyranda",
        starts: [690, 560],
        acts: [
          { at: 0.1, run: [700, 760] },
          { at: 1.6, cast: 0, aim: "boss" },
        ],
      },
      {
        name: "tank",
        champion: "terradon",
        starts: [890, 640],
        acts: [
          { at: 0.1, run: [925, 765] },
          { at: 1, cast: 1, aim: "boss" },
        ],
      },
    ],
  },
  // Ink rings roll out of it; they jump the ring, and the flare bursts on it.
  "inkpurr-pulse": {
    on: {
      boss: "gloomshade",
      cue: {
        stands: [800, 420],
        attacks: [{ kind: "pulse", lands: 1.23 }],
        facesUs: true,
      },
    },
    seconds: 3.1,
    blow: 1.23,
    path: [
      [0, 800, 520, 800],
      [1.2, 800, 520, 800],
      [1.8, 800, 540, 770],
      [3, 800, 540, 750],
    ],
    actors: [
      {
        name: "glim",
        champion: "lumoth",
        starts: [760, 560],
        acts: [
          { at: 0.1, run: [680, 740] },
          { at: 1.5, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "sky",
        champion: "halcyra",
        starts: [840, 570],
        acts: [
          { at: 0.1, run: [910, 740] },
          { at: 1.75, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "toast",
        champion: "cindrake",
        starts: [690, 480],
        acts: [
          { at: 0.3, run: [625, 640] },
          { at: 1.6, cast: 1, aim: "boss" },
        ],
      },
      {
        name: "biscuit",
        champion: "sunbara",
        starts: [910, 480],
        acts: [
          { at: 0.3, run: [975, 690] },
          { at: 2.4, cast: 0, aim: "boss" },
        ],
      },
    ],
  },
  // Its stars fall where they stood; the moon falls on it.
  "snoozaku-stars": {
    on: {
      boss: "somnara",
      cue: {
        stands: [800, 400],
        attacks: [{ kind: "falling-stars", lands: 1.23 }],
        facesUs: true,
      },
    },
    seconds: 3.1,
    blow: 1.23,
    path: [
      [0, 800, 560, 840],
      [1.2, 800, 560, 840],
      [1.9, 800, 520, 740],
      [3, 800, 515, 710],
    ],
    actors: [
      {
        name: "mochi",
        champion: "astrabun",
        starts: [800, 590],
        acts: [
          { at: 0.4, run: [840, 655] },
          { at: 1.6, cast: ULT_SLOT, aim: [800, 470] },
        ],
      },
      {
        name: "frosty",
        champion: "glacelle",
        starts: [690, 640],
        acts: [
          { at: 0.2, run: [715, 590] },
          { at: 1.5, cast: 2, aim: "boss" },
        ],
      },
      {
        name: "napsack",
        champion: "mossloth",
        starts: [920, 650],
        acts: [
          { at: 0.2, run: [885, 590] },
          { at: 1.5, cast: 0, aim: [850, 460] },
        ],
      },
      {
        name: "marron",
        champion: "pyranda",
        starts: [880, 760],
        acts: [
          { at: 0.3, run: [768, 678] },
          { at: 1.9, cast: 0, aim: "boss" },
        ],
      },
    ],
  },
  // A lance of light at the bait, who slips aside at the last moment; out of
  // the dark come ink and a wraith.
  "prismell-lance": {
    on: {
      boss: "prismatail",
      cue: {
        stands: [1120, 440],
        attacks: [{ kind: "prism-lance", lands: 1.23 }],
      },
    },
    seconds: 3.1,
    blow: 1.23,
    path: [
      [0, 1120, 530, 800],
      [1.2, 1120, 530, 800],
      [1.8, 1120, 550, 760],
      [3, 1120, 545, 740],
    ],
    actors: [
      {
        name: "boo",
        champion: "duskveil",
        starts: [1110, 660],
        acts: [
          { at: 0.75, run: [1000, 610] },
          { at: 1.4, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "inkling",
        champion: "shadopus",
        starts: [1240, 720],
        acts: [
          { at: 0, run: [1240, 580] },
          { at: 0.55, cast: 0, aim: "boss" },
          { at: 1.6, cast: 1, aim: "boss" },
        ],
      },
      {
        name: "hoot",
        champion: "mystowl",
        starts: [1215, 790],
        acts: [
          { at: 0, run: [1195, 725] },
          { at: 0.3, cast: 0, aim: "boss" },
          { at: 2.1, cast: 0, aim: "boss" },
        ],
      },
      {
        name: "tank",
        champion: "terradon",
        starts: [1040, 790],
        acts: [
          { at: 0.1, run: [1045, 760] },
          { at: 2.4, cast: 0, aim: "boss" },
        ],
      },
    ],
  },
  // They clap where the four stood; one charges both, the other drags them in.
  "storm-twins-clap": {
    on: {
      boss: "storm-twins",
      cue: {
        stands: [800, 420],
        attacks: [{ kind: "thunderclap", lands: 1.23 }],
      },
    },
    seconds: 3.1,
    blow: 1.23,
    path: [
      [0, 800, 540, 840],
      [1.2, 800, 540, 840],
      [1.8, 800, 560, 790],
      [3, 800, 555, 770],
    ],
    actors: [
      {
        name: "pebble",
        champion: "wombolder",
        starts: [800, 590],
        acts: [
          { at: 0.3, run: [660, 740] },
          { at: 1.5, cast: ULT_SLOT, aim: [715, 420] },
        ],
      },
      {
        name: "wattson",
        champion: "coilemur",
        starts: [880, 600],
        acts: [
          { at: 0.2, run: [960, 720] },
          { at: 1.4, run: [860, 560] },
          { at: 2.2, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "sprout",
        champion: "pangrove",
        starts: [720, 620],
        acts: [
          { at: 0.2, run: [800, 790] },
          { at: 1.5, cast: 1, aim: [885, 420] },
        ],
      },
      {
        name: "mochi",
        champion: "astrabun",
        starts: [960, 620],
        acts: [
          { at: 0.1, run: [890, 800] },
          { at: 2.3, cast: 0, aim: [950, 200] },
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
          { at: 2.1, cast: ULT_SLOT, aim: "boss" },
        ],
      },
      {
        name: "sky",
        champion: "halcyra",
        starts: [1330, 600],
        acts: [
          { at: 0.2, run: [1390, 740] },
          { at: 1.75, jump: true },
          { at: 2.25, cast: ULT_SLOT, aim: "boss" },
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
        name: "hoot",
        champion: "mystowl",
        starts: [1250, 760],
        acts: [
          { at: 0.2, run: [1275, 770] },
          { at: 1.75, jump: true },
          { at: 3.1, cast: 0, aim: "boss" },
        ],
      },
    ],
  },
};

/** By film. */
export const RAID_FIGHTS: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([film, fight]) => [film, scripted(fight)]),
);
