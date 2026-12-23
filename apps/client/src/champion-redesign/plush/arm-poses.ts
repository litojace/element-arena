import type { CharacterId } from "@arena/shared";
import type { ArmRest, RestingArm } from "./arm-rest";

/**
 * How each champion rests its arms (arm-rest.ts), given on the viewer's right
 * from the front and facing left in profile. Pyranda (its chestnut), Sunbara
 * (a hug) and Auralynx (a monk) keep their paws folded.
 */
/** Short digging claws, round at the end: dark horn, and pale. */
const HORN: RestingArm["claws"] = { long: 3, tone: "horn" },
  IVORY: RestingArm["claws"] = { long: 3.4, tone: "ivory" };

export const DOWN: ArmRest = {
  front: {
    spine: [
      [116, 123, 7.6],
      [126, 130, 7.8],
      [132, 141, 7.4],
      [134, 151, 8.4],
      [133.6, 158, 6.6],
    ],
    wrist: 0.62,
  },
  side: {
    spine: [
      [105, 123, 7.8],
      [104, 133, 8],
      [101, 143, 7.4],
      [98, 152, 8.4],
      [96, 158.4, 6.6],
    ],
    wrist: 0.62,
  },
};
/** The same under a bracer: a sleeve ends above it. */
export const BRACED: ArmRest = {
  front: { ...DOWN.front, wrist: 0.66, cuff: 0.44 },
  side: { ...DOWN.side!, wrist: 0.66, cuff: 0.44 },
};

/** Each its own way. */
export const OWN: Partial<Record<CharacterId, ArmRest>> = {
  // Small fists out from the body, elbows bent: about to run.
  voltkit: {
    front: {
      spine: [
        [116, 123, 7],
        [129, 128, 7],
        [140, 137, 6.4],
        [143, 147, 7.6],
        [140, 154, 6.4],
      ],
      wrist: 0.62,
    },
    side: {
      spine: [
        [104, 123, 7.4],
        [112, 133, 7.4],
        [110, 144, 6.8],
        [99, 148, 7.8],
        [92, 146, 6.4],
      ],
      wrist: 0.64,
    },
    far: {
      spine: [
        [88, 124, 7],
        [78, 131, 7],
        [70, 140, 6.4],
        [64, 147, 7.4],
        [60, 150, 6],
      ],
      wrist: 0.64,
    },
  },
  // Fists on its hips.
  cindrake: {
    front: {
      spine: [
        [117, 122, 6.8],
        [132, 126, 7.2],
        [145, 136, 7],
        [138, 147, 7],
        [126, 151, 7.4],
      ],
      wrist: 0.76,
      cuff: 0.54,
    },
    side: {
      spine: [
        [103, 123, 7.6],
        [115, 129, 7.6],
        [121, 139, 7],
        [112, 148, 7],
        [101, 149, 7.2],
      ],
      wrist: 0.76,
      cuff: 0.54,
    },
  },
  // Heavy arms hang to the ground, claws and all.
  terradon: {
    front: {
      spine: [
        [115, 124, 9],
        [129, 131, 9.6],
        [136.6, 142.6, 9.4],
        [138.4, 153, 10.6],
        [136.6, 160.4, 8.2],
      ],
      wrist: 0.6,
      claws: HORN,
    },
    side: {
      spine: [
        [104, 124, 9],
        [101, 135, 9.8],
        [96.6, 144.6, 9.2],
        [91.4, 153.6, 10.6],
        [88.8, 160, 8.2],
      ],
      wrist: 0.6,
      claws: HORN,
    },
    far: {
      spine: [
        [90, 125, 9],
        [81, 133, 8.8],
        [75, 143, 8.4],
        [71, 151, 9.4],
        [69, 156.6, 7.6],
      ],
      wrist: 0.6,
      claws: HORN,
    },
  },
  // Shy: arms held close, paws turned out.
  lumoth: {
    front: {
      spine: [
        [115, 123, 7],
        [125, 131, 7],
        [129, 142, 6.2],
        [135, 150, 6.4],
        [145, 151, 5.8],
      ],
      wrist: 0.58,
    },
    side: {
      spine: [
        [104, 123, 7.2],
        [104, 133, 7.2],
        [103, 143, 6.4],
        [96, 151, 6.6],
        [86, 151, 6],
      ],
      wrist: 0.58,
    },
    far: {
      spine: [
        [88, 125, 7],
        [79, 134, 7],
        [74, 143, 6.2],
        [67, 149, 6.4],
        [59, 149, 5.8],
      ],
      wrist: 0.58,
    },
  },

  // One paw on its hip, the other dangles.
  coilemur: {
    front: {
      spine: [
        [116, 123, 7],
        [129, 129, 7],
        [138, 138, 6.4],
        [143, 147, 7.4],
        [145, 154, 6.2],
      ],
      wrist: 0.6,
    },
    left: {
      spine: [
        [117, 122, 6.8],
        [132, 126, 7],
        [143, 136, 6.8],
        [136, 146, 6.8],
        [125, 150, 7],
      ],
      wrist: 0.72,
    },
    side: {
      spine: [
        [105, 123, 7.4],
        [106, 133, 7.4],
        [102, 143, 6.8],
        [95, 150, 7.4],
        [89, 155, 6.2],
      ],
      wrist: 0.62,
    },
  },
  // A digger's arms, too thick to hang straight: clear of its belt and pouch,
  // which lie over them.
  wombolder: {
    front: {
      spine: [
        [116, 123, 9.4],
        [133, 128, 10],
        [145, 139, 10],
        [148, 150, 11],
        [145, 157.6, 8.8],
      ],
      wrist: 0.6,
      claws: HORN,
    },
    side: {
      spine: [
        [104, 123, 9.4],
        [93, 131, 10],
        [80, 140, 9.6],
        [70, 149, 10.6],
        [66, 156.4, 8.6],
      ],
      wrist: 0.6,
      claws: HORN,
    },
  },
  // Elbows out, paws drooping from the wrist, their claws in sight.
  pangrove: {
    front: {
      spine: [
        [115, 123, 7.4],
        [127, 129, 7.6],
        [134, 139, 7],
        [130, 147, 7],
        [126, 153, 6.8],
      ],
      wrist: 0.7,
      claws: IVORY,
    },
    side: {
      spine: [
        [104, 123, 7.6],
        [108, 133, 7.6],
        [103, 142, 7],
        [92, 145, 7],
        [85, 151, 6.6],
      ],
      wrist: 0.7,
      claws: IVORY,
    },
    far: {
      spine: [
        [88, 125, 7],
        [79, 131, 7],
        [72, 137, 6.4],
        [66, 142, 6.4],
        [62, 148, 6],
      ],
      wrist: 0.7,
      claws: IVORY,
    },
  },
  // The other paw holds its blade: this one hangs easy, a little out.
  tidefin: {
    front: {
      spine: [
        [116, 123, 7.2],
        [128, 130, 7.2],
        [136, 140, 6.8],
        [138, 149, 7.8],
        [135, 156, 6.4],
      ],
      wrist: 0.62,
    },
  },
  // The other holds its mallet: this one hangs close, the paw at its thigh.
  astrabun: {
    front: {
      spine: [
        [115, 123, 7],
        [124, 131, 7],
        [128, 142, 6.6],
        [128, 151, 7.6],
        [125, 158, 6.2],
      ],
      wrist: 0.62,
    },
  },
};
