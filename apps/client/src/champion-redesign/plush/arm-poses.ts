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
  // Both arms down but never quite still: elbows a little out, ready to run.
  voltkit: {
    front: {
      spine: [
        [116, 123, 7],
        [127.6, 129, 7],
        [134.4, 138.4, 6.5],
        [134.6, 147.6, 7.4],
        [131, 154, 6.4],
      ],
      wrist: 0.62,
    },
    side: {
      spine: [
        [106.4, 118, 7.3],
        [111.6, 128, 7.2],
        [111, 138.4, 6.8],
        [105, 146.6, 7.5],
        [99.6, 151, 6.6],
      ],
      wrist: 0.64,
    },
    far: {
      spine: [
        [88, 124, 7],
        [79, 131.6, 7],
        [74.6, 140.4, 6.4],
        [71.4, 148, 7.4],
        [70, 153.4, 6.2],
      ],
      wrist: 0.64,
    },
  },
  // Loose round fists by its hips, one shoulder a touch lower.
  cindrake: {
    front: {
      spine: [
        [116, 122, 6.8],
        [126.4, 129, 7.1],
        [131.4, 139.6, 6.6],
        [132, 148.4, 7.6],
        [129.4, 154.6, 7.2],
      ],
      wrist: 0.64,
      cuff: 0.46,
    },
    left: {
      spine: [
        [116, 123.6, 6.8],
        [126.6, 131, 7.1],
        [130.6, 141.4, 6.6],
        [130, 150.2, 7.6],
        [127, 156, 7.2],
      ],
      wrist: 0.64,
      cuff: 0.46,
    },
    side: {
      spine: [
        [106, 119, 7.4],
        [110.6, 129, 7.1],
        [110, 139.4, 6.6],
        [105, 148, 7.6],
        [100.6, 153.4, 7.2],
      ],
      wrist: 0.62,
      cuff: 0.44,
    },
    far: {
      spine: [
        [88, 124, 6.8],
        [80, 132, 7],
        [75.6, 141, 6.6],
        [73, 149, 7.6],
        [72.2, 154.4, 7],
      ],
      wrist: 0.62,
      cuff: 0.44,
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

  // One arm dangles straight, the other a little bent; the coils have slid down.
  coilemur: {
    front: {
      spine: [
        [115.6, 123, 7],
        [126.4, 130, 7],
        [132.4, 140, 6.5],
        [135.4, 150.4, 7],
        [135.6, 157.4, 6],
      ],
      wrist: 0.62,
    },
    left: {
      spine: [
        [116, 123, 7],
        [127.4, 130, 7],
        [133, 139.4, 6.5],
        [131, 148.6, 7],
        [127, 154.6, 6.2],
      ],
      wrist: 0.62,
    },
    side: {
      spine: [
        [105, 119, 7.4],
        [107.4, 130, 7.2],
        [106.6, 141, 6.7],
        [103.2, 150.4, 7.2],
        [100.4, 157, 6.2],
      ],
      wrist: 0.62,
    },
    far: {
      spine: [
        [88, 125, 7],
        [79.6, 132.6, 7],
        [74.4, 141, 6.5],
        [70, 149, 7],
        [67.6, 154.8, 6],
      ],
      wrist: 0.62,
    },
  },
  // A digger's heavy arms, close down its sides, clear of its belt and pouch.
  wombolder: {
    front: {
      spine: [
        [115, 124.6, 9],
        [127.4, 131.4, 9.6],
        [134.4, 142, 9.8],
        [136, 153, 10.8],
        [134, 160.8, 8.6],
      ],
      wrist: 0.6,
      claws: HORN,
    },
    side: {
      spine: [
        [106, 117, 9.4],
        [108.6, 128, 9.8],
        [105.6, 139, 9.2],
        [99.6, 149.6, 10],
        [96.4, 157, 8.4],
      ],
      wrist: 0.6,
      claws: HORN,
    },
    far: {
      spine: [
        [88, 124, 9],
        [79, 131, 9.2],
        [73.4, 141, 8.8],
        [70.4, 151, 9.8],
        [69.4, 158, 8.2],
      ],
      wrist: 0.6,
      claws: HORN,
    },
  },
  // Both arms down, the paws turned in, its long claws a little curved.
  pangrove: {
    front: {
      spine: [
        [115, 123, 7.4],
        [126.6, 130.6, 7.5],
        [132.4, 141, 7],
        [131.4, 151, 7.2],
        [128.2, 157.6, 6.4],
      ],
      wrist: 0.66,
      claws: IVORY,
    },
    side: {
      spine: [
        [106, 118, 7.4],
        [109.6, 128.4, 7.4],
        [108, 139.4, 7],
        [102.4, 148.8, 7.2],
        [97.6, 154.8, 6.4],
      ],
      wrist: 0.66,
      claws: IVORY,
    },
    far: {
      spine: [
        [88, 125, 7.2],
        [79.6, 132.6, 7.2],
        [74.4, 141.6, 6.8],
        [69.6, 149.6, 7],
        [66.4, 155, 6.2],
      ],
      wrist: 0.66,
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
