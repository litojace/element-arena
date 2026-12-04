/**
 * Pets that move like fighters (owner, 4 Dec: "đầy đủ hành động sinh động
 * uyển chuyển như tướng"): a pet is drawn from its parts (pet-art.ts,
 * `petLayers`), each turning on its own joint, instead of one picture
 * bobbing.
 *
 * - **Walking:** its feet step in turn, as fast as it really goes; its
 *   body bobs and leans into the walk, a Sproutling swings its arms, a
 *   Shellkin paddles four legs.
 * - **Alive when it stands:** it breathes, blinks (sometimes twice), looks
 *   about, and now and then does something of its own: a stretch, a look
 *   round, a wag, a Shellkin's peek into its shell.
 * - **Follow-through:** what is loose (a Sproutling's sprout, a Quillpup's
 *   ears and tail, a cape) hangs on a spring, so it swings back as the pet
 *   sets off and settles after it stops. Wings flap, a mane flickers.
 * - **Tricks** (a tap, its person's emote, a power in a match) move the
 *   parts too: arms up for a cheer, a wave, eyes shut with a giggle.
 * - **Turning** is a quick turn, not a jump from one side to the other.
 * - **Three views** (owner, 4 Dec: "đủ góc và hướng như tướng"): its face
 *   walking down the screen, its side walking across, its back walking
 *   up (pet-art.ts draws each). Each view has its own joints; a walk
 *   strides from the side and waddles from the front or back, and a
 *   change of view squeezes through, as a fighter's does.
 *
 * Only numbers here: `PetAnimator` keeps the motion and gives each part a
 * matrix in the art's own units (100 × 100, ground at y = 92); the Plaza
 * draws it on its canvas (plaza-pets.ts), the battle with images
 * (pet-follow.ts). Put together at rest, the parts are the pet's picture
 * (tests/unit/pet-rig.test.ts, tests/visual/pet-rig.spec.ts).
 */
import type {
  PetAccessory,
  PetSkin,
  PetSpecies,
} from "../../../../packages/shared/src/pets";
import { PET_VIEWS, type PetLayerName, type PetView } from "./pet-art";

/* ------------------------------------------------------------- matrices */

/** A 2D affine matrix [a, b, c, d, e, f]: x' = a x + c y + e, y' = b x + d y + f. */
export type Mat = [number, number, number, number, number, number];
export const IDENTITY: Mat = [1, 0, 0, 1, 0, 0];
/** `m` after `n` (n applied first). */
export function mul(m: Mat, n: Mat): Mat {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}
/** A joint's move: shifted, turned (radians, clockwise) and scaled about its pivot. */
export interface Joint {
  x: number;
  y: number;
  r: number;
  sx: number;
  sy: number;
}
const rest = (): Joint => ({ x: 0, y: 0, r: 0, sx: 1, sy: 1 });
function jointMat(px: number, py: number, j: Joint): Mat {
  const c = Math.cos(j.r),
    s = Math.sin(j.r);
  const a = c * j.sx,
    b = s * j.sx,
    cc = -s * j.sy,
    d = c * j.sy;
  return [
    a,
    b,
    cc,
    d,
    px + j.x - (a * px + cc * py),
    py + j.y - (b * px + d * py),
  ];
}

/* ---------------------------------------------------------------- bones */

/**
 * The joints. A part's layer turns on the bone of its name; what it wears
 * turns on `accBack` and `accFront`, carried by the head or the body.
 */
export type PetBone =
  | "body"
  | "head"
  | "neck"
  | "eyes"
  | "top"
  | "quills"
  | "earL"
  | "earR"
  | "tail"
  | "armL"
  | "armR"
  | "footL"
  | "footR"
  | "legBL"
  | "legBR"
  | "accBack"
  | "accFront";
interface Bone {
  pivot: [number, number];
  /** What carries it (none: the ground). */
  parent?: PetBone;
}
type Skeleton = Partial<Record<PetBone, Bone>>;

/**
 * A Shellkin's neck from the side: its root under the shell's rim, and how
 * long it runs to its head (pet-bodies.ts draws it from x = 38 to 14).
 */
const NECK_ROOT: [number, number] = [38, 75];
const NECK_LENGTH = 24;

/**
 * Each species' joints, in the art's units (pet-art.ts draws them): where
 * an arm meets the shoulder, an ear the head, a foot the ground.
 */
const SKELETONS: Record<PetSpecies, Record<PetView, Skeleton>> = {
  // Round, all head: arms and feet on a body that is its face.
  sproutling: {
    front: {
      body: { pivot: [50, 85] },
      eyes: { pivot: [50, 56], parent: "body" },
      top: { pivot: [50, 36], parent: "body" },
      armL: { pivot: [28.2, 60.5], parent: "body" },
      armR: { pivot: [71.8, 60.5], parent: "body" },
      footL: { pivot: [42, 86] },
      footR: { pivot: [58, 86] },
    },
    front3q: {
      body: { pivot: [50, 85] },
      eyes: { pivot: [37, 56], parent: "body" },
      top: { pivot: [50.5, 36], parent: "body" },
      armL: { pivot: [30, 60.5], parent: "body" },
      armR: { pivot: [67.5, 61.5], parent: "body" },
      footL: { pivot: [40, 86] },
      footR: { pivot: [53.5, 86] },
    },
    side: {
      body: { pivot: [50, 85] },
      eyes: { pivot: [36.6, 55.4], parent: "body" },
      top: { pivot: [51.5, 36], parent: "body" },
      armL: { pivot: [52.4, 62.2], parent: "body" },
      armR: { pivot: [63, 60.8], parent: "body" },
      footL: { pivot: [43, 86] },
      footR: { pivot: [56.5, 85.4] },
    },
    back3q: {
      body: { pivot: [50, 85] },
      top: { pivot: [50.5, 36], parent: "body" },
      armL: { pivot: [33.5, 61.5], parent: "body" },
      armR: { pivot: [70, 60.5], parent: "body" },
      footL: { pivot: [41.5, 86] },
      footR: { pivot: [55, 85.6] },
    },
    back: {
      body: { pivot: [50, 85] },
      top: { pivot: [50, 36], parent: "body" },
      armL: { pivot: [28.2, 60.5], parent: "body" },
      armR: { pivot: [71.8, 60.5], parent: "body" },
      footL: { pivot: [42, 86] },
      footR: { pivot: [58, 86] },
    },
  },
  // A big head on a small body: the head nods, the ears flop, the tail wags.
  quillpup: {
    front: {
      body: { pivot: [50, 88] },
      head: { pivot: [50, 69], parent: "body" },
      eyes: { pivot: [50, 49], parent: "head" },
      quills: { pivot: [50, 56], parent: "head" },
      earL: { pivot: [35.5, 43], parent: "head" },
      earR: { pivot: [64.5, 43], parent: "head" },
      tail: { pivot: [61, 80], parent: "body" },
      armL: { pivot: [41.4, 72.8], parent: "body" },
      armR: { pivot: [58.6, 72.8], parent: "body" },
      footL: { pivot: [42, 90] },
      footR: { pivot: [58, 90] },
    },
    front3q: {
      body: { pivot: [50.5, 88] },
      head: { pivot: [48, 69], parent: "body" },
      eyes: { pivot: [39, 49], parent: "head" },
      quills: { pivot: [52.5, 52.5], parent: "head" },
      earL: { pivot: [36.5, 43], parent: "head" },
      earR: { pivot: [64, 43], parent: "head" },
      tail: { pivot: [63, 80], parent: "body" },
      armL: { pivot: [37, 72.5], parent: "body" },
      armR: { pivot: [50.5, 72.8], parent: "body" },
      footL: { pivot: [41.5, 90] },
      footR: { pivot: [56, 90] },
    },
    side: {
      body: { pivot: [53, 88] },
      head: { pivot: [47, 69], parent: "body" },
      eyes: { pivot: [38.6, 48.4], parent: "head" },
      quills: { pivot: [55, 53], parent: "head" },
      earL: { pivot: [54, 40], parent: "head" },
      earR: { pivot: [61, 41], parent: "head" },
      tail: { pivot: [64, 80], parent: "body" },
      armL: { pivot: [46.5, 72.7], parent: "body" },
      armR: { pivot: [58, 71.6], parent: "body" },
      footL: { pivot: [44.5, 90] },
      footR: { pivot: [58, 89.5] },
    },
    back3q: {
      body: { pivot: [50.5, 88] },
      head: { pivot: [50, 69], parent: "body" },
      quills: { pivot: [55, 52], parent: "head" },
      earL: { pivot: [34.5, 45], parent: "head" },
      earR: { pivot: [59, 41], parent: "head" },
      tail: { pivot: [58, 86], parent: "body" },
      armL: { pivot: [37, 71.6], parent: "body" },
      armR: { pivot: [62.5, 71.6], parent: "body" },
      footL: { pivot: [42.5, 90] },
      footR: { pivot: [55.5, 90] },
    },
    back: {
      body: { pivot: [50, 88] },
      head: { pivot: [50, 69], parent: "body" },
      quills: { pivot: [50, 52], parent: "head" },
      earL: { pivot: [35.5, 43], parent: "head" },
      earR: { pivot: [64.5, 43], parent: "head" },
      tail: { pivot: [50, 86], parent: "body" },
      armL: { pivot: [37, 71.6], parent: "body" },
      armR: { pivot: [63, 71.6], parent: "body" },
      footL: { pivot: [42, 90] },
      footR: { pivot: [58, 90] },
    },
  },
  // A shell on four legs: the head pokes out and back, the legs paddle.
  // Each leg turns at its hip, under the shell's rim (pet-bodies.ts).
  shellkin: {
    front: {
      body: { pivot: [50, 84] },
      head: { pivot: [50, 80], parent: "body" },
      eyes: { pivot: [50, 65.8], parent: "head" },
      legBL: { pivot: [20, 68] },
      legBR: { pivot: [80, 68] },
      footL: { pivot: [33.4, 68] },
      footR: { pivot: [66.6, 68] },
    },
    front3q: {
      body: { pivot: [53.5, 84] },
      head: { pivot: [31, 80], parent: "body" },
      eyes: { pivot: [29.2, 67.2], parent: "head" },
      legBL: { pivot: [62.5, 70] },
      legBR: { pivot: [80, 70] },
      footL: { pivot: [24.5, 70] },
      footR: { pivot: [50, 70] },
    },
    side: {
      body: { pivot: [58.5, 84] },
      // The neck runs from under the rim (its pivot) to the head, and
      // stretches as the head reaches out or pulls in (PetAnimator, `neck`).
      neck: { pivot: [NECK_ROOT[0], NECK_ROOT[1]], parent: "body" },
      head: { pivot: [19, 67], parent: "body" },
      eyes: { pivot: [10.6, 58.8], parent: "head" },
      tail: { pivot: [88, 79], parent: "body" },
      legBL: { pivot: [80, 73] },
      legBR: { pivot: [85.5, 76] },
      footL: { pivot: [39.5, 73] },
      footR: { pivot: [47.5, 73] },
    },
    back3q: {
      body: { pivot: [53, 84] },
      tail: { pivot: [70, 78], parent: "body" },
      legBL: { pivot: [80.5, 70] },
      legBR: { pivot: [47, 70] },
      footL: { pivot: [62, 70] },
      footR: { pivot: [26, 70] },
    },
    back: {
      body: { pivot: [50, 84] },
      tail: { pivot: [50, 78], parent: "body" },
      legBL: { pivot: [33.4, 68] },
      legBR: { pivot: [66.6, 68] },
      footL: { pivot: [19.6, 68] },
      footR: { pivot: [80.4, 68] },
    },
  },
};

/** What an accessory is worn on: the head, or the body (neck and back). */
const WORN_ON_HEAD: ReadonlySet<PetAccessory> = new Set<PetAccessory>([
  "flower-crown",
  "acorn-cap",
  "mushroom-cap",
  "straw-hat",
  "lotus-crown",
  "starlit-halo",
  "bandana",
  "goggles",
  "knight-helm",
  "headphones",
  "flame-mane",
  "dragon-horns",
  "comet-crown",
  "sailor-cap",
  "top-hat",
  "scuba-mask",
  "coral-crown",
  "wizard-hat",
  "nebula-crown",
]);
/** Accessories that move of themselves (the part behind the pet). */
type AccMove = "flap" | "cape" | "flicker" | "halo" | "streak";
const ACC_MOVES: Partial<Record<PetAccessory, AccMove>> = {
  "bee-wings": "flap",
  "vine-cape": "cape",
  "hero-cape": "cape",
  "flame-mane": "flicker",
  "starlit-halo": "halo",
  "comet-crown": "streak",
};
/** Where each accessory's own move turns (art units), from the front... */
const ACC_PIVOT: Partial<Record<PetAccessory, [number, number]>> = {
  "bee-wings": [50, 50],
  "vine-cape": [50, 42],
  "hero-cape": [50, 66],
  "flame-mane": [50, 48],
  "starlit-halo": [50, 20],
  "comet-crown": [58, 30],
};
/** ...and from the side (from behind: as from the front). */
const ACC_PIVOT_SIDE: Partial<Record<PetAccessory, [number, number]>> = {
  "bee-wings": [67, 52],
  "vine-cape": [59, 38],
  "hero-cape": [54, 65],
  "flame-mane": [58, 48],
  "starlit-halo": [51.5, 20],
  "comet-crown": [57, 30],
};

/** The bone each layer turns on. */
export function boneOf(layer: PetLayerName): PetBone {
  return layer;
}

/**
 * A skin's skeleton in a view: its species', with what it wears hung on
 * head or body (on the body where the head is hidden: a Shellkin's back).
 */
export function skeletonFor(skin: PetSkin, view: PetView = "front"): Skeleton {
  const base = SKELETONS[skin.species][view];
  const acc = skin.accessory;
  const carrier: PetBone =
    acc && WORN_ON_HEAD.has(acc) && base.head ? "head" : "body";
  // Three-quarters round: halfway between the front's and the side's.
  const from = acc && ACC_PIVOT[acc],
    side = acc && ACC_PIVOT_SIDE[acc];
  const pivot =
    (view === "side"
      ? side
      : (view === "front3q" || view === "back3q") && from && side
        ? ([(from[0] + side[0]) / 2, (from[1] + side[1]) / 2] as [
            number,
            number,
          ])
        : from) || base[carrier]!.pivot;
  return {
    ...base,
    accBack: { pivot, parent: carrier },
    accFront: { pivot, parent: carrier },
  };
}
/** Parents before children: the order to work out each bone's matrix. */
const BONE_ORDER: readonly PetBone[] = [
  "body",
  "head",
  "neck",
  "eyes",
  "top",
  "quills",
  "earL",
  "earR",
  "tail",
  "armL",
  "armR",
  "footL",
  "footR",
  "legBL",
  "legBR",
  "accBack",
  "accFront",
];

/**
 * How far each part stands toward you (+) or away (-) in each view, in its
 * body's radius (SPIN_RADIUS): the face in front, the tail and a cape
 * behind; from the side the near limbs toward you, the far ones away. A
 * spin slides each part round by it (spinTurn).
 */
const FRONT_DEPTH: Partial<Record<PetBone, number>> = {
  eyes: 0.9,
  quills: -0.45,
  earL: -0.1,
  earR: -0.1,
  tail: -0.75,
  armL: 0.25,
  armR: 0.25,
  footL: 0.3,
  footR: 0.3,
  legBL: -0.5,
  legBR: -0.5,
  accBack: -0.8,
  accFront: 0.6,
};
const SPIN_DEPTH: Record<PetView, Partial<Record<PetBone, number>>> = {
  front: FRONT_DEPTH,
  side: {
    eyes: 0.35,
    earL: 0.3,
    earR: -0.3,
    armL: 0.5,
    armR: -0.5,
    footL: 0.4,
    footR: -0.4,
    legBL: 0.4,
    legBR: -0.4,
  },
  // From behind, the front's depths turned round.
  back: Object.fromEntries(
    Object.entries(FRONT_DEPTH).map(([b, z]) => [b, -z]),
  ),
  // Three-quarters round (pet-art.ts draws them so): its face turned to
  // its left, the near (R) limbs toward you, the far (L) ones away...
  front3q: {
    eyes: 0.75,
    quills: -0.5,
    earL: -0.3,
    earR: 0.2,
    tail: -0.5,
    armL: -0.45,
    armR: 0.6,
    footL: -0.2,
    footR: 0.45,
    legBL: -0.6,
    legBR: 0.2,
    accBack: -0.8,
    accFront: 0.6,
  },
  // ...and its back, its face turned away to the left: the L limbs near.
  back3q: {
    eyes: -0.75,
    quills: 0.45,
    earL: 0,
    earR: -0.3,
    tail: 0.6,
    armL: 0.6,
    armR: -0.45,
    footL: 0.45,
    footR: -0.2,
    legBL: 0.1,
    legBR: 0.6,
    accBack: 0.8,
    accFront: -0.6,
  },
};
/** Where a species' four legs stand otherwise three-quarters round. */
const SPIN_DEPTH_OWN: Partial<
  Record<PetSpecies, Partial<Record<PetView, Partial<Record<PetBone, number>>>>>
> = {
  shellkin: {
    front3q: { footL: 0.1, footR: 0.6, legBL: -0.7, legBR: 0.1 },
    back3q: { footL: -0.6, footR: -0.1, legBL: 0.1, legBR: 0.6 },
  },
};
/** A Shellkin's head stands out in front of its shell (side: as drawn). */
const SHELL_HEAD: Partial<Record<PetView, number>> = {
  front: 0.7,
  front3q: 0.5,
  back3q: -0.5,
  back: -0.7,
};
/** Each species' body radius (art units), for SPIN_DEPTH. */
const SPIN_RADIUS: Record<PetSpecies, number> = {
  sproutling: 20,
  quillpup: 18,
  shellkin: 24,
};

/* --------------------------------------------------------------- tricks */

/**
 * Something a pet does for a moment: a tap on it, its person's emote or
 * pair emote, a catch, another pet met on the way, a power in a match.
 */
export type PetTrick = "hop" | "spin" | "dance" | "love" | "giggle" | "cheer";
/** How long each trick lasts (s); a dance lasts as long as its person's. */
export const PET_TRICK_SECONDS: Record<PetTrick, number> = {
  hop: 0.9,
  spin: 1.3,
  dance: 3,
  love: 1.4,
  giggle: 1,
  cheer: 0.7,
};
/**
 * Its sides on a turntable, an eighth of a turn each: face, three-quarters
 * left, its left, its back three-quarters left, its back, and the same on
 * its right (pet-art.ts draws each; the right ones mirrored).
 */
const EIGHTH = Math.PI / 4;
const SPIN_VIEWS: readonly [PetView, boolean][] = [
  ["front", false],
  ["front3q", false],
  ["side", false],
  ["back3q", false],
  ["back", false],
  ["back3q", true],
  ["side", true],
  ["front3q", true],
];
/**
 * A spin's turn: a crouch until SPIN_FROM, round once by SPIN_TO, then
 * the landing. One smooth turn, as a spin is (owner, 4 Dec: "ko thích
 * kiểu xoay khựng khựng ... làm thành cú xoay bình thường"): with a
 * drawing every eighth of a turn (pet-art.ts) there is nothing lopsided
 * to hurry past, so it no longer holds on a side or hops each quarter.
 * It speeds up over the first SPIN_EASE of the turn, goes round at an
 * even pace, and slows over the last, in one hop.
 */
const SPIN_FROM = 0.12,
  SPIN_TO = 0.9;
const SPIN_EASE = 0.18;
/**
 * Where its turn is at `q` (0–1) through a spin: how far round (radians)
 * and its hop (0–1, once over the whole turn).
 */
function spinBeat(q: number) {
  const u = clamp((q - SPIN_FROM) / (SPIN_TO - SPIN_FROM), 0, 1);
  // Even speed between a speeding up and a slowing down, each SPIN_EASE
  // long (its speed a trapezoid): no jolt as it starts or stops.
  const a = SPIN_EASE,
    top = 1 / (1 - a);
  const f =
    u < a
      ? (0.5 * top * u * u) / a
      : u < 1 - a
        ? top * (u - a / 2)
        : 1 - (0.5 * top * (1 - u) * (1 - u)) / a;
  return { yaw: Math.PI * 2 * f, hop: bump(u) };
}
/** How far round a spin has turned (radians) at `q` (0–1) through it. */
export function spinYaw(q: number) {
  return spinBeat(q).yaw;
}
/**
 * Where a spin is `q` through, for a pet showing `view` (`flip`: facing
 * right) when it began: the view to draw and which way, and `delta`, how
 * far (radians, -π/8 to π/8) past that view's own angle it has turned.
 *
 * As a 2D fighter turns on the spot: round through its eight drawn sides
 * (SPIN_VIEWS), each for an eighth of the turn: its face, three-quarters,
 * its left, its back three-quarters, its back, and round its right
 * (owner, 4 Dec: "vẽ thêm góc 3/4"). Between them the rig slides its
 * parts round its body by their depth (`SPIN_DEPTH`), a little: the face
 * toward the edge it turns to, the tail the other way, so the swap to the
 * next drawing falls where the two meet.
 */
export function spinTurn(view: PetView, flip: boolean, q: number) {
  const start = SPIN_VIEWS.findIndex(
    ([v, f]) => v === view && (f === flip || v === "front" || v === "back"),
  );
  const yaw = Math.max(0, start) * EIGHTH + spinYaw(q);
  const k = Math.round(yaw / EIGHTH);
  const [to, mirrored] = SPIN_VIEWS[((k % 8) + 8) % 8]!;
  return {
    view: to,
    flip: to === "front" || to === "back" ? flip : mirrored,
    delta: yaw - k * EIGHTH,
  };
}

/** The whole pet's pose in a trick: how high (px), tilted and squashed, `p` (0–1) through it at `t` s. */
export function trickPose(trick: PetTrick, p: number, t: number) {
  const q = Math.max(0, Math.min(1, p));
  switch (trick) {
    case "hop": {
      // Two little hops, squashing as it lands.
      const h = Math.abs(Math.sin(q * Math.PI * 2));
      return {
        lift: h * 12,
        tilt: 0,
        sx: 1 + (1 - h) * 0.07,
        sy: 1 - (1 - h) * 0.07,
      };
    }
    case "spin": {
      // A crouch, round once through its eight drawings in one smooth
      // hop (spinTurn: its views swap and its parts slide round it, the
      // rig's spin), and a squash as it lands. Never
      // narrower than 0.9: a round body keeps its width as it turns; a
      // picture flattening to a line and coming back mirrored is a card
      // being flipped (owner, 4 Dec).
      const crouch = bump(q / SPIN_FROM),
        land = bump((q - SPIN_TO) / (1 - SPIN_TO));
      const d = spinTurn("front", false, q).delta / (EIGHTH / 2);
      return {
        lift: spinBeat(q).hop * 10,
        tilt: 0,
        sx: (1 - 0.1 * d * d) * (1 + (crouch + land) * 0.08),
        sy: 1 - (crouch + land) * 0.1,
      };
    }
    case "dance":
      return {
        lift: Math.abs(Math.sin(t * 7)) * 5,
        tilt: Math.sin(t * 3.5) * 0.16,
        sx: 1,
        sy: 1,
      };
    case "love": {
      const h = Math.abs(Math.sin(q * Math.PI * 3));
      return {
        lift: h * 5,
        tilt: Math.sin(q * Math.PI * 3) * 0.05,
        sx: 1 + (1 - h) * 0.05,
        sy: 1 - (1 - h) * 0.05,
      };
    }
    case "giggle":
      return {
        lift: Math.abs(Math.sin(t * 15)) * 2,
        tilt: 0,
        sx: 1 + Math.sin(t * 30) * 0.07,
        sy: 1 - Math.sin(t * 30) * 0.07,
      };
    case "cheer": {
      const h = Math.sin(q * Math.PI);
      return { lift: h * 18, tilt: 0, sx: 1 - h * 0.05, sy: 1 + h * 0.08 };
    }
  }
}

/* ------------------------------------------------------------- animator */

/** Something it does of its own accord while it stands. */
export type Fidget = "look" | "stretch" | "wag" | "peek";
const FIDGET_SECONDS: Record<Fidget, number> = {
  look: 2.2,
  stretch: 1.3,
  wag: 1.4,
  peek: 1.6,
};

/** A loose part's spring: an angle that chases a target and overshoots a little. */
class Spring {
  a = 0;
  v = 0;
  constructor(
    private k = 70,
    private c = 7.5,
  ) {}
  step(target: number, dt: number) {
    // Small steps, so a long frame never makes it fly off.
    let left = Math.min(dt, 0.1);
    while (left > 0) {
      const h = Math.min(left, 1 / 120);
      this.v += (this.k * (target - this.a) - this.c * this.v) * h;
      this.a += this.v * h;
      left -= h;
    }
    return this.a;
  }
  reset() {
    this.a = this.v = 0;
  }
}

/** What moves a pet this frame. */
export interface PetMoveInput {
  /** Seconds since the last frame, and a clock (s). */
  dt: number;
  t: number;
  /** How fast it goes, in pet lengths a second (its own box, 100 units). */
  speed: number;
  /** Faces right (the art faces left). */
  flip: boolean;
  /** Off the ground (floating, mid-hop): its feet hang. */
  airborne: boolean;
  /** A trick under way, and how far through it (0–1). */
  trick: PetTrick | null;
  trickP: number;
  /** Where it looks, -1 (back) to 1 (ahead), or none. */
  look?: number | null;
  /** Which way it shows itself (its face, unless told). */
  view?: PetView;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (from: number, to: number, dt: number, tau: number) =>
  from + (to - from) * (1 - Math.exp(-Math.max(0, dt) / tau));
/** 0 → 1 → 0 over p in 0–1, smooth at both ends. */
const bump = (p: number) => Math.sin(clamp(p, 0, 1) * Math.PI);

/**
 * One pet's motion, frame to frame. Seeded per pet (its id), so a crowd
 * never blinks in step.
 */
export class PetAnimator {
  readonly skin: PetSkin;
  /** Its joints in each view. */
  readonly skeletons: Record<PetView, Skeleton>;
  /** The view it shows now, and seconds since it turned to it. */
  view: PetView = "front";
  private turnT = 1;
  /** Each bone's move this frame. */
  readonly pose: Record<PetBone, Joint>;
  /** Which way it faces, eased through a turn: -1 right ... 1 left (the art's own way). */
  face = 1;
  private phase = 0;
  private walk = 0;
  private blinkIn: number;
  private blinkT = -1;
  private blinkAgain = false;
  private gaze = 0;
  private gazeTo = 0;
  private gazeIn: number;
  private fidget: Fidget | null = null;
  private fidgetT = 0;
  private fidgetIn: number;
  private wag = 0;
  private lastSpeed = 0;
  private flop = new Spring();
  private flopEars = new Spring(90, 8);
  private flopTail = new Spring(55, 5.5);
  private rnd: () => number;
  constructor(skin: PetSkin, seed = 1) {
    this.skin = skin;
    this.skeletons = Object.fromEntries(
      PET_VIEWS.map((v) => [v, skeletonFor(skin, v)]),
    ) as Record<PetView, Skeleton>;
    const pose = {} as Record<PetBone, Joint>;
    for (const b of BONE_ORDER) pose[b] = rest();
    this.pose = pose;
    let s = (Math.abs(seed) * 2654435761) >>> 0 || 1;
    this.rnd = () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
    this.blinkIn = 1 + this.rnd() * 3;
    this.gazeIn = 1 + this.rnd() * 2;
    this.fidgetIn = 4 + this.rnd() * 5;
  }
  /** Its joints in the view it shows now. */
  get skeleton(): Skeleton {
    return this.skeletons[this.view];
  }
  /** Back to standing still, facing `flip`'s way (a teleport, a new round). */
  reset(flip: boolean, view: PetView = this.view) {
    this.face = flip ? -1 : 1;
    this.view = view;
    this.turnT = 1;
    this.walk = 0;
    this.fidget = null;
    this.flop.reset();
    this.flopEars.reset();
    this.flopTail.reset();
    for (const b of BONE_ORDER) Object.assign(this.pose[b], rest());
  }
  /** Do one of its own moves now (a stretch, a look, a wag, a peek). */
  fidgetNow(kind: Fidget) {
    this.fidget = kind;
    this.fidgetT = 0;
  }
  /** Move on one frame. */
  step(i: PetMoveInput) {
    const dt = clamp(i.dt, 0, 0.1),
      t = i.t,
      sp = Math.max(0, i.speed),
      species = this.skin.species;
    // A spin turns it round through its sides (spinTurn), from the view
    // and way it showed as it began.
    const spin =
      i.trick === "spin"
        ? spinTurn(i.view ?? this.view, i.flip, i.trickP)
        : null;
    // A new view (it turns to walk up, down or across): a quick squeeze
    // through the turn, as a fighter's (a spin's are its own).
    const view = spin ? spin.view : (i.view ?? this.view);
    if (view !== this.view) {
      this.view = view;
      if (!spin) this.turnT = 0;
    }
    this.turnT += dt;
    const side = view === "side";
    // A quick turn: through narrow, never a jump. (In a spin, at once: the
    // mirror swaps where its side turns to its back or face.)
    this.face = spin
      ? spin.flip
        ? -1
        : 1
      : ease(this.face, i.flip ? -1 : 1, dt, 0.045);
    if (Math.abs(this.face) > 0.995) this.face = Math.sign(this.face);
    // The walk: steps as fast as it really goes; eased in and out.
    const moving = sp > 0.25;
    this.walk = ease(this.walk, moving ? 1 : 0, dt, moving ? 0.08 : 0.14);
    // One stride (two steps) every ~1.7 of its lengths; quick little feet.
    const rate = clamp(sp / 1.7, 0, 3.4) * Math.PI * 2;
    this.phase = (this.phase + rate * dt) % (Math.PI * 2);
    const accel = (sp - this.lastSpeed) / Math.max(dt, 1e-3);
    this.lastSpeed = sp;
    const w = this.walk,
      ph = this.phase;
    // Blinks: now and then, sometimes twice; never during a squint.
    this.blinkIn -= dt;
    if (this.blinkT < 0 && this.blinkIn <= 0) {
      this.blinkT = 0;
      this.blinkAgain = this.rnd() < 0.22;
      this.blinkIn = 2.2 + this.rnd() * 3.6;
    }
    let blink = 0;
    if (this.blinkT >= 0) {
      this.blinkT += dt;
      blink = bump(this.blinkT / 0.15);
      if (this.blinkT >= 0.15) {
        this.blinkT = -1;
        if (this.blinkAgain) {
          this.blinkAgain = false;
          this.blinkIn = 0.12;
        }
      }
    }
    // Where it looks: ahead when it walks, about when it stands.
    this.gazeIn -= dt;
    if (this.gazeIn <= 0) {
      this.gazeTo = (this.rnd() * 2 - 1) * 0.9;
      this.gazeIn = 1.4 + this.rnd() * 3;
    }
    const lookAt =
      i.look != null
        ? i.look
        : moving
          ? 0.9
          : this.fidget === "look"
            ? Math.sin(this.fidgetT * 4)
            : this.gazeTo;
    this.gaze = ease(this.gaze, clamp(lookAt, -1, 1), dt, 0.12);
    // Its own little moves while it stands.
    const idle = !moving && !i.trick && !i.airborne;
    if (this.fidget) {
      this.fidgetT += dt;
      if (this.fidgetT >= FIDGET_SECONDS[this.fidget] || !idle) {
        this.fidget = null;
        this.fidgetIn = 4.5 + this.rnd() * 6;
      }
    } else if (idle) {
      this.fidgetIn -= dt;
      if (this.fidgetIn <= 0) {
        const kinds: Fidget[] =
          species === "shellkin"
            ? ["look", "peek", "stretch"]
            : species === "quillpup"
              ? ["look", "wag", "stretch"]
              : ["look", "wag", "stretch"];
        this.fidget = kinds[Math.floor(this.rnd() * kinds.length)];
        this.fidgetT = 0;
      }
    }
    const fid = this.fidget,
      fp = fid ? this.fidgetT / FIDGET_SECONDS[fid] : 0;
    const trick = i.trick,
      q = clamp(i.trickP, 0, 1);
    const happy =
      trick === "love" ||
      trick === "giggle" ||
      trick === "cheer" ||
      trick === "dance" ||
      trick === "hop";
    // The wag: a little always, a lot when happy.
    this.wag = ease(
      this.wag,
      happy || fid === "wag" ? 1 : moving ? 0.45 : 0.25,
      dt,
      0.2,
    );

    const P = this.pose;
    for (const b of BONE_ORDER) Object.assign(P[b], rest());
    // Breathing: a slow rise of the body (and all it carries).
    const breath = Math.sin(t * 2.4);
    P.body.sy = 1 + breath * 0.022 * (1 - w);
    P.body.sx = 1 - breath * 0.01 * (1 - w);
    // Walking: bob twice a stride; from the side lean into it, from the
    // front or back waddle side to side.
    const bob = Math.abs(Math.sin(ph));
    P.body.y -= bob * 1.6 * w;
    if (side) P.body.r -= 0.06 * w;
    else P.body.r += Math.sin(ph) * 0.035 * w;
    P.body.sy *= 1 + (bob - 0.5) * 0.04 * w;
    // Through a turn of view: narrow for a moment, then itself again.
    if (this.turnT < 0.14) P.body.sx *= 1 - 0.28 * bump(this.turnT / 0.14);
    // Setting off leans it back a moment, stopping forward (a spring's swing).
    const sway = this.flop.step(
      clamp(sp * 0.12 + accel * 0.012, -0.35, 0.45),
      dt,
    );
    // Feet: in turn, up and forward (forward is -x: the art faces left);
    // seen from the front or back, only up.
    const step = (k: number) => {
      const s = Math.sin(ph + k);
      return {
        x: side ? -Math.cos(ph + k) * 2.4 * w : 0,
        y: -Math.max(0, s) * (side ? 2.8 : 3.2) * w,
      };
    };
    const fl = step(0),
      fr = step(Math.PI);
    Object.assign(P.footL, { x: fl.x, y: fl.y });
    Object.assign(P.footR, { x: fr.x, y: fr.y });
    if (i.airborne) {
      // Feet hang and paddle a little in the air.
      const d = Math.sin(t * 5) * 0.8;
      P.footL.y += 1.2 + d;
      P.footR.y += 1.2 - d;
    }
    // Eyes: blink, look (from the side, a glance along its way).
    P.eyes.sy = 1 - blink * 0.88;
    P.eyes.x = -this.gaze * (side ? 0.7 : 1.6);
    // What swings back as it goes: only from the side (from the front or
    // back, the way back is into the screen).
    const swayBack = side ? sway : sway * 0.25;

    if (species === "sproutling" || species === "quillpup") {
      // Arms: from the side they swing against the feet (the near arm
      // forward as the near foot goes back); from the front or back they
      // sway out and in with the waddle.
      if (side) {
        const swing = Math.cos(ph) * 0.45 * w;
        P.armL.r = -swing + 0.03 * breath;
        P.armR.r = swing + 0.03 * breath;
      } else {
        const s = Math.sin(ph) * w;
        P.armL.r = s * 0.14 + 0.04 * breath;
        P.armR.r = s * 0.14 - 0.04 * breath;
        P.armL.y = -Math.max(0, -s) * 0.9;
        P.armR.y = -Math.max(0, s) * 0.9;
      }
    }
    if (species === "sproutling") {
      // The sprout bends back, then settles.
      P.top.r =
        swayBack +
        Math.sin(t * 1.7) * 0.07 * (1 - w) +
        Math.sin(ph * 2) * 0.05 * w;
    }
    if (species === "quillpup") {
      // The head nods a beat after each step; the ears and tail lag behind.
      P.head.y += Math.sin(ph * 2 - 0.7) * 0.9 * w + breath * 0.25;
      P.head.r = this.gaze * -0.04;
      const ears = this.flopEars.step(
        clamp(sp * 0.1 + accel * 0.01, -0.3, 0.4) +
          Math.sin(ph * 2 - 1.2) * 0.12 * w,
        dt,
      );
      P.earL.r = ears;
      P.earR.r = ears;
      P.quills.r = swayBack * 0.3;
      const tail = this.flopTail.step(clamp(sp * 0.16, 0, 0.5), dt);
      P.tail.r = tail + Math.sin(t * (moving ? 13 : 9)) * 0.26 * this.wag;
    }
    if (species === "shellkin") {
      // Diagonal legs together; the head reaches forward with each step.
      const lb = step(Math.PI),
        rb = step(0);
      Object.assign(P.legBL, { x: lb.x * 0.8, y: lb.y * 0.75 });
      Object.assign(P.legBR, { x: rb.x * 0.8, y: rb.y * 0.75 });
      P.body.r *= 0.5;
      if (side) P.body.r += Math.sin(ph) * 0.025 * w;
      // Its head reaches out with each step: forward from the side, a
      // little up and out from the front.
      if (side) P.head.x -= (1.2 + Math.sin(ph * 2) * 0.8) * w;
      else P.head.y -= (0.6 + Math.sin(ph * 2) * 0.5) * w;
      P.head.y += breath * 0.35;
      P.head.r = this.gaze * -0.05;
      P.tail.r = Math.sin(t * (moving ? 8 : 3)) * 0.12 * (0.4 + w);
    }

    // ---- its own moves ----
    if (fid === "look") {
      P.head.r += Math.sin(fp * Math.PI * 2) * 0.1;
      if (species === "sproutling")
        P.body.r += Math.sin(fp * Math.PI * 2) * 0.05;
    }
    if (fid === "stretch") {
      const b = bump(fp);
      P.body.sy *= 1 + b * 0.08;
      P.body.sx *= 1 - b * 0.04;
      P.eyes.sy *= 1 - b * 0.7;
      if (species === "sproutling") {
        P.armL.r += b * 2.3;
        P.armR.r -= b * 2.3;
      }
      if (species === "quillpup") {
        P.earL.r -= b * 0.25;
        P.earR.r += b * 0.25;
      }
      if (species === "shellkin") P.head.y -= b * 2.5;
    }
    if (fid === "peek") {
      // Into its shell and out again.
      const b = fp < 0.7 ? bump(fp / 0.7) : 0;
      // (From the side, back under the shell; from the front, down.)
      if (side) {
        P.head.x += b * 9;
        P.head.y += b * 2;
      } else P.head.y += b * 7;
      P.head.sy *= 1 - b * 0.15;
      P.eyes.sy *= 1 - b * 0.4;
    }
    if (fid === "wag" && species === "sproutling") {
      // A happy shake of the sprout.
      P.top.r += Math.sin(fp * Math.PI * 8) * 0.22 * bump(fp);
      P.body.r += Math.sin(fp * Math.PI * 4) * 0.04 * bump(fp);
    }

    // ---- tricks ----
    if (trick) {
      // In over its first sixth, out over its last.
      const on = clamp(Math.min(q * 6, (1 - q) * 6), 0, 1);
      if (trick === "cheer" || trick === "hop" || trick === "spin") {
        // Arms up (one waving, for a hello), ears back, feet tucked.
        const up = trick === "cheer" ? 2.3 : trick === "spin" ? 1.6 : 1.9;
        P.armL.r += up * on;
        P.armR.r -= (trick === "hop" ? 2.4 + Math.sin(t * 16) * 0.45 : up) * on;
        P.earL.r -= 0.3 * on;
        P.earR.r += 0.3 * on;
        P.footL.y -= 1.5 * on;
        P.footR.y -= 1.5 * on;
        if (species === "shellkin") {
          P.head.y -= 2.5 * on;
          P.legBL.r += 0.5 * on;
          P.legBR.r -= 0.5 * on;
        }
      }
      if (trick === "dance") {
        // Arms up in turn, feet tapping, the head bopping to the beat.
        const beat = Math.sin(t * 7);
        P.armL.r += (1.2 + beat * 0.9) * on;
        P.armR.r -= (1.2 - beat * 0.9) * on;
        P.footL.y -= Math.max(0, beat) * 2.5 * on;
        P.footR.y -= Math.max(0, -beat) * 2.5 * on;
        P.legBL.y -= Math.max(0, -beat) * 2 * on;
        P.legBR.y -= Math.max(0, beat) * 2 * on;
        P.head.r += Math.sin(t * 7) * 0.12 * on;
        P.head.y += Math.abs(beat) * 1.2 * on;
        P.top.r += Math.sin(t * 7 + 1) * 0.25 * on;
      }
      if (trick === "love" || trick === "giggle") {
        // Eyes shut happy; arms hug its middle, or hold its belly laughing.
        P.eyes.sy = 0.3 + (1 - on) * 0.7;
        P.armL.r -= 0.45 * on;
        P.armR.r += 0.45 * on;
        if (trick === "giggle") {
          P.head.r += Math.sin(t * 22) * 0.06 * on;
          P.body.r += Math.sin(t * 22) * 0.03 * on;
          P.head.y -= 1 * on;
        } else {
          P.head.r += Math.sin(q * Math.PI * 3) * 0.12 * on;
          P.body.r += Math.sin(q * Math.PI * 3) * 0.05 * on;
        }
      }
    }

    // ---- what it wears ----
    const move = this.skin.accessory
      ? ACC_MOVES[this.skin.accessory]
      : undefined;
    if (move === "flap") {
      // Quick wings: faster in the air.
      const f = Math.sin(t * (i.airborne || moving ? 26 : 9));
      P.accBack.sx = 1 - (0.5 + f * 0.5) * (i.airborne || moving ? 0.35 : 0.12);
      P.accBack.r = 0;
    }
    if (move === "cape") {
      // It streams back as the pet goes (from the side its hem lifts
      // behind: a turn against the walk), and ripples.
      const ripple = Math.sin(t * 6) * 0.03 * (0.3 + w);
      P.accBack.r = side ? -sway * 0.6 + ripple : ripple * 0.6;
      P.accBack.sx = 1 + w * (side ? 0.06 : 0.02);
      if (!side) P.accBack.sy = 1 + Math.sin(t * 6 + 1) * 0.015 * (0.3 + w);
    }
    if (move === "flicker") {
      P.accBack.sy = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 17) * 0.03;
      P.accBack.r = swayBack * 0.3;
    }
    if (move === "halo") {
      const h = Math.sin(t * 2.2) * 1.2;
      P.accBack.y = h;
      P.accFront.y = h;
    }
    if (move === "streak") {
      P.accBack.r = swayBack * 0.5 + Math.sin(t * 4) * 0.04;
    }

    // ---- a spin: its parts round its body ----
    if (spin) this.turnParts(spin.delta, i.trickP);

    // ---- a Shellkin's neck reaches as far as its head ----
    if (this.skeleton.neck) this.neck();
  }
  /**
   * The neck runs from its root under the shell to the head: as the head
   * reaches out (left) or pulls in, the neck stretches or shortens along
   * its length, and tips to follow it up or down; never shorter than a
   * stub, as when its head is all the way in.
   */
  private neck() {
    const P = this.pose;
    const dx = P.head.x - P.neck.x,
      dy = P.head.y - P.neck.y;
    // Its far end (local -NECK_LENGTH, 0) lands on the head's move.
    const along = Math.max(NECK_LENGTH * 0.3, NECK_LENGTH - dx);
    P.neck.sx = Math.min(1.6, Math.hypot(along, dy) / NECK_LENGTH);
    P.neck.r = Math.atan2(-dy, along);
  }
  /** Each part's slide this spin frame (art units), for its children. */
  private slid: Partial<Record<PetBone, number>> = {};
  /**
   * A spin `delta` past its view's own angle: each part slides round its
   * body by its depth (a point x across, z toward you, turned: x cos − z
   * sin), on screen, then back into the art's own way (mirrored or not).
   * What trails (ears, tail, the sprout) lags the turn a little.
   */
  private turnParts(delta: number, q: number) {
    const sk = this.skeleton,
      P = this.pose,
      f = this.face,
      R = SPIN_RADIUS[this.skin.species],
      depth = SPIN_DEPTH[this.view],
      own = SPIN_DEPTH_OWN[this.skin.species]?.[this.view],
      c = Math.cos(delta),
      s = Math.sin(delta),
      cx = sk.body?.pivot[0] ?? 50;
    for (const b of BONE_ORDER) {
      const bone = sk[b];
      if (!bone) continue;
      let z = (own?.[b] ?? depth[b] ?? 0) * R;
      // A Shellkin's head stands out in front of its shell.
      if (b === "head" && this.skin.species === "shellkin")
        z = (SHELL_HEAD[this.view] ?? 0) * R;
      const x = (bone.pivot[0] - cx) * f;
      const slide = (x * c - z * s - x) * f;
      this.slid[b] = slide;
      // A child moves with its parent already: only its own extra.
      P[b].x += slide - (bone.parent ? (this.slid[bone.parent] ?? 0) : 0);
    }
    // Trailing parts lag the turn, most at its fastest.
    const w = (spinYaw(Math.min(1, q + 0.01)) - spinYaw(q)) / 0.01 / 24;
    P.earL.r += 0.25 * w * f;
    P.earR.r += 0.25 * w * f;
    P.tail.r += 0.3 * w * f;
    P.top.r += 0.3 * w * f;
    P.quills.r += 0.12 * w * f;
  }
  /**
   * Each bone's matrix in the art's units, carried by its parents. Read
   * after `step`.
   */
  matrices(out: Partial<Record<PetBone, Mat>> = {}) {
    const sk = this.skeleton;
    for (const b of BONE_ORDER) {
      const bone = sk[b];
      if (!bone) continue;
      const own = jointMat(bone.pivot[0], bone.pivot[1], this.pose[b]);
      const parent = bone.parent ? out[bone.parent] : undefined;
      out[b] = parent ? mul(parent, own) : own;
    }
    return out;
  }
}

/**
 * Split a matrix into position, turn and scale (Phaser images take no
 * skew: a part leaning on a squashed body loses the slightest shear).
 */
export function decompose(m: Mat) {
  const sx = Math.hypot(m[0], m[1]);
  const rotation = Math.atan2(m[1], m[0]);
  const det = m[0] * m[3] - m[1] * m[2];
  return { x: m[4], y: m[5], rotation, sx, sy: sx ? det / sx : 0 };
}

/** Turned this far (radians), an arm is raised: it shows in front of the body. */
const RAISED = 0.9;
/**
 * The parts back to front, this frame: as the art stacks them, except that
 * seen from the front a raised arm (a cheer, a wave) comes in front of the
 * body; behind it, it would vanish. (From behind or the side, the art's
 * own order is right: the far arm stays beyond the body.) Fills `out` (no
 * garbage each frame).
 */
export function partsInOrder<T extends { layer: PetLayerName }>(
  parts: readonly T[],
  anim: PetAnimator,
  out: T[] = [],
): T[] {
  out.length = 0;
  const front = anim.view === "front";
  const up = (l: PetLayerName) =>
    front &&
    (l === "armL" || l === "armR") &&
    Math.abs(anim.pose[l].r) > RAISED;
  let held: T[] | null = null;
  for (const p of parts) {
    if (up(p.layer)) {
      (held ??= []).push(p);
      continue;
    }
    out.push(p);
    if (p.layer === "body" && held) {
      out.push(...held);
      held = null;
    }
  }
  if (held) out.push(...held);
  return out;
}
