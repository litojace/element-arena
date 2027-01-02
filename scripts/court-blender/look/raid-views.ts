/** The moments a raid arena is looked at in (raid.spec.ts). */
export interface RaidView {
  /** Where the raiders stand as it begins (world px), you first. */
  raiders: readonly (readonly [number, number])[];
  /** Where the boss stands. */
  boss: readonly [number, number];
  /** Where a pair's second boss stands; left out, where the raid puts it. */
  second?: readonly [number, number];
  /** Ticks played before the picture (30 a second). */
  ticks: number;
  /** Cover the boss has broken already. */
  broken?: readonly number[];
  /** Nobody walks: all stand where they were put. */
  still: boolean;
  /** The attack the boss has just begun, as the server names it. */
  attack?: string;
  /** The chapter the boss is in, its health to match (1 where not said). */
  chapter?: 2 | 3;
  /** The last chapter at Peril 3, this many seconds in: Cragmuff's ring closes. */
  closing?: number;
}

export const RAID_VIEWS: Record<string, RaidView> = {
  // The middle: the floor all look at, the boss on it.
  middle: {
    raiders: [
      [690, 640],
      [905, 700],
    ],
    boss: [960, 470],
    ticks: 40,
    still: true,
  },
  // Open ground, no wall and as little cover as there is.
  open: {
    raiders: [
      [800, 700],
      [690, 760],
    ],
    boss: [940, 760],
    ticks: 40,
    still: true,
  },
  back: {
    raiders: [
      [760, 90],
      [900, 130],
    ],
    boss: [1010, 180],
    ticks: 40,
    still: true,
  },
  // The gate in the back wall, nobody in front of it.
  gate: {
    raiders: [
      [620, 150],
      [1000, 170],
    ],
    boss: [1330, 330],
    ticks: 40,
    still: true,
  },
  // As high as the camera looks in play.
  top: {
    raiders: [
      [800, 30],
      [960, 60],
    ],
    boss: [1230, 200],
    ticks: 40,
    still: true,
  },
  corner: {
    raiders: [
      [90, 820],
      [250, 760],
    ],
    boss: [420, 780],
    ticks: 40,
    still: true,
  },
  east: {
    raiders: [
      [1500, 450],
      [1400, 560],
    ],
    boss: [1290, 420],
    ticks: 40,
    still: true,
  },
  west: {
    raiders: [
      [100, 450],
      [200, 560],
    ],
    boss: [310, 420],
    ticks: 40,
    still: true,
  },
  // Behind a piece of cover and in front of it, two of the others broken.
  cover: {
    raiders: [
      [530, 232],
      [560, 420],
    ],
    boss: [660, 300],
    broken: [2, 4],
    ticks: 40,
    still: true,
  },
  // The raid itself, some seconds in.
  fight: {
    raiders: [
      [640, 600],
      [720, 700],
    ],
    boss: [1000, 470],
    ticks: 150,
    still: false,
  },
  // The raid close by each side wall, the lower half of it in sight.
  "left-wall": {
    raiders: [
      [110, 560],
      [240, 660],
    ],
    boss: [430, 600],
    ticks: 30,
    still: false,
  },
  "right-wall": {
    raiders: [
      [1490, 560],
      [1360, 660],
    ],
    boss: [1170, 600],
    ticks: 30,
    still: false,
  },
  // The slam's ring over the arena's middle, half filled.
  slam: {
    raiders: [
      [650, 560],
      [990, 640],
    ],
    boss: [800, 520],
    broken: [2],
    ticks: 24,
    still: true,
    attack: "slam",
  },
  // Prismell's fan and his lance, half filled, by the front left corner.
  ...Object.fromEntries(
    (["fan-display", "prism-lance"] as const).map((attack) => [
      attack,
      {
        raiders: [
          [300, 700],
          [470, 760],
        ],
        boss: [620, 560],
        ticks: 20,
        still: true,
        attack,
      },
    ]),
  ),
  // The Storm Twins' attacks, each as its warning runs or while it is live.
  ...Object.fromEntries(
    (
      [
        ["twins-calm", 40],
        ["twin-rush", 24, "twin-rush"],
        ["chain-lightning", 24, "chain-lightning"],
        ["thunderclap", 22, "thunderclap"],
        ["link-beam-warned", 22, "link-beam"],
        ["link-beam-live", 60, "link-beam"],
        ["static-field-warned", 22, "static-field"],
        ["static-field-live", 80, "static-field"],
        ["polarity", 40, "polarity"],
      ] as const
    ).map(([name, ticks, attack]) => [
      name,
      {
        raiders: [
          [740, 620],
          [900, 690],
        ],
        boss: [640, 440],
        second: [1010, 450],
        ticks,
        still: true,
        attack,
      },
    ]),
  ),
  // The boss as close to the back wall as it gets.
  "back-wall": {
    raiders: [
      [560, 150],
      [1010, 190],
    ],
    boss: [800, 70],
    ticks: 40,
    still: true,
  },
  // Crabalot's High Tide: as its warning runs, and with the water up.
  ...Object.fromEntries(
    [
      ["tide-warned", 45],
      ["tide-up", 100],
    ].map(([name, ticks]) => [
      name,
      {
        raiders: [
          [470, 645],
          [640, 700],
        ],
        boss: [800, 520],
        ticks,
        still: true,
        attack: "hightide",
      },
    ]),
  ),
  // The closing ring, nearly as small as it gets.
  ring: {
    raiders: [
      [700, 560],
      [900, 610],
    ],
    boss: [930, 430],
    ticks: 40,
    still: true,
    closing: 85,
  },
  // The raid on, in its later chapters.
  ...Object.fromEntries(
    ([2, 3] as const).map((chapter) => [
      `chapter${chapter}`,
      {
        raiders: [
          [640, 600],
          [720, 700],
        ],
        boss: [1000, 470],
        ticks: 100,
        still: false,
        chapter,
      },
    ]),
  ),
};
