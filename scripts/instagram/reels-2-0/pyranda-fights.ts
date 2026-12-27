/**
 * Pyranda's four moves for Reel 3, played to a script (script.ts). It is shy
 * and would rather be left alone; whoever doesn't leave it alone meets the
 * chestnuts.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { openedEarly, type Fight } from "./scripted";

/** Slots of the moves cast here (characters.ts). */
const CHESTNUT_MORTAR = 0;
const HOT_COALS = 1;
const EMBER_CURTAIN = 2;

// Three run at it. It backs away, and its chestnuts walk down the line.
// They see the rings and turn round too late: one each, so that no two are struck at once. Then it is alone again,
// and we come closer.
const STORM: Fight = {
  on: { arena: "frostbite-lake" },
  seconds: 5.6,
  warm: 40,
  blow: 2.5,
  path: [
    [0, 300, 480, 480],
    [1, 300, 480, 480],
    // It stands right of the middle: its move's name is beside it.
    [2, 285, 606, 610],
    [3, 285, 606, 610],
    [3.9, 300, 445, 370],
  ],
  actors: [
    {
      name: "marron",
      champion: "pyranda",
      starts: [300, 480],
      acts: [
        { at: -1, look: [300, 900] },
        { at: 1, run: [300, 395] },
        { at: 1.55, cast: ULT_SLOT, aim: [300, 900] },
      ],
    },
    {
      name: "coily",
      champion: "coilemur",
      side: 1,
      health: 0.1,
      falls: true,
      starts: [300, 850],
      acts: [
        { at: 0.4, run: [300, 535] },
        { at: 2.15, run: [300, 640] },
      ],
    },
    {
      name: "boomer",
      champion: "wombolder",
      side: 1,
      health: 0.05,
      falls: true,
      starts: [180, 850],
      acts: [
        { at: 0.4, run: [248, 690] },
        { at: 2.2, run: [230, 860] },
      ],
    },
    {
      name: "sprout",
      champion: "pangrove",
      side: 1,
      starts: [420, 860],
      acts: [
        { at: 1.2, run: [412, 780] },
        { at: 2.5, run: [450, 884] },
        { at: 3.2, run: [600, 820] },
      ],
    },
  ],
};

export const PYRANDA_FIGHTS: Record<string, Fight> = {
  // Under the opening it comes in alone, looks both ways, and seems relieved.
  // Then one pokes it and hides behind the stone frog, where no ember comes
  // through. The chestnut goes over. Its friend sees the ring and leaves.
  "pyranda-mortar": openedEarly(1.55, {
    on: { arena: "tide-pools" },
    seconds: 4.9,
    warm: 40,
    blow: 3.05,
    path: [
      [0.4, 800, 599, 290],
      [1, 800, 646, 490],
    ],
    actors: [
      {
        name: "marron",
        champion: "pyranda",
        starts: [752, 575],
        acts: [
          { at: -1.55, run: [800, 575] },
          { at: -1.1, look: [600, 575] },
          { at: -0.5, look: [1000, 575] },
          { at: 0.1, look: [800, 960] },
          { at: 1.6, strike: "p2" },
          { at: 2.35, strike: null },
          { at: 2.4, cast: CHESTNUT_MORTAR, aim: "p2" },
          { at: 3.1, look: [800, 960] },
        ],
      },
      {
        name: "lullabye",
        champion: "duskveil",
        side: 1,
        health: 0.02,
        falls: true,
        starts: [890, 870],
        acts: [
          { at: 0.3, run: [895, 715] },
          { at: 0.9, strike: "me" },
          { at: 1.15, strike: null },
          { at: 1.3, run: [800, 780] },
          { at: 1.7, look: [800, 960] },
        ],
      },
      {
        name: "slushie",
        champion: "glacelle",
        side: 1,
        starts: [700, 875],
        acts: [
          { at: 0.6, run: [712, 790] },
          { at: 1.1, look: "p2" },
          { at: 2.55, run: [560, 830] },
        ],
      },
    ],
  }),
  // Three shoot at it at once. Its curtain burns up the lot, and one ember
  // comes back out.
  "pyranda-curtain": {
    on: { arena: "crystal-hollow" },
    seconds: 5,
    warm: 40,
    blow: 1.6,
    path: [
      [0, 600, 495, 480],
      [1.9, 600, 495, 480],
      [2.7, 600, 522, 480],
    ],
    actors: [
      {
        name: "marron",
        champion: "pyranda",
        starts: [600, 420],
        acts: [
          { at: -1, look: [600, 890] },
          { at: 1.6, cast: EMBER_CURTAIN, aim: [600, 890] },
          { at: 3.1, strike: "p3" },
          { at: 3.3, strike: null },
        ],
      },
      {
        name: "zappy_z",
        champion: "voltkit",
        side: 1,
        starts: [566, 870],
        acts: [
          { at: 0.2, run: [556, 630] },
          { at: 1.15, strike: "me" },
          { at: 2.9, strike: null },
          { at: 3.75, run: [420, 550] },
        ],
      },
      {
        name: "bubbles",
        champion: "tidefin",
        side: 1,
        health: 0.03,
        falls: true,
        starts: [605, 870],
        acts: [
          { at: 0.6, run: [603, 665] },
          { at: 1.55, strike: "me" },
          { at: 2.9, strike: null },
        ],
      },
      {
        name: "moonie",
        champion: "lumoth",
        side: 1,
        starts: [780, 830],
        acts: [
          { at: 0.3, run: [674, 625] },
          { at: 1.45, strike: "me" },
          { at: 2.9, strike: null },
          { at: 3.75, run: [800, 610] },
        ],
      },
    ],
  },
  // Two chase it up the roof. It strews its coals between them: one stands in
  // them and shoots on, all the same; the other brakes at the edge, watches,
  // and thinks better of it.
  "pyranda-coals": {
    on: { arena: "neon-rooftop" },
    seconds: 5,
    // No rail sparks where the picture is.
    warm: 225,
    blow: 1.57,
    path: [
      [0, 270, 398, 520],
      [2.9, 270, 398, 520],
      [3.8, 270, 375, 430],
    ],
    actors: [
      {
        name: "marron",
        champion: "pyranda",
        starts: [270, 420],
        acts: [
          { at: 0.2, run: [270, 305] },
          { at: 1.2, cast: HOT_COALS, aim: [270, 485] },
          { at: 1.7, look: [270, 900] },
        ],
      },
      {
        name: "inkling",
        champion: "shadopus",
        side: 1,
        health: 0.12,
        falls: true,
        starts: [250, 730],
        acts: [
          { at: 0.1, run: [255, 510] },
          { at: 1.75, strike: "me" },
        ],
      },
      {
        name: "mochi_",
        champion: "astrabun",
        side: 1,
        starts: [365, 800],
        acts: [
          { at: 0.3, run: [364, 606] },
          { at: 1.7, look: "p2" },
          { at: 3.1, run: [385, 850] },
        ],
      },
    ],
  },
  "pyranda-storm": STORM,
  // The same storm for the Reel's cover, with room for a line over its head.
  // The first one gets away to the side: nobody lies in the picture's middle.
  "pyranda-cover": {
    ...STORM,
    path: [[0, 315, 508, 610]],
    actors: STORM.actors.map((actor) =>
      actor.name === "coily"
        ? {
            ...actor,
            health: undefined,
            falls: undefined,
            acts: [
              { at: 0.4, run: [385, 590] },
              { at: 2.15, run: [452, 625] },
              { at: 2.65, look: [452, 900] },
            ],
          }
        : actor,
    ),
  },
};
