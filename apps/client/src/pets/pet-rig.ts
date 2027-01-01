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
 * - **Turning** goes round through its drawn sides (owner, 4 Dec: "hiệu
 *   ứng xoay làm nó giống như tờ giấy"): left to right shows its
 *   three-quarters, its face and its other three-quarters in turn, never a
 *   picture squeezed to a line and back mirrored.
 * - **Three views** (owner, 4 Dec: "đủ góc và hướng như tướng"): its face
 *   walking down the screen, its side walking across, its back walking
 *   up (pet-art.ts draws each). Each view has its own joints; a walk
 *   strides from the side and waddles from the front or back.
 *
 * Only numbers here: `PetAnimator` keeps the motion and gives each part a
 * matrix in the art's own units (100 × 100, ground at y = 92); the Plaza
 * draws it on its canvas (plaza-pets.ts), the battle with images
 * (pet-follow.ts). Put together at rest, the parts are the pet's picture
 * (tests/unit/pet-rig.test.ts, tests/visual/pet-rig.spec.ts).
 */
import { PoseEase } from "./pose-ease";
import type {
  PetAccessory,
  PetLegendPiece,
  PetMythicForm,
  PetSkin,
  PetSpecies,
} from "../../../../packages/shared/src/pets";
import {
  BLOSSOM_PIN,
  LURE_BAND,
  STAFF_TOP,
  MOSS,
  SUNFLOWER,
  TURRET_POLE_TOP,
  WING_ROOT,
} from "./legend";
import { VOID_MOON } from "./mythic/void-mane";
import { SHELL_CROWN } from "./pet-bodies";
import {
  SIGNATURE_SECONDS,
  isSignature,
  signatureBody,
  signatureParts,
  type PetSignature,
} from "./mythic-signature";
import {
  PET_STAND_DROP,
  PET_VIEWS,
  petHead,
  type PetLayerName,
  type PetView,
} from "./pet-art";
import {
  isKept,
  KEPT_LAYERS,
  type KeptLayer,
} from "../pet-redesign/moves/kept";
import { withinReach, type PetMotion } from "../pet-redesign/moves/motion";
import { petDesign, type PetDesign } from "../pet-redesign/registry";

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
  /** How much of it shows (0-1): a part kept for a move fades in and out with it. */
  shown: number;
}
const rest = (bone: PetBone): Joint => ({
  x: 0,
  y: 0,
  r: 0,
  sx: 1,
  sy: 1,
  shown: isKept(bone) ? 0 : 1,
});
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
  | "accFront"
  | "accTop"
  | "hat"
  | KeptLayer;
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
  "paladin-helm",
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
type AccMove = "flap" | "cape" | "flicker" | "halo";
const ACC_MOVES: Partial<Record<PetAccessory, AccMove>> = {
  "bee-wings": "flap",
  "vine-cape": "cape",
  "hero-cape": "cape",
  "flame-mane": "flicker",
  "starlit-halo": "halo",
};
/** Where each accessory's own move turns (art units), from the front... */
const ACC_PIVOT: Partial<Record<PetAccessory, [number, number]>> = {
  "bee-wings": [50, 43],
  "vine-cape": [50, 42],
  "hero-cape": [50, 66],
  "flame-mane": [50, 48],
  "starlit-halo": [50, 12],
  "comet-crown": [50, 20],
};
/** ...and from the side (from behind: as from the front). */
const ACC_PIVOT_SIDE: Partial<Record<PetAccessory, [number, number]>> = {
  "bee-wings": [61, 44],
  "vine-cape": [59, 38],
  "hero-cape": [54, 65],
  "flame-mane": [58, 48],
  "starlit-halo": [51.5, 12],
  "comet-crown": [51, 20.5],
};

/**
 * A Mythical's ornament or a Legendary's piece (the `accTop` layer,
 * pet-art.ts): how it moves on its own and where it turns, by view (art
 * units, before PET_STAND_DROP). By its form or its Legendary piece, else
 * by what it wears (docs/pets/mythic.md, docs/pets/legendary.md).
 */
export type TopMove =
  | "comet"
  | "bloom"
  | "fan"
  | "halo"
  | "moon"
  | "twinkle"
  | "sway"
  | "flutter"
  | "flag"
  | "rock"
  | "lure"
  | "sunturn"
  | "wobble"
  | "flicker"
  | "beat";
const TOP_BY_FORM: Partial<Record<PetMythicForm, TopMove>> = {
  "aurora-veil": "bloom",
  "reef-crest": "fan",
  "world-canopy": "halo",
  "void-mane": "moon",
};
const TOP_BY_LEGEND: Record<PetLegendPiece, TopMove> = {
  "blossom-pin": "sway",
  "winged-helm": "flutter",
  "fortress-turret": "flag",
  "moon-staff": "rock",
  "lure-crown": "lure",
  "sunflower-crown": "sunturn",
  "moss-crown": "wobble",
  "flame-crest": "flicker",
  "dragon-wings": "beat",
};
/**
 * What carries a Legendary piece, where it isn't what its skin wears: a
 * crown on the head, wings on the back (the rest ride what their skin
 * wears, or the body).
 */
const LEGEND_CARRIER: Partial<Record<PetLegendPiece, "head" | "body">> = {
  "lure-crown": "head",
  "dragon-wings": "body",
};
const TOP_BY_ACC: Partial<Record<PetAccessory, TopMove>> = {
  "comet-crown": "comet",
  "nebula-crown": "twinkle",
};
/** Over its shell's centre scute (pet-bodies.ts SHELL_CROWN), `dy` down. */
function crownPivots(dy: number) {
  return Object.fromEntries(
    Object.entries(SHELL_CROWN).map(([v, { x, y }]) => [v, [x, y + dy]]),
  ) as Record<PetView, [number, number]>;
}
function legendCarrier(
  skin: PetSkin,
  base: Skeleton,
): "head" | "body" | undefined {
  const want = skin.legend && LEGEND_CARRIER[skin.legend.piece];
  return want && base[want] ? want : undefined;
}
const TOP_PIVOT: Record<
  TopMove,
  { front: [number, number] } & Partial<Record<PetView, [number, number]>>
> = {
  // The comet's star.
  comet: { front: [50, 20], side: [51, 20.5], front3q: [50.5, 20.3] },
  // The bloom's base, on its crown.
  bloom: { front: [50, 37], side: [51.5, 37], front3q: [50.5, 37] },
  // World Seed's halo over its canopy (it only bobs: no turn).
  halo: { front: [50, 17] },
  // Void Howler's moon (pet-mythic forms: mythic/void-mane.ts).
  moon: VOID_MOON,
  // The star over a nebula crown, its crown grown 1.25 on a Shellkin's
  // small head (pet-art.ts): its head's anchor less 11.2 × 1.25.
  twinkle: {
    front: [50, 37.4],
    front3q: [31, 38.8],
    side: [14.4, 30.9],
    back3q: [31, 38.8],
    back: [50, 37.4],
  },
  // The sea fan's foot: where a piece stands on the shell.
  fan: crownPivots(0),
  // Spring Festival's blossom pin, on its crown (legend/blossom-pin.ts).
  sway: Object.fromEntries(
    Object.entries(BLOSSOM_PIN).map(([v, { x, y }]) => [v, [x, y]]),
  ) as Record<PetView, [number, number]>,
  // Sky Paladin's helm's middle: its wings and plume flutter from there.
  flutter: { front: [50, 35], side: [51, 35.5], front3q: [50.5, 35] },
  // Golden Fortress's pole top, over the turret on its centre scute.
  flag: crownPivots(-(TURRET_POLE_TOP - 2.5)),
  // Moon Tide's staff top, on its centre scute: its moon rocks there.
  rock: crownPivots(-STAFF_TOP),
  // Abyssal Emperor's crown band on its head (legend/lure-crown.ts).
  lure: Object.fromEntries(
    PET_VIEWS.map((v) => {
      const h = petHead("shellkin", v);
      return [v, [h.x, h.y + LURE_BAND]];
    }),
  ) as Record<PetView, [number, number]>,
  // Sunflower Sovereign's flower's middle (legend/sunflower-crown.ts).
  sunturn: SUNFLOWER,
  // Ancient Grove's mossy mound (legend/moss-crown.ts).
  wobble: MOSS,
  // Inferno Mane's flames' foot on its crown (legend/flame-crest.ts).
  flicker: Object.fromEntries(
    PET_VIEWS.map((v) => {
      const h = petHead("quillpup", v);
      return [v, [h.x, h.y + 2]];
    }),
  ) as Record<PetView, [number, number]>,
  // Dragonling's wings' roots on its back (legend/dragon-wings.ts).
  beat: WING_ROOT,
};
export function topMoveOf(skin: PetSkin): TopMove | undefined {
  return (
    (skin.mythic && TOP_BY_FORM[skin.mythic.form]) ||
    (skin.legend && TOP_BY_LEGEND[skin.legend.piece]) ||
    (skin.accessory && TOP_BY_ACC[skin.accessory]) ||
    undefined
  );
}
export function topPivot(
  skin: PetSkin,
  view: PetView,
  fallback: [number, number],
): [number, number] {
  const move = topMoveOf(skin);
  if (!move) return fallback;
  const look = petDesign(skin.species)?.looks?.[skin.id];
  const [x, y] =
    look?.pivot?.[view] ?? TOP_PIVOT[move][view] ?? TOP_PIVOT[move].front;
  return [x, y + PET_STAND_DROP[skin.species]];
}

/** A bone's matrix scaled about a point it carries (its ornament opening). */
export function scaledAbout(
  m: Mat,
  [x, y]: readonly [number, number],
  { sx, sy }: { sx: number; sy: number },
): Mat {
  return mul(m, [sx, 0, 0, sy, x * (1 - sx), y * (1 - sy)]);
}

/** The bone each layer turns on. */
export function boneOf(layer: PetLayerName): PetBone {
  return layer;
}

/** A species' joints in a view, on the body it is drawn with. */
function jointsOf(species: PetSpecies, view: PetView): Skeleton {
  const joints = SKELETONS[species][view];
  const moved = petDesign(species)?.pivots?.[view];
  if (!moved) return joints;
  return Object.fromEntries(
    Object.entries(joints).map(([name, bone]) => [
      name,
      { ...bone!, pivot: moved[name] ?? bone!.pivot },
    ]),
  ) as Skeleton;
}

/**
 * A skin's skeleton in a view: its species', with what it wears hung on
 * head or body (on the body where the head is hidden: a Shellkin's back).
 */
export function skeletonFor(skin: PetSkin, view: PetView = "front"): Skeleton {
  // Moved down with its drawing (pet-art.ts PET_STAND_DROP).
  const drop = PET_STAND_DROP[skin.species];
  const lowered = ([x, y]: readonly [number, number]): [number, number] => [
    x,
    y + drop,
  ];
  const joints = jointsOf(skin.species, view);
  const base = drop
    ? (Object.fromEntries(
        Object.entries(joints).map(([b, bone]) => [
          b,
          { ...bone!, pivot: lowered(bone!.pivot) },
        ]),
      ) as Skeleton)
    : joints;
  const acc = skin.accessory;
  // A dewdrop on its leaf sways with its sprout.
  const carrier: PetBone =
    acc === "dew-pendant" && base.top
      ? "top"
      : acc && WORN_ON_HEAD.has(acc) && base.head
        ? "head"
        : "body";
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
  const design = petDesign(skin.species);
  const look = design?.looks?.[skin.id];
  /** What carries a look's piece: the body, unless the look says its head. */
  const rides = (piece: "back" | "front" | "top"): PetBone | undefined =>
    look && (look.rides?.[piece] === "head" && base.head ? "head" : "body");
  const accPivot: [number, number] =
    pivot === base[carrier]!.pivot ? pivot : [pivot[0], pivot[1] + drop];
  return {
    ...base,
    accBack: { pivot: accPivot, parent: rides("back") ?? carrier },
    accFront: { pivot: accPivot, parent: rides("front") ?? carrier },
    accTop: {
      pivot: topPivot(skin, view, accPivot),
      // A Legendary piece worn on the head rides it, whatever it wears;
      // so does a climber's hat, over a pack that rides the body.
      parent:
        rides("top") ??
        legendCarrier(skin, base) ??
        (acc === "climbing-kit" && base.head ? "head" : carrier),
    },
    ...(look?.hatAt?.[view] && {
      hat: { pivot: lowered(look.hatAt[view]), parent: "head" as const },
    }),
    ...(design && keptBones(design, base, view, lowered)),
  };
}
/** The joints of what a 2.0 body keeps for its moves: closed eyes where its open ones are. */
function keptBones(
  design: PetDesign,
  base: Skeleton,
  view: PetView,
  lowered: (at: readonly [number, number]) => [number, number],
): Skeleton {
  const own = Object.entries(design.keptJoints?.[view] ?? {}).map(
    ([name, { pivot, parent }]) =>
      [name, { pivot: lowered(pivot), parent }] as const,
  );
  return {
    ...(base.eyes && { eyesJoy: base.eyes, eyesShut: base.eyes }),
    ...Object.fromEntries(own),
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
  "accTop",
  "hat",
  ...KEPT_LAYERS,
];

/* --------------------------------------------------------------- tricks */

/**
 * Something a pet does for a moment: a tap on it, its person's emote or
 * pair emote, a catch, another pet met on the way, a power in a match; or
 * on its own, a sniff at the ground round its person (pet-roam.ts); or a
 * Mythical's signature move (pets/mythic-signature.ts).
 */
export type PetTrick =
  | PetSignature
  | "hop"
  | "spin"
  | "dance"
  | "love"
  | "giggle"
  | "cheer"
  | "sniff"
  | "curl"
  | "shake"
  | "tuck"
  /** A Legendary showing off its own piece (docs/pets/legendary.md). */
  | "flaunt";
/** How long each trick lasts (s); a dance lasts as long as its person's. */
export const PET_TRICK_SECONDS: Record<PetTrick, number> = {
  hop: 0.9,
  spin: 1.3,
  dance: 3,
  love: 1.4,
  giggle: 1,
  cheer: 0.7,
  sniff: 2,
  curl: 1.6,
  shake: 0.9,
  tuck: 1.8,
  flaunt: 1.2,
  ...SIGNATURE_SECONDS,
};

/** How long a species' trick lasts, as the body it is drawn with does it (s). */
export const trickSeconds = (trick: PetTrick, species: PetSpecies) =>
  motionOf(species)?.seconds?.[trick] ?? PET_TRICK_SECONDS[trick];

/** How long its power's move lasts in a fight (s): a jump, or the whole of a 2.0 body's own. */
export const powerSeconds = (species: PetSpecies) => {
  const { power } = PET_MOVES[species];
  return power !== "cheer" && motionOf(species)?.tricks[power]
    ? trickSeconds(power, species)
    : 0.52;
};

/** What a species does, and when. */
export interface PetMoves {
  /** Its lengths a stride (shorter: quicker little steps). */
  stride: number;
  /**
   * Its feet while it stands (owner, 15 Dec: "phần chân của cả rùa và nhím
   * ko di chuyển vậy cứng đơ"): every so many seconds (between the two) a
   * foot lifts this high (art units), steps this far forward and sets down
   * again over `dur` seconds, now and then the other straight after (a
   * shift of its weight). None for a flier (its feet hang and paddle).
   */
  feet: {
    every: readonly [number, number];
    lift: number;
    step: number;
    /**
     * Seen from the front or back: how far the foot swings out and turns
     * at its hip (a Shellkin's legs lift into its shell's shade, so its
     * shuffle shows by the swing).
     */
    out: number;
    turn: number;
    dur: number;
    again: number;
  } | null;
  /** What it does of its own accord while it stands. */
  idle: readonly Fidget[];
  /** A tap on it, in turn. */
  tap: readonly PetTrick[];
  /** Its power going off in a match. */
  power: PetTrick;
  /** Now and then while it waits (the Lobby). */
  show: readonly PetTrick[];
  /**
   * Its hello, once, when it is picked on the Shop's or the Pets tab's
   * stage, and again on a tap there (owner, 7 Dec: "chỉ cần 1 hành động
   * chào của riêng từng pet lúc bấm chọn là đc rồi").
   */
  greet: PetTrick;
}

/**
 * Each species' own moves (owner, 6 Dec 2026: "cho 2 con kia bộ cử
 * động/hành động riêng luôn nha"), the same in every place it shows:
 * - Sproutling, a flier: hovers with its leaves beating like little wings
 *   (pet-gait.ts), a flutter of its own now and then; a tap: a hop, a cheer
 *   or a giggle; its power: a cheer.
 * - Quillpup, a hedgehog: scurries on quick little feet, quills ruffling;
 *   noses about and ruffles its quills; a tap curls it into a spiky ball,
 *   shakes it off or sets it sniffing; its power (Thorns): the spiky ball.
 * - Shellkin, a tortoise: plods slowly, its head bobbing; pulls its head in
 *   and peeks out, and stretches; a tap tucks it into its shell; its power
 *   (Guard): into its shell.
 */
export const PET_MOVES: Record<PetSpecies, PetMoves> = {
  sproutling: {
    stride: 1.7,
    feet: null,
    idle: ["look", "wag", "stretch", "flutter"],
    tap: ["hop", "cheer", "giggle"],
    power: "cheer",
    show: ["hop", "giggle", "love", "cheer"],
    // A bright little leap, leaves up: hi!
    greet: "cheer",
  },
  quillpup: {
    stride: 1.15,
    // Quick little taps, a hop from foot to foot.
    feet: {
      every: [1.2, 2.6],
      lift: 3.2,
      step: 1,
      out: 0.3,
      turn: 0.12,
      dur: 0.34,
      again: 0.5,
    },
    idle: ["look", "nose", "ruffle", "stretch"],
    tap: ["curl", "shake", "sniff"],
    power: "curl",
    show: ["sniff", "curl", "shake", "giggle"],
    // A bouncy little hop, quills up: hi!
    greet: "hop",
  },
  shellkin: {
    stride: 2.4,
    // A slow shuffle: a foot lifts low and plods a little forward.
    feet: {
      every: [1.8, 3.6],
      lift: 2.2,
      step: 1.8,
      out: 1.6,
      turn: 0.3,
      dur: 0.62,
      again: 0.4,
    },
    idle: ["look", "peek", "stretch"],
    tap: ["tuck", "love", "sniff"],
    power: "tuck",
    show: ["tuck", "sniff", "love"],
    // Shy, then sweet: a happy little bounce, its eyes shut in a smile.
    greet: "love",
  },
};

/** The motion of the body a species is drawn with, if that has its own. */
const motionOf = (species: PetSpecies): PetMotion | undefined =>
  petDesign(species)?.motion;
const bodyMoves = new Map<PetMotion, PetMoves>();
/** A species' moves on the body it is drawn with. */
export function speciesMoves(species: PetSpecies): PetMoves {
  const motion = motionOf(species);
  if (!motion?.moves) return PET_MOVES[species];
  let moves = bodyMoves.get(motion);
  if (!moves)
    bodyMoves.set(motion, (moves = { ...PET_MOVES[species], ...motion.moves }));
  return moves;
}
/** A look's moves, and the species' moves they were made from. */
const ownMoves = new Map<string, { own: PetMoves; moves: PetMoves }>();
/**
 * A pet's moves: its species', and besides them a Mythical's signature
 * move (pets/mythic-signature.ts) or a Legendary's flaunt of its own piece:
 * first in its taps, among what it does while it waits, and (a Mythical's)
 * its hello on the stage.
 */
export function petMoves(skin: PetSkin): PetMoves {
  const own = speciesMoves(skin.species);
  // A Legendary's own move: it flaunts its piece.
  const sig = skin.mythic?.signature ?? (skin.legend ? "flaunt" : undefined);
  if (!sig) return own;
  const made = ownMoves.get(skin.id);
  if (made?.own === own) return made.moves;
  const moves: PetMoves = {
    ...own,
    tap: [sig, ...own.tap],
    show: [sig, ...own.show],
    // (A Legendary's hello stays its species'.)
    greet: skin.mythic ? sig : own.greet,
  };
  ownMoves.set(skin.id, { own, moves });
  return moves;
}
/**
 * Its sides on a turntable, an eighth of a turn each: face, three-quarters
 * left, its left, its back three-quarters left, its back, and the same on
 * its right (pet-art.ts draws each; the right ones mirrored).
 */
const EIGHTH = Math.PI / 4;
export const SPIN_VIEWS: readonly [PetView, boolean][] = [
  ["front", false],
  ["front3q", false],
  ["side", false],
  ["back3q", false],
  ["back", false],
  ["back3q", true],
  ["side", true],
  ["front3q", true],
];
/** Where a view (and which way it faces) sits on that turntable. */
export function ringIndex(view: PetView, flip: boolean) {
  return Math.max(
    0,
    SPIN_VIEWS.findIndex(
      ([v, f]) => v === view && (f === flip || v === "front" || v === "back"),
    ),
  );
}
/**
 * A turn to face a new way (it walks off the other way, up or down the
 * screen) goes round its drawings one eighth at a time, this long each
 * (s): side to side is its three-quarters, its face and its other
 * three-quarters, about a fifth of a second in all.
 */
export const TURN_STEP = 0.05;
/**
 * The way round from one place on the turntable to another, one eighth at
 * a time (+1 or -1): the shorter way; half round, past its face rather
 * than its back (its face is what players like to see), and from its face
 * or back, round the side it ends up facing.
 */
export function turnWay(from: number, to: number, flip: boolean) {
  const d = (((to - from) % 8) + 8) % 8;
  if (d === 0) return 0;
  if (d < 4) return 1;
  if (d > 4) return -1;
  if (from > 0 && from < 4) return -1;
  if (from > 4) return 1;
  // From its face round its right (flip) is -1; from its back, +1.
  return (from === 0) === flip ? -1 : 1;
}
/**
 * A spin's turn: a crouch until SPIN_FROM, round once by SPIN_TO, then
 * the landing. One smooth turn, as a spin is (owner, 4 Dec: "ko thích
 * kiểu xoay khựng khựng ... làm thành cú xoay bình thường"). It speeds up
 * over the first SPIN_EASE of the turn, goes round at an even pace, and
 * slows over the last, in one hop.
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
 * (owner, 4 Dec: "vẽ thêm góc 3/4"). Each drawing is shown whole, as
 * drawn: its parts no longer slide round its body between them (owner,
 * 4 Dec: the slid eyes and mouth showed where they shouldn't and its
 * limbs came apart, "lộ ra mắt mũi miệng ... lệch lạc do thiếu góc").
 */
export function spinTurn(view: PetView, flip: boolean, q: number) {
  const start = ringIndex(view, flip);
  const yaw = start * EIGHTH + spinYaw(q);
  const k = Math.round(yaw / EIGHTH);
  const [to, mirrored] = SPIN_VIEWS[((k % 8) + 8) % 8]!;
  return {
    view: to,
    flip: to === "front" || to === "back" ? flip : mirrored,
    delta: yaw - k * EIGHTH,
  };
}

/**
 * The whole pet's pose in a trick: how high (px), tilted and squashed, `p`
 * (0–1) through it at `t` s; `species`: as the body it is drawn with does it.
 */
export function trickPose(
  trick: PetTrick,
  p: number,
  t: number,
  species?: PetSpecies,
) {
  const q = Math.max(0, Math.min(1, p));
  const own = species && motionOf(species)?.tricks[trick];
  if (own) return own.whole(q, t);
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
      // hop (spinTurn), and a squash as it lands. Never narrower than it
      // is: a round body keeps its width as it turns; a picture flattening
      // to a line and coming back mirrored is a card being flipped (owner,
      // 4 Dec).
      const crouch = bump(q / SPIN_FROM),
        land = bump((q - SPIN_TO) / (1 - SPIN_TO));
      return {
        lift: spinBeat(q).hop * 10,
        tilt: 0,
        sx: 1 + (crouch + land) * 0.08,
        sy: 1 - (crouch + land) * 0.1,
      };
    }
    case "sniff": {
      // Nose down to the ground, a few quick little sniffs.
      const on = clamp(Math.min(q * 5, (1 - q) * 5), 0, 1);
      return {
        lift: 0,
        tilt: 0,
        sx: 1 + on * 0.03,
        sy: 1 - on * 0.04 - Math.max(0, Math.sin(t * 15)) * 0.012 * on,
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
    case "curl": {
      // Down into a round ball, a rock or two, and back up.
      const c = holdIn(q);
      return {
        lift: 0,
        tilt: Math.sin(t * 9) * 0.05 * c,
        sx: 1 + c * 0.1,
        sy: 1 - c * 0.2,
      };
    }
    case "shake":
      // A quick shake-off, side to side, dying away.
      return {
        lift: bump(q) * 1.5,
        tilt: Math.sin(q * Math.PI * 10) * 0.1 * (1 - q),
        sx: 1,
        sy: 1,
      };
    case "tuck": {
      // Down a little as it pulls in.
      const c = holdIn(q);
      return { lift: 0, tilt: 0, sx: 1 + c * 0.03, sy: 1 - c * 0.06 };
    }
    case "flaunt": {
      // Up proud as its piece shows off.
      const on = holdIn(q);
      return { lift: 2 * on, tilt: 0, sx: 1 - 0.02 * on, sy: 1 + 0.05 * on };
    }
    default:
      return signatureBody(trick, q, t);
  }
}
/** 0 → 1 over its first quarter, held, → 0 over its last quarter. */
function holdIn(q: number) {
  return clamp(Math.min(q / 0.22, (1 - q) / 0.22), 0, 1);
}

/* ------------------------------------------------------------- animator */

/** Something it does of its own accord while it stands. */
export type Fidget =
  "look" | "stretch" | "wag" | "peek" | "nose" | "ruffle" | "flutter";
export const FIDGET_SECONDS: Record<Fidget, number> = {
  look: 2.2,
  stretch: 1.3,
  wag: 1.4,
  peek: 1.6,
  nose: 2,
  ruffle: 1,
  flutter: 1.2,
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
  /** Off the ground (flying, mid-hop): its feet hang. */
  airborne: boolean;
  /**
   * How far into flight it is (pets/pet-gait.ts), 0 on the ground to 1
   * aloft: a flier's feet hang and its arms or ears beat as wings. Left
   * out, `airborne` alone decides (its feet hang, nothing beats).
   */
  air?: number;
  /**
   * A flier's pace (pets/pet-gait.ts `flight`): 0 hovering as its person
   * stands, its leaves beating slowly, to 1 flying along, beating fast.
   */
  flight?: number;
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
  /** The view it shows now (mid-turn, one on the way round). */
  view: PetView = "front";
  /** Where it is on the turntable (SPIN_VIEWS), and the next eighth's wait (s). */
  private ring = 0;
  private turnWait = 0;
  /** The view it was last told to show. */
  private goal: PetView = "front";
  /** Each bone's move this frame. */
  readonly pose: Record<PetBone, Joint>;
  /** Which way its drawing faces: -1 right, 1 left (the art's own way). */
  face = 1;
  private phase = 0;
  private walk = 0;
  private blinkIn: number;
  private blinkT = -1;
  private blinkAgain = false;
  private gaze = 0;
  private gazeTo = 0;
  private gazeIn: number;
  /** Its feet while it stands: the next step's wait, which foot, how far in. */
  private footIn = 1.2;
  private footSide: 0 | 1 = 0;
  private footT = -1;
  private fidget: Fidget | null = null;
  private fidgetT = 0;
  private fidgetIn: number;
  private wag = 0;
  private lastSpeed = 0;
  private flop = new Spring();
  private readonly ease = new PoseEase();
  private flopEars = new Spring(90, 8);
  private flopTail = new Spring(55, 5.5);
  private rnd: () => number;
  constructor(skin: PetSkin, seed = 1) {
    this.skin = skin;
    this.skeletons = Object.fromEntries(
      PET_VIEWS.map((v) => [v, skeletonFor(skin, v)]),
    ) as Record<PetView, Skeleton>;
    const pose = {} as Record<PetBone, Joint>;
    for (const b of BONE_ORDER) pose[b] = rest(b);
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
    this.view = this.goal = view;
    this.ring = ringIndex(view, flip);
    this.turnWait = 0;
    this.walk = 0;
    this.fidget = null;
    this.flop.reset();
    this.ease.reset();
    this.flopEars.reset();
    this.flopTail.reset();
    for (const b of BONE_ORDER) Object.assign(this.pose[b], rest(b));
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
    const motion = motionOf(species);
    const ownTrick = i.trick ? motion?.tricks[i.trick] : undefined;
    if (i.view) this.goal = i.view;
    // A spin turns it round through its sides (spinTurn), from the view
    // and way it showed as it began.
    const spin =
      i.trick === "spin" ? spinTurn(this.goal, i.flip, i.trickP) : null;
    if (spin) {
      this.ring = ringIndex(spin.view, spin.flip);
      this.turnWait = 0;
    } else {
      // A new way to face (it walks off the other way, up or down): round
      // through its drawings, an eighth at a time, the first at once. Never
      // a picture squeezed to a line and back mirrored, a sheet of paper
      // turned over (owner, 4 Dec).
      const want = ringIndex(this.goal, i.flip);
      if (want === this.ring) this.turnWait = 0;
      else {
        this.turnWait -= dt;
        for (let n = 0; this.turnWait < 0 && want !== this.ring && n < 8; n++) {
          this.ring = (this.ring + turnWay(this.ring, want, i.flip) + 8) % 8;
          this.turnWait += TURN_STEP;
        }
      }
    }
    const [view, mirrored] = SPIN_VIEWS[this.ring]!;
    this.view = view;
    // Its face and back are drawn facing you: the way it is told.
    this.face = (
      view === "front" || view === "back"
        ? spin
          ? spin.flip
          : i.flip
        : mirrored
    )
      ? -1
      : 1;
    const side = view === "side";
    // The walk: steps as fast as it really goes; eased in and out.
    const moving = sp > 0.25;
    this.walk = ease(this.walk, moving ? 1 : 0, dt, moving ? 0.08 : 0.14);
    // One stride (two steps) every so many of its lengths (PET_MOVES): a
    // Quillpup's quick little feet, a Shellkin's slow plod.
    const rate = clamp(sp / PET_MOVES[species].stride, 0, 4.5) * Math.PI * 2;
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
        const kinds = speciesMoves(species).idle;
        this.fidget = kinds[Math.floor(this.rnd() * kinds.length)];
        this.fidgetT = 0;
      }
    }
    const fid = this.fidget,
      fp = fid ? this.fidgetT / FIDGET_SECONDS[fid] : 0;
    const trick = i.trick,
      q = clamp(i.trickP, 0, 1);
    const happy =
      trick === "sniff" ||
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
    for (const b of BONE_ORDER) Object.assign(P[b], rest(b));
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
    const air = clamp(i.air ?? (i.airborne ? 1 : 0), 0, 1);
    // Standing, its feet are never frozen: now and then one lifts and sets
    // down, sometimes the other straight after (PET_MOVES feet).
    const stand = (1 - w) * (1 - air) * (i.trick ? 0 : 1);
    const feet = PET_MOVES[species].feet;
    if (feet) {
      if (this.footT < 0) {
        this.footIn -= dt;
        if (this.footIn <= 0 && stand > 0.5) {
          this.footT = 0;
          this.footSide = this.rnd() < 0.5 ? 0 : 1;
        }
      } else {
        this.footT += dt / feet.dur;
        if (this.footT >= 1) {
          // Its weight shifts: the other foot straight after, now and then.
          const again = this.rnd() < feet.again;
          this.footT = again ? 0 : -1;
          this.footSide = (1 - this.footSide) as 0 | 1;
          if (!again)
            this.footIn =
              feet.every[0] + this.rnd() * (feet.every[1] - feet.every[0]);
        }
      }
      if (this.footT >= 0) {
        const up = Math.sin(Math.PI * this.footT) * stand;
        const foot = this.footSide ? P.footR : P.footL;
        foot.y -= up * feet.lift;
        // Forward is -x (the art faces left); seen from the front or back,
        // only up, a little out.
        foot.x += side
          ? -up * feet.step
          : (this.footSide ? 1 : -1) * up * feet.out;
        foot.r += (this.footSide ? 1 : -1) * up * feet.turn;
        // The other foot takes its weight.
        P.body.r += (this.footSide ? -1 : 1) * up * 0.012;
      }
    }
    if (air) {
      // Feet hang and paddle a little in the air.
      const d = Math.sin(t * 5) * 0.8;
      P.footL.y += (1.2 + d) * air;
      P.footR.y += (1.2 - d) * air;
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
      // Its quills ruffle as it scurries.
      P.quills.r = swayBack * 0.3 + Math.sin(ph * 2) * 0.07 * w;
      P.quills.sy *= 1 + Math.abs(Math.sin(ph * 2)) * 0.05 * w;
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
      // A slow plod: its head bobs with each heavy step.
      P.head.y += breath * 0.35 + Math.abs(Math.sin(ph)) * 0.7 * w;
      P.head.r = this.gaze * -0.05;
      P.tail.r = Math.sin(t * (moving ? 8 : 3)) * 0.12 * (0.4 + w);
    }

    const moment = {
      view,
      side,
      t,
      at: (bone: PetBone) => this.skeleton[bone]?.pivot ?? null,
    };

    // ---- flying (a flier, always aloft: pet-gait.ts) ----
    const flying = i.air !== undefined && !trick ? air : 0;
    if (flying) {
      // Hovering, its leaves beat slowly and wide and it sways a little;
      // flying along, fast and short, leaning into it.
      const pace = clamp(i.flight ?? (moving ? 1 : 0), 0, 1);
      const beat = Math.sin(t * (8 + 9 * pace));
      // Each beat lifts it a hair.
      P.body.y -= (0.4 + beat * 0.5) * flying;
      P.body.r += Math.sin(t * 1.3) * 0.05 * (1 - pace) * flying;
      if (motion?.fly) motion.fly(P, beat, pace, flying, moment);
      else if (species === "sproutling") {
        // Its leafy arms beat like little wings; the sprout flutters.
        const wide = 0.55 + 0.2 * pace,
          beatBy = 0.45 + 0.1 * pace;
        P.armL.r += (wide + beat * beatBy) * flying;
        P.armR.r -= (wide + beat * beatBy) * flying;
        P.top.r += Math.sin(t * (12 + 11 * pace)) * 0.12 * flying;
      }
    }

    // ---- its own moves and tricks: this body's, or version 1's ----
    if (motion && fid) motion.fidgets[fid]?.(P, fp, moment);
    if (ownTrick) ownTrick.parts(P, q, moment);
    else if (!motion || trick)
      this.classicMoves(motion ? null : fid, fp, trick, q, t);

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
    // A Mythical's ornament: the comet flies, bobbing, its tail
    // stretching as it goes; a bloom sways and breathes; a sea fan sways
    // as if under water.
    const top = topMoveOf(this.skin);
    if (top === "comet") {
      P.accTop.y = Math.sin(t * 3.1) * 1.1 - (moving ? 0.6 : 0);
      P.accTop.r = Math.sin(t * 2.3) * 0.05 + (moving ? -0.08 : 0);
      P.accTop.sx = 1 + Math.sin(t * 7) * 0.03 + (moving ? 0.06 : 0);
    } else if (top === "bloom") {
      P.accTop.r = Math.sin(t * 1.7) * 0.07;
      P.accTop.sx = P.accTop.sy = 1 + Math.sin(t * 2.4) * 0.035;
    } else if (top === "halo") {
      // World Seed's halo: both its halves (far on accBack, near on accTop).
      const h = Math.sin(t * 2.2) * 1.2;
      P.accBack.y = h;
      P.accTop.y = h;
    } else if (top === "moon") {
      // Void Howler's moon rocks and bobs over its head.
      P.accTop.r = Math.sin(t * 1.4) * 0.1;
      P.accTop.y = Math.sin(t * 2) * 1.3;
    } else if (top === "twinkle") {
      // The star over Nebula Shell's crown flares now and then, turning.
      P.accTop.sx = P.accTop.sy = 1 + 0.2 * Math.max(0, Math.sin(t * 3));
      P.accTop.r = Math.sin(t * 0.8) * 0.15;
    } else if (top === "fan") {
      P.accTop.r = Math.sin(t * 1.3) * 0.09 + Math.sin(t * 2.9) * 0.03;
    } else if (top === "sway") {
      // Spring Festival's blossom pin and strands sway, more on the move.
      P.accTop.r = Math.sin(t * 2.1) * (moving ? 0.09 : 0.05);
    } else if (top === "flutter") {
      // Sky Paladin's wings and plume flutter, faster on the move.
      P.accTop.sy = 1 + Math.sin(t * (moving ? 14 : 5)) * 0.05;
      P.accTop.r = Math.sin(t * 1.9) * 0.03;
    } else if (top === "flag") {
      // Golden Fortress's pennant waves in the wind.
      P.accTop.sx = 1 + Math.sin(t * 6) * 0.08;
      P.accTop.sy = 1 + Math.sin(t * 6 + 1.3) * 0.06;
      P.accTop.r = Math.sin(t * 3) * 0.06;
    } else if (top === "rock") {
      // Moon Tide's moon rocks on its staff, a boat on the tide.
      P.accTop.r = Math.sin(t * 1.6) * 0.14;
    } else if (top === "lure") {
      // Abyssal Emperor's lures bob.
      P.accTop.y = Math.sin(t * 2.2) * 1;
      P.accTop.r = Math.sin(t * 1.5 + 0.5) * 0.05;
    } else if (top === "sunturn") {
      // Sunflower Sovereign's flower slowly turns, its petals breathing.
      P.accTop.sx = 1 - 0.14 * (0.5 + 0.5 * Math.sin(t * 0.7));
      P.accTop.sy = 1 + Math.sin(t * 2.2) * 0.03;
      P.accTop.r = Math.sin(t * 0.9) * 0.05;
    } else if (top === "wobble") {
      // Ancient Grove's mushrooms wobble in their moss.
      P.accTop.r = Math.sin(t * 2.6) * 0.08;
      P.accTop.sy = 1 + Math.sin(t * 3.1) * 0.03;
    } else if (top === "flicker") {
      // Inferno Mane's crest of flames flickers.
      P.accTop.sy = 1 + 0.1 * Math.sin(t * 11) + 0.05 * Math.sin(t * 17);
      P.accTop.sx = 1 - 0.04 * Math.sin(t * 13);
      P.accTop.r = Math.sin(t * 5) * 0.04;
    } else if (top === "beat") {
      // Dragonling's wings beat, faster on the move.
      const k = moving ? 0.3 : 0.18;
      P.accTop.sx = 1 - k * (0.5 + 0.5 * Math.sin(t * (moving ? 12 : 6)));
    }

    // ---- a Legendary flaunting its piece: its own move, bigger ----
    if (trick === "flaunt") {
      const on = holdIn(q),
        k = 1 + 2.5 * on;
      P.accTop.r *= k;
      P.accTop.y *= k;
      P.accTop.sx = 1 + (P.accTop.sx - 1) * k;
      P.accTop.sy = 1 + (P.accTop.sy - 1) * k;
      P.head.r += 0.1 * on;
      P.eyes.sy *= 1 - 0.4 * on;
    }

    // ---- a Mythical's signature move, over what it wears ----
    if (isSignature(trick)) signatureParts(P, trick, q, t, view);

    // ---- a spin: what trails (ears, tail, the sprout) lags the turn ----
    if (spin) {
      const lag =
        ((spinYaw(Math.min(1, i.trickP + 0.01)) - spinYaw(i.trickP)) /
          0.01 /
          24) *
        this.face;
      P.tail.r += 0.3 * lag;
      P.top.r += 0.3 * lag;
    }

    // ---- no joint of a 2.0 body turns past its reach ----
    if (motion) withinReach(P, motion, view);

    // ---- a Shellkin's neck reaches as far as its head ----
    if (this.skeleton.neck) this.neck();

    // ---- eyes shut are drawn shut ----
    if (this.skeleton.eyesShut) this.closeEyes(1 - blink * 0.88, trick);

    // ---- a move cut short by the next melts into it ----
    if (motion) this.ease.step(P, i.trick, i.trickP, dt);
  }
  /**
   * A 2.0 body's eyes squashed nearly flat give way to closed ones: arched in
   * a smile where a happy move shuts them, a soft curve in a blink, a
   * stretch or a shake. `blink`: how open the blink alone leaves them.
   */
  private closeEyes(blink: number, trick: PetTrick | null) {
    const P = this.pose,
      { eyes } = P;
    if (eyes.sy > EYES_SHUT) return;
    const smiles =
      eyes.sy / blink <= EYES_SHUT &&
      !!trick &&
      (SMILING.has(trick) || isSignature(trick));
    const lids = smiles ? P.eyesJoy : P.eyesShut;
    Object.assign(lids, eyes, { sx: 1, sy: 1, shown: eyes.shown });
    eyes.shown = 0;
  }
  /** Version 1's fidgets and tricks (a 2.0 body keeps its spin). */
  private classicMoves(
    fid: Fidget | null,
    fp: number,
    trick: PetTrick | null,
    q: number,
    t: number,
  ) {
    const P = this.pose,
      species = this.skin.species,
      side = this.view === "side";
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
    if (fid === "nose") {
      // Nose down, snuffling this way and that.
      const b = bump(fp);
      P.head.y += 2 * b;
      P.head.r += Math.sin(fp * Math.PI * 4) * 0.1 * b;
      if (side) P.head.x -= 1 * b;
      P.eyes.sy *= 1 - 0.35 * b;
      P.tail.r += Math.sin(t * 14) * 0.15 * b;
    }
    if (fid === "ruffle") {
      // Its quills stand up and shiver, then lie down again.
      const b = bump(fp);
      P.quills.sy *= 1 + 0.12 * b;
      P.quills.r += Math.sin(fp * Math.PI * 12) * 0.12 * b;
      P.body.sx *= 1 + Math.sin(fp * Math.PI * 12) * 0.015 * b;
    }
    if (fid === "flutter") {
      // A quick burst of wingbeats: up a little, the sprout dancing.
      const b = bump(fp);
      P.armL.r += (0.9 + Math.sin(t * 26) * 0.6) * b;
      P.armR.r -= (0.9 + Math.sin(t * 26) * 0.6) * b;
      P.body.y -= 3 * b;
      P.top.r += Math.sin(t * 30) * 0.18 * b;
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
      if (trick === "spin") {
        // Feet tucked as it goes round. Its arms and ears stay as drawn:
        // raised, they swung off its body in its side and back drawings.
        P.footL.y -= 1.5 * on;
        P.footR.y -= 1.5 * on;
      }
      if (trick === "cheer" || trick === "hop") {
        // Arms up (one waving, for a hello), ears back, feet tucked.
        const up = trick === "cheer" ? 2.3 : 1.9;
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
      if (trick === "sniff") {
        // Nose to the ground: head (or, all head, its body) bowed, eyes
        // half shut, a few quick sniffs, its tail wagging.
        const sniff = Math.max(0, Math.sin(t * 15)) * on;
        P.eyes.sy *= 1 - 0.45 * on;
        P.eyes.y += 1.4 * on;
        if (species === "sproutling") {
          P.body.r += (side ? -0.1 : 0) * on;
          P.body.sy *= 1 - 0.03 * on - sniff * 0.012;
          P.top.r += (side ? -0.15 : 0) * on + sniff * 0.05;
        } else {
          P.head.y += (species === "shellkin" ? 2.5 : 2.2) * on + sniff * 0.5;
          if (side) P.head.x -= 1.2 * on;
          P.head.r += (side ? -0.12 : 0) * on + sniff * 0.03;
        }
      }
      if (trick === "curl") {
        // A spiky ball: head and paws tucked in, ears flat, eyes shut,
        // quills up all round.
        const c = holdIn(q);
        if (side) {
          P.head.x += 3 * c;
          P.head.y += 3 * c;
        } else P.head.y += 4.5 * c;
        P.earL.r += 0.5 * c;
        P.earR.r -= 0.5 * c;
        P.armL.r -= 0.6 * c;
        P.armR.r += 0.6 * c;
        P.footL.y -= 2 * c;
        P.footR.y -= 2 * c;
        P.quills.sy *= 1 + 0.3 * c;
        P.quills.sx *= 1 + 0.14 * c;
        P.eyes.sy *= 1 - 0.9 * c;
        P.tail.r += 0.4 * c;
      }
      if (trick === "shake") {
        // A shake-off, nose to tail, dying away.
        const k = 1 - q,
          sh = Math.sin(t * 38);
        P.body.r += sh * 0.09 * k;
        P.head.r += Math.sin(t * 38 + 0.5) * 0.08 * k;
        P.quills.r += Math.sin(t * 38 + 1) * 0.18 * k;
        P.earL.r += sh * 0.3 * k;
        P.earR.r -= sh * 0.3 * k;
        P.eyes.sy *= 1 - 0.6 * bump(q);
      }
      if (trick === "tuck") {
        // Head and legs into its shell, a moment there, then a peek out.
        const c = holdIn(q);
        // (From the front its head sits over the shell: it ducks down and
        // draws in, smaller, rather than out of sight.)
        if (side) {
          P.head.x += 9 * c;
          P.head.y += 2 * c;
        } else {
          P.head.y += 8 * c;
          P.head.sx *= 1 - 0.14 * c;
        }
        P.head.sy *= 1 - 0.24 * c;
        P.eyes.sy *= 1 - 0.85 * c;
        P.footL.y -= 2 * c;
        P.footR.y -= 2 * c;
        P.legBL.y -= 2 * c;
        P.legBR.y -= 2 * c;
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

/** Squashed to this much of their height, a 2.0 body's eyes are drawn closed. */
const EYES_SHUT = 0.45;
/** The moves it shuts its eyes in for joy. */
const SMILING: ReadonlySet<PetTrick> = new Set<PetTrick>([
  "hop",
  "dance",
  "love",
  "giggle",
  "cheer",
  "flaunt",
]);

/** Turned this far (radians), an arm is raised: it shows in front of the body. */
const RAISED = 0.9;
/**
 * The parts back to front, this frame: as the art stacks them, except that
 * seen from the front a raised arm (a cheer, a wave) comes in front of the
 * body; behind it, it would vanish. Not a Sproutling's: its leafy arms
 * always stay behind its round body, whatever it does, so only the leaf
 * past its outline shows (owner, 7 Dec: "mọi hành động của sprout thì nên
 * giữ 2 tay phía sau body của nó nha, góc nhìn trước và sau"). (From behind
 * or the side, the art's own order is right: the far arm stays beyond the
 * body.) A 2.0 body keeps one order through every move: its arms are drawn
 * over its body already. A part no move shows now is left out. Fills `out`
 * (no garbage each frame).
 */
export function partsInOrder<T extends { layer: PetLayerName }>(
  parts: readonly T[],
  anim: PetAnimator,
  out: T[] = [],
): T[] {
  out.length = 0;
  const front =
    anim.view === "front" &&
    anim.skin.species !== "sproutling" &&
    !motionOf(anim.skin.species);
  const up = (l: PetLayerName) =>
    front &&
    (l === "armL" || l === "armR") &&
    Math.abs(anim.pose[l].r) > RAISED;
  let held: T[] | null = null;
  for (const p of parts) {
    if (anim.pose[p.layer].shown <= 0) continue;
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
