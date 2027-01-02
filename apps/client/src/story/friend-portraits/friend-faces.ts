/**
 * The face each champion shows only a friend: its comic portrait
 * (docs/story-server.md, "Friendship"). Made of the champion's own faces
 * (creature-design.ts, `AnyMood`), its own paws raised and a thing it holds
 * (portrait-figure.ts puts them together). One row a champion.
 */
import type { CharacterId } from "@arena/shared";
import type { ToldFace } from "../../art/story-faces";
import type { CreaturePart } from "../../creature-design";
import { creaturePalette as COATS } from "../../creature-palette";
import {
  bigLeaf,
  cushion,
  duck,
  feather,
  flower,
  huggedTail,
  lanternStaff,
  marshmallow,
  meltDrop,
  mochi,
  openEye,
  snowflake,
  sparks,
  sprout,
  thirdEye,
} from "./portrait-props";

/** A piece of the drawing moved from its place. */
export interface Moved {
  /** One of its parts, or what a selector finds in it. */
  piece: { part: CreaturePart } | { all: string };
  by: string;
  /** In front of the face; else a raised arm is over the torso, and over what
   *  it holds (`prop`), under the head. */
  front?: boolean;
}

export interface FriendFace {
  /** The square shown: its middle and its side (WAIST_UP when not given). */
  view?: { x: number; y: number; side: number };
  /** The head's tilt in degrees. */
  tilt?: number;
  /** Its face: the one it has every day when not given. */
  face?: ToldFace;
  /** Eyes unlike the face's, on the reader's left and right (a wink). */
  eyes?: { left?: ToldFace; right?: ToldFace };
  /** Eyes it has in no face of its own, in the head's units. */
  ownEyes?: string;
  /** Its paws open, for `paw` to raise; else they rest as they do in a fight. */
  pawsUp?: boolean;
  /** Those paws lie over its body or its cheeks: their shoulders are whole
   *  (RedesignContext.across). Else they come out of the torso. */
  across?: boolean;
  moved?: Moved[];
  /** Drawn over its forehead. */
  over?: string;
  /** Held in front of the body (portrait-props.ts), behind the front paws. */
  prop?: string;
  /** Its parts to leave out. */
  omit?: CreaturePart[];
  /** Leave out the marks drawn on the head (Pyranda's sweat drop). */
  noMarks?: boolean;
}

/** From the waist up, the face about two thirds of the circle's width. */
export const WAIST_UP = { x: 100, y: 82, side: 150 };

/** Where the raised arms start, in the portrait's units. */
const SHOULDER = { armL: [82, 130.7], armR: [118, 130.7] } as const;
/**
 * A raised paw: `turn` degrees from hanging straight down, outward (90 points
 * to the side, 180 up), its shoulder moved by (x, y), `size` times as big.
 */
const paw = (
  part: keyof typeof SHOULDER,
  turn: number,
  { x = 0, y = 0, size = 1, front = true } = {},
): Moved => {
  const [sx, sy] = SHOULDER[part];
  const way = part === "armL" ? 1 : -1;
  return {
    piece: { part },
    by: `translate(${sx + x} ${sy + y}) rotate(${turn * way}) scale(${size}) translate(${-sx} ${-sy})`,
    front,
  };
};
/** Both paws, one the other's mirror. */
const paws = (turn: number, { x = 0, y = 0, size = 1, front = true } = {}) => [
  paw("armL", turn, { x: -x, y, size, front }),
  paw("armR", turn, { x, y, size, front }),
];
/** A part shrunk toward a point, so its tips stay inside the circle. */
const shrunk = (part: CreaturePart, y: number, wide: number, tall = wide) => ({
  piece: { part },
  by: `translate(100 ${y}) scale(${wide} ${tall}) translate(-100 -${y})`,
});

export const FRIEND_FACES: Record<CharacterId, FriendFace> = {
  // Caught smiling: it looks away and scratches its cheek.
  wombolder: {
    tilt: -7,
    face: { mood: "gentle", gaze: "up-left" },
    pawsUp: true,
    moved: [paw("armR", 142, { x: 0, y: 0.5 })],
  },
  // Brave for once: no sweat drop, a fist up.
  pyranda: {
    view: { x: 101, y: 82, side: 156 },
    tilt: 5,
    face: { mood: "determined" },
    noMarks: true,
    pawsUp: true,
    moved: [
      shrunk("ears", 60, 0.9),
      shrunk("earFar", 60, 0.9),
      paw("armL", 126, { x: -1, y: 0 }),
    ],
  },
  // The ink mask pushed up: its real eyes, and a shy smile.
  shadopus: {
    view: { x: 100, y: 84, side: 160 },
    tilt: -4,
    ownEyes: openEye(81, 94, 11, "#ff5fc4") + openEye(119, 94, 11, "#ff5fc4"),
    moved: [
      {
        piece: { all: "[data-cloth]" },
        by: "translate(100 65) scale(.95 1) translate(-100 -92)",
      },
    ],
  },
  // It always leaves first. This time it waits, hand up for a high five.
  tidefin: {
    view: { x: 99, y: 84, side: 160 },
    tilt: 6,
    pawsUp: true,
    moved: [
      shrunk("ears", 84, 0.84, 0.86),
      shrunk("earFar", 84, 0.84, 0.86),
      paw("armL", 126, { x: -1.5, y: -1, size: 1.2 }),
    ],
  },
  // A static hug: arms wide, a wink, the gentle setting.
  voltkit: {
    tilt: -5,
    eyes: { right: { mood: "happy" } },
    pawsUp: true,
    prop: sparks(40, 98, -28) + sparks(160, 98, 28),
    omit: ["tail"],
    moved: [
      shrunk("ears", 66, 0.88),
      shrunk("earFar", 66, 0.88),
      ...paws(112, { x: 1, size: 1.2, front: false }),
    ],
  },
  // It toasted you a marshmallow. Only one fire.
  cindrake: {
    tilt: 4,
    face: { mood: "happy" },
    pawsUp: true,
    prop: marshmallow(44, 98, -8),
    omit: ["tail"],
    moved: [
      shrunk("flame", 50, 0.84, 0.62),
      shrunk("ears", 70, 0.86),
      shrunk("earFar", 70, 0.86),
      paw("armL", 128, { x: -3, y: 2 }),
    ],
  },
  // It heard your steps, and kept you a cushion.
  auralynx: {
    tilt: -4,
    face: { mood: "gentle", gaze: "right" },
    pawsUp: true,
    prop: cushion(100, 135),
    // The cushion hides its ruff.
    omit: ["wings", "scarf"],
    moved: [
      shrunk("ears", 62, 0.86, 0.7),
      shrunk("earFar", 62, 0.86, 0.7),
      ...paws(-26, { x: 24, y: -12, front: false }),
    ],
  },
  // You're its favorite light: both paws on its cheeks.
  lumoth: {
    view: { x: 100, y: 77, side: 170 },
    pawsUp: true,
    across: true,
    moved: [
      shrunk("flame", 50, 0.72, 0.56),
      shrunk("wings", 120, 0.84),
      ...paws(196, { x: 20, y: 6 }),
    ],
  },
  // Three eyes, zero leaks: two shut, the third awake.
  mystowl: {
    face: { mood: "happy" },
    over: thirdEye(100, 52),
    moved: [shrunk("ears", 56, 0.8), shrunk("earFar", 56, 0.8)],
  },
  // It set off yesterday to bring you this.
  terradon: {
    tilt: 8,
    face: { mood: "happy" },
    pawsUp: true,
    prop: flower(45, 90, -20),
    moved: [
      shrunk("flame", 56, 0.84, 0.7),
      paw("armL", 122, { x: -4, front: false }),
    ],
  },
  // The lantern is lit for you. Not haunted. Much.
  duskveil: {
    view: { x: 107, y: 78, side: 178 },
    tilt: -3,
    face: { mood: "happy" },
    pawsUp: true,
    prop: lanternStaff(149, 137, COATS.duskveil.glow, COATS.duskveil.dark),
    omit: ["tail"],
    moved: [paw("armR", 70)],
  },
  // Stuck together now: its own tail in both arms, half for you.
  coilemur: {
    view: { x: 102, y: 82, side: 160 },
    tilt: 5,
    pawsUp: true,
    across: true,
    prop: huggedTail(
      COATS.coilemur.accent,
      COATS.coilemur.light,
      COATS.coilemur.dark,
    ),
    omit: ["tail"],
    moved: [
      shrunk("ears", 62, 0.86, 0.8),
      shrunk("earFar", 62, 0.86, 0.8),
      ...paws(-14, { x: 2, y: -8, front: false }),
    ],
  },
  // A snowflake for you, and only slightly melting.
  glacelle: {
    tilt: -6,
    face: { mood: "gentle", gaze: "down-left" },
    pawsUp: true,
    across: true,
    over: meltDrop(130, 62),
    prop: snowflake(46, 112),
    omit: ["wings"],
    moved: [
      shrunk("ears", 62, 0.86),
      shrunk("earFar", 62, 0.86),
      paw("armL", 78, { x: -8, y: 8, size: 0.8 }),
    ],
  },
  // One feather, for you. It doesn't do this. Ever.
  halcyra: {
    view: { x: 98, y: 79, side: 160 },
    tilt: 6,
    face: { mood: "gentle", gaze: "up-right" },
    prop: feather(42, 106, -14),
    moved: [
      shrunk("ears", 56, 0.95, 0.8),
      shrunk("flame", 56, 0.9, 0.66),
      paw("armL", 84, { x: -4, y: 6 }),
    ],
  },
  // Its eyes are open: only a friend sees them. The ducks approve.
  sunbara: {
    view: { x: 100, y: 79, side: 158 },
    ownEyes:
      openEye(72.5, 91, 10.6, "#c9782b") + openEye(127.5, 91, 10.6, "#c9782b"),
    pawsUp: true,
    across: true,
    prop: duck(98, 141),
    omit: ["scarf"],
    moved: [shrunk("flame", 50, 0.86), ...paws(-22, { x: 6 })],
  },
  // Its last mochi. Half. It is being very brave about it.
  astrabun: {
    view: { x: 99, y: 80, side: 156 },
    tilt: -7,
    face: { mood: "worried", gaze: "down-left" },
    pawsUp: true,
    prop: mochi(48, 108, -8),
    moved: [
      shrunk("ears", 60, 0.84, 0.6),
      shrunk("earFar", 60, 0.84, 0.6),
      paw("armL", 122, { x: -2, y: 2 }),
    ],
  },
  // It unrolls for you: peeking over its shiniest leaf.
  pangrove: {
    pawsUp: true,
    across: true,
    prop: bigLeaf(100, 134),
    moved: [shrunk("flame", 58, 0.9, 0.75), ...paws(184, { x: 22, y: 14 })],
  },
  // One eye awake, for you. It planted you something.
  mossloth: {
    view: { x: 107, y: 83, side: 160 },
    tilt: -8,
    eyes: { left: { mood: "happy" }, right: { mood: "surprised" } },
    prop: sprout(158, 119),
    moved: [shrunk("flame", 60, 0.9, 0.75), paw("armR", 62, { x: 2, y: 0 })],
  },
};
