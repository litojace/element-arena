import type { ArmRest, RestingArm } from "./arm-rest";
import type { LineStarts } from "./arm-shape";
import type { Spine } from "./materials";

/** Short digging claws, round at the end: dark horn, and pale. */
const HORN: RestingArm["claws"] = { long: 3, tone: "horn" },
  IVORY: RestingArm["claws"] = { long: 3.4, tone: "ivory" };

type Shift = readonly [x: number, y: number];
/** What is a champion's own in an arm that hangs: never its shoulder. */
interface Own {
  /** How thick its arms are, beside the shared build's. */
  build?: number;
  /** How far its elbow, its paw and the paw's end lie from the shared arm's. */
  elbow?: Shift;
  paw?: Shift;
  tip?: Shift;
  /** How round its paw is, beside the arm. */
  fist?: number;
}
/** That arm, thicker about the shoulder it hangs from. */
const hung =
  (shared: Spine, wider: number) =>
  ({
    build = 1,
    elbow = [0, 0],
    paw = [0, 0],
    tip = paw,
    fist = 1,
  }: Own = {}): Spine => {
    const own: readonly Shift[] = [[0, 0], [0, 0], elbow, paw, tip];
    return shared.map(
      ([x, y, half], i) =>
        [
          +(x + wider * (build - 1) + own[i][0]).toFixed(1),
          +(y + own[i][1]).toFixed(1),
          +(half * build * (i > 2 ? fist : 1)).toFixed(2),
        ] as const,
    );
  };
/**
 * The shoulder all of them share (the owner, 25 Dec): at the very top of the
 * torso, and from the front and from behind under it, so shoulder and neck are
 * one form. The arm falls straight from there, on the viewer's right.
 */
const atSide = hung(
  [
    [112, 119.6, 6.4],
    [124, 123.2, 7.4],
    [133.4, 133, 7],
    [136, 144.4, 7.3],
    [134.6, 152, 7],
  ],
  3,
);
/** The near arm in profile, facing left, over the body. */
const inProfile = hung(
  [
    [104.6, 115, 7],
    [107, 124, 7.4],
    [106.4, 134.6, 7],
    [101.6, 144, 7.5],
    [97.6, 150, 6.8],
  ],
  0,
);
/** How far down it its lines begin: high, just below the head. */
const STARTS: LineStarts = [0.32, 0.24];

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
      spine: atSide({ elbow: [0.8, 0], paw: [0.6, 0], tip: [-1, 0] }),
      wrist: 0.62,
    },
    side: {
      spine: inProfile({ elbow: [1, 0], paw: [1, 0.6] }),
      starts: STARTS,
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
      spine: atSide({ paw: [-0.6, 0.6], fist: 1.05 }),
      wrist: 0.64,
      cuff: 0.46,
    },
    left: {
      spine: atSide({
        elbow: [0, 1],
        paw: [-1.4, 2],
        tip: [-2.4, 2.4],
        fist: 1.05,
      }),
      wrist: 0.64,
      cuff: 0.46,
    },
    side: {
      spine: inProfile({ paw: [1, 1.6], fist: 1.03 }),
      starts: STARTS,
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
      spine: atSide({
        build: 1.35,
        elbow: [0, 1.4],
        paw: [0.6, 3.6],
        tip: [0, 4.4],
      }),
      wrist: 0.6,
      claws: HORN,
    },
    side: {
      spine: inProfile({
        build: 1.32,
        elbow: [-1, 1],
        paw: [-3, 3.4],
        tip: [-4, 4.4],
      }),
      starts: STARTS,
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
  // Long arms that hang all the way down, only the hooks on the floor.
  mossloth: {
    front: {
      spine: [
        [112, 119.6, 6.4],
        [123, 123.6, 7.8],
        [130.4, 134, 8.2],
        [133, 147, 8.7],
        [133, 159.4, 8.5],
      ],
      wrist: 0.8,
      smooth: true,
    },
    side: {
      spine: [
        [104.6, 115, 7.4],
        [106.4, 125, 8.2],
        [102.6, 138, 8.5],
        [96.4, 150, 9],
        [92, 159.6, 8.6],
      ],
      starts: STARTS,
      wrist: 0.8,
      smooth: true,
    },
  },
  // Shy: both arms hang close, the paws by its thighs.
  lumoth: {
    front: {
      spine: atSide({
        build: 0.98,
        elbow: [-1.6, 0],
        paw: [-3.4, 0],
        tip: [-4.6, -0.6],
        fist: 0.94,
      }),
      wrist: 0.62,
    },
    side: {
      spine: inProfile({
        build: 0.98,
        elbow: [0, 1],
        paw: [0.4, 3],
        tip: [0.6, 4],
        fist: 0.92,
      }),
      starts: STARTS,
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
      spine: atSide({
        build: 0.98,
        elbow: [-0.4, 1.6],
        paw: [0, 5],
        tip: [1, 5.4],
        fist: 0.95,
      }),
      wrist: 0.62,
    },
    left: {
      spine: atSide({
        build: 0.98,
        paw: [-2, 1],
        tip: [-4.6, 1.4],
        fist: 0.96,
      }),
      wrist: 0.62,
    },
    side: {
      spine: inProfile({ elbow: [0, 2], paw: [1, 5], tip: [2, 6], fist: 0.94 }),
      starts: STARTS,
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
      spine: atSide({
        build: 1.35,
        elbow: [-1.4, 1.4],
        paw: [-1.6, 3.8],
        tip: [-2.4, 4.6],
        fist: 1.03,
      }),
      wrist: 0.6,
      claws: HORN,
    },
    side: {
      spine: inProfile({
        build: 1.32,
        elbow: [-0.6, 1],
        paw: [-2, 2.6],
        tip: [-1.6, 3.6],
      }),
      starts: STARTS,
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
      spine: atSide({
        build: 1.04,
        elbow: [-1, 1.6],
        paw: [-3.6, 5],
        tip: [-5.4, 5.6],
        fist: 0.97,
      }),
      wrist: 0.66,
      claws: IVORY,
    },
    side: {
      spine: inProfile({
        elbow: [0.6, 1.6],
        paw: [0.6, 4.6],
        tip: [0, 5],
        fist: 0.95,
      }),
      starts: STARTS,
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
      spine: atSide({
        elbow: [0.6, 0.6],
        paw: [1.4, 2],
        tip: [0.4, 2.6],
        fist: 1.03,
      }),
      wrist: 0.62,
    },
    side: {
      spine: inProfile({ elbow: [0.6, 1], paw: [-0.6, 2], tip: [-1.6, 1.4] }),
      starts: STARTS,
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
  // The other holds its mallet: this one hangs close, the paw at its thigh.
  astrabun: {
    front: {
      spine: atSide({
        elbow: [-2, 1],
        paw: [-3.6, 3.4],
        tip: [-5, 4.4],
        fist: 1.02,
      }),
      wrist: 0.62,
    },
    hold: {
      spine: atSide({ elbow: [0, 1.4], paw: [0.4, 4], tip: [1, 3.6] }),
      wrist: 0.62,
    },
    holdSide: {
      spine: inProfile({ elbow: [0.6, 1], paw: [-0.6, 2], tip: [-1.6, 1.4] }),
      starts: STARTS,
      wrist: 0.66,
    },
  },
  // A monk at ease: both arms hang, its crystals on the wrists.
  auralynx: {
    front: {
      spine: atSide({ elbow: [0.4, 1.4], paw: [0.4, 5], tip: [-0.4, 5.6] }),
      wrist: 0.58,
    },
    side: {
      spine: inProfile({ elbow: [1, 2], paw: [1, 5.6], tip: [0.6, 6.2] }),
      starts: STARTS,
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
