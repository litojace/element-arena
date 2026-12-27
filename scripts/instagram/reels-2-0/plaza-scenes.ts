/** Reel 4's shots of the Plaza, as data (plaza-scene.ts, README.md here). */
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { startsEarly, type Deed, type PlazaScene } from "./plaza-scene";

/** Dances from `from` on, over and over (a dance lasts 2.6 s). */
const dancing = (from: number): Deed[] =>
  [0, 1, 2].map((k) => ({ at: from + 2.7 * k, emote: "💃" }));

export const PLAZA_SCENES: Record<string, PlazaScene> = {
  // Night: everybody on the stage, and the first of them on the big screen.
  // Three have dressed up for it, none in a costume that fills the paws.
  // The stage ends at y 452: feet, or the rings at them, past it hang over its
  // front wall.
  "plaza-dance": {
    seconds: 5,
    warm: 2.5,
    tod: 0.9,
    seed: 1,
    people: [
      {
        id: "Rin",
        character: "tidefin",
        from: [1216, 380],
        deeds: dancing(-2),
      },
      {
        id: "Zap",
        character: "voltkit",
        from: [1424, 380],
        deeds: dancing(-1.4),
      },
      {
        id: "Lumi",
        character: "lumoth",
        skin: "lumoth-arirang",
        from: [1323, 380],
        deeds: dancing(-1.7),
      },
      {
        id: "Coil",
        character: "coilemur",
        skin: "coilemur-alma-mexicana",
        from: [1261, 435],
        deeds: dancing(-2.2),
      },
      {
        id: "Boulder",
        character: "wombolder",
        skin: "wombolder-sun-dynasty",
        from: [1384, 435],
        deeds: dancing(-1.1),
      },
    ],
    // As near as whoever the big screen shows allows (it stands on its left),
    // with the lamps under the Reel's line.
    zoom: 1.68,
    look: { over: [1313, 282] },
  },
  // A run-up, the shot into one corner, the keeper off into the other, and a
  // high five before the game takes the ball back to the middle (1.5 s).
  // Under the Reel's opening they come together and hop about, itching to go.
  "plaza-goal": startsEarly(OPENS, {
    seconds: 3.2,
    // The ball crosses the line.
    blow: 32 / FPS,
    warm: 0.5,
    tod: 0.42,
    seed: 1,
    ball: [2405, 905],
    people: [
      {
        id: "Blaze",
        character: "cindrake",
        from: [2215, 880],
        deeds: [
          { at: -2.9, walk: [2095, 925] },
          { at: -1.9, jump: true },
          { at: -1.1, jump: true },
          { at: -0.5, walk: [2500, 905] },
          { at: 0.72, kick: [175, -48] },
          { at: 0.74, walk: [2424, 938] },
        ],
      },
      {
        id: "Rin",
        character: "tidefin",
        from: [2240, 1050],
        deeds: [
          { at: -2.9, walk: [2130, 1000] },
          { at: -1.5, jump: true },
          { at: -0.5, walk: [2374, 988] },
          { at: 1.3, pair: "highfive", with: "Blaze" },
        ],
      },
      {
        id: "Sunny",
        character: "sunbara",
        from: [2552, 940],
        deeds: [
          { at: -2.9, walk: [2552, 880] },
          { at: 0.1, walk: [2552, 905] },
          { at: 0.66, walk: [2530, 1000] },
          { at: 0.68, jump: true },
        ],
      },
    ],
    zoom: 1.8,
    look: {
      path: [
        [-0.5, 2150, 895],
        [1, 2475, 870],
      ],
      watchedFrom: [2298, 870],
    },
  }),
  // Over the last hurdle together and round the bend. The inner lane is
  // shorter, so the one inside takes the lead; the other keeps a dash for the
  // line and has it by a nose.
  "plaza-race": {
    seconds: 4.4,
    warm: 1,
    tod: 0.42,
    seed: 1,
    people: [
      {
        id: "Zap",
        character: "voltkit",
        from: [430, 1185],
        deeds: [
          { at: -0.79, lap: 0.68 },
          { at: 1.15, dash: true },
          { at: 2.05, dash: true },
          { at: 2.55, walk: [668, 688] },
          { at: 2.9, emote: "💃" },
        ],
      },
      {
        id: "Hal",
        character: "halcyra",
        from: [430, 1120],
        deeds: [
          { at: -0.42, lap: 0.18 },
          { at: 2.55, walk: [622, 764] },
          { at: 3, emote: "GG" },
        ],
      },
      // At the line, clapping them in.
      {
        id: "Coil",
        character: "coilemur",
        from: [716, 815],
        deeds: [
          { at: 0.6, emote: "👏" },
          { at: 3.2, emote: "👏" },
        ],
      },
    ],
    zoom: 1.65,
    look: {
      path: [
        [0.2, 290, 985],
        [1.4, 290, 850],
        [2.8, 618, 755],
      ],
      watchedFrom: [250, 930],
    },
  },
  // Whoever lost the last orb sits by the water instead: a nibble, a bite, and
  // it is no fish: the game's own card says what. The reeling in is left out
  // (plaza-angler.ts).
  "plaza-pond": {
    seconds: 4.8,
    warm: 3,
    tod: 0.42,
    seed: 1,
    people: [],
    angler: {
      character: "pyranda",
      fish: "teapot-hermit",
      casts: -2.3,
      bites: 1.08,
      reels: 1.63,
    },
    zoom: 2,
    look: {
      path: [
        [1.6, 2104, 1376],
        [2.6, 2072, 1372],
      ],
      watchedFrom: [2104, 1376],
    },
    closer: [
      [1.8, 1],
      [2.7, 1.5],
    ],
  },
  // One runner to watch: the first orb, the second, and the last one, which
  // comes down right in front of somebody else's nose.
  "plaza-orbs": {
    seconds: 4,
    warm: 1.5,
    tod: 0.42,
    orbs: [
      [-1.4, 1085, 842],
      [-1.2, 995, 846],
      [0.3, 1160, 915],
    ],
    seed: 1,
    people: [
      {
        id: "Zap",
        character: "voltkit",
        from: [1222, 830],
        deeds: [
          { at: -0.3, walk: [975, 846] },
          { at: 0.66, walk: [1200, 850] },
          { at: 0.8, walk: [1138, 915] },
          { at: 1.85, emote: "💃" },
        ],
      },
      {
        id: "Moss",
        character: "pyranda",
        from: [1270, 1110],
        deeds: [
          { at: 0.6, walk: [1194, 930] },
          { at: 2.1, emote: "GG" },
        ],
      },
    ],
    zoom: 1.9,
    look: {
      path: [
        [0.3, 1085, 865],
        [1.5, 1125, 865],
      ],
      watchedFrom: [1085, 865],
    },
  },
};
