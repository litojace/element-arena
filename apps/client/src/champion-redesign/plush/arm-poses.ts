import type { ArmRest, RestingArm } from "./arm-rest";

/** Short digging claws, round at the end: dark horn, and pale. */
const HORN: RestingArm["claws"] = { long: 3, tone: "horn" },
  IVORY: RestingArm["claws"] = { long: 3.4, tone: "ivory" };

/**
 * How each champion rests its arms, its own way (the owner, 23 Dec: too many
 * folded their paws on the belly), given on the viewer's right from the front
 * and facing left in profile. Pyranda (its chestnut) and Sunbara (a hug) keep
 * their paws folded, and have none here.
 */
export const ARM_POSES = {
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
        [106.4, 116, 7.3],
        [111.4, 126, 7.3],
        [111.8, 136.4, 7],
        [107.4, 145.4, 6.8],
        [98.4, 149.8, 7.5],
        [91.6, 150.6, 6.6],
      ],
      wrist: 0.68,
      starts: [0.44, 0.38],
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
        [106, 117, 7.4],
        [111.8, 123, 7.1],
        [116.2, 132, 6.6],
        [115.2, 141, 6.4],
        [111, 147, 6.2],
        [102, 148.4, 7.4],
        [95.4, 148.8, 6.4],
      ],
      wrist: 0.72,
      cuff: 0.5,
      starts: [0.5, 0.46],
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
        [105.6, 124, 9],
        [103.2, 135, 9.6],
        [98, 144.8, 9.2],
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
  // Shy: both arms hang close, the paws by its thighs.
  lumoth: {
    front: {
      spine: [
        [115.6, 123, 7],
        [125.6, 131, 7],
        [130.4, 139.6, 6.6],
        [131, 146.6, 6.9],
        [129, 151.6, 6],
      ],
      wrist: 0.62,
    },
    side: {
      spine: [
        [105, 121, 7.2],
        [108.4, 131, 7.2],
        [107, 141, 6.6],
        [102.4, 150, 6.9],
        [98.6, 156, 6],
      ],
      wrist: 0.62,
    },
    far: {
      spine: [
        [88, 125, 7],
        [80, 133, 7],
        [75.4, 142, 6.4],
        [72.4, 150, 6.7],
        [71, 155.8, 5.8],
      ],
      wrist: 0.62,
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
        [105.4, 117, 7.4],
        [108, 128, 7.3],
        [107.4, 139.4, 6.8],
        [102, 148.6, 7.4],
        [97, 154, 6.4],
      ],
      wrist: 0.62,
    },
  },
  // A digger's arms, too thick to hang straight: clear of its belt and pouch,
  // which lie over them.
  wombolder: {
    front: {
      spine: [
        [115, 124.6, 9],
        [130, 130.4, 9.6],
        [141, 140, 9.6],
        [145, 151, 10.8],
        [142.4, 158.4, 8.6],
      ],
      wrist: 0.6,
      claws: HORN,
    },
    side: {
      spine: [
        [106, 117, 9.4],
        [108.6, 128, 9.8],
        [105, 139, 9.2],
        [98, 149, 10],
        [94.6, 156.2, 8.4],
      ],
      wrist: 0.6,
      claws: HORN,
    },
    far: {
      spine: [
        [88, 124, 9],
        [76, 129.6, 9],
        [66, 137.6, 8.8],
        [59, 146.4, 9.8],
        [56, 153, 8.4],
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
        [106.4, 116, 7.3],
        [112, 125.4, 7.3],
        [112.8, 134.4, 7],
        [107.6, 142, 6.8],
        [98.4, 145.6, 7],
        [90.6, 151.4, 6.6],
      ],
      wrist: 0.72,
      starts: [0.36, 0.42],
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
    hold: {
      spine: [
        [115.6, 123, 7.2],
        [126.6, 128.4, 7.2],
        [132.6, 138.4, 6.9],
        [138, 147, 7.2],
        [146, 148.6, 7],
      ],
      wrist: 0.62,
    },
    holdSide: {
      spine: [
        [106, 117, 7.3],
        [110, 126.6, 7.3],
        [106, 137, 7],
        [96.4, 143.4, 6.9],
        [86, 146, 7.4],
        [81, 146.8, 6.6],
      ],
      wrist: 0.66,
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
    hold: {
      spine: [
        [115.6, 123, 7.2],
        [126.6, 128.4, 7.2],
        [132.6, 138.4, 6.9],
        [138, 147, 7.2],
        [146, 148.6, 7],
      ],
      wrist: 0.62,
    },
    holdSide: {
      spine: [
        [106, 117, 7.3],
        [110, 126.6, 7.3],
        [106, 137, 7],
        [95, 142.8, 6.9],
        [82, 144.8, 7.4],
        [77, 145.6, 6.6],
      ],
      wrist: 0.66,
    },
  },
  // A monk at ease: both arms hang, its crystals on the wrists.
  auralynx: {
    front: {
      spine: [
        [116, 123, 7],
        [128, 130.6, 7.2],
        [135, 141, 6.9],
        [136.4, 151, 7.4],
        [134, 158, 6.4],
      ],
      wrist: 0.58,
    },
    side: {
      spine: [
        [105.4, 121, 7.4],
        [109.6, 131, 7.4],
        [108, 141.4, 6.9],
        [102, 150.4, 7.4],
        [97.4, 156.4, 6.4],
      ],
      wrist: 0.62,
    },
    far: {
      spine: [
        [88, 124, 7],
        [79.4, 132, 7],
        [74.4, 141.4, 6.6],
        [71, 150, 7.1],
        [69.6, 156.4, 6.2],
      ],
      wrist: 0.54,
    },
  },
} satisfies Record<string, ArmRest>;
