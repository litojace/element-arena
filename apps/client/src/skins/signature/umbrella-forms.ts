import type { Rgb } from "../../boss-redesign/kit/color";
import { DEG, vec, type Vec } from "../../boss-redesign/kit/view";
import { EYES } from "../../boss-redesign/twins-umbrella/eyes";
import { faceSpot, PLANS } from "../../boss-redesign/twins-umbrella/face";
import { COLORS, GOLD } from "../../boss-redesign/twins-umbrella/palette";
import { crookLine } from "../../boss-redesign/twins-umbrella/pole";
import {
  CANOPIES,
  CROOK,
  CROWN,
  FRONT,
  HAND,
  hemAt,
  onCloth,
  ribAt,
  RIBS,
  ROD,
  wireEnd,
  within,
  type Hold,
} from "../../boss-redesign/twins-umbrella/shape";
import type { Pre } from "../../boss-redesign/twins/shape";
import { mix } from "../fx-timing";
import type { G, Pt } from "./shapes";

/**
 * The Storm Twins' outlines and colors, read off the boss's own solids and
 * materials (boss-redesign/twins-umbrella), so the little pair of the entrance
 * and the victory is the pair of the raid. The boss is painted light by light
 * into pictures; an effect is drawn as shapes, and these are its shapes.
 *
 * In effect units about its balance, a hand under the cloth; y down.
 */
/** Half of Fizz's cloth, in effect units. */
const HALF = 26;
/** A length of the boss's sheet in effect units. */
export const sheet = HALF / CANOPIES.fz.own.wide(0);
/** The height it turns about. */
const BALANCE = 125;
const middle = FRONT.at(vec(0, BALANCE, 0)).y;
const small = ({ x, y }: Pt): Pt => ({ x: x * sheet, y: (y - middle) * sheet });
/** A point of its body as we see it. */
const seen = (p: Vec) => small(FRONT.at(p));

export const hex = (color: string) => parseInt(color.slice(1), 16);
const toned = ([r, g, b]: Rgb) => (r << 16) | (g << 8) | b;
/** A material as flat colors: in the shade, its own, in the light. */
export interface Tones {
  shade: number;
  base: number;
  lit: number;
}
const flat = (ramp: readonly string[]): Tones => ({
  shade: hex(ramp[1]),
  base: hex(ramp[2]),
  lit: hex(ramp[3]),
});
export const BRASS = flat(GOLD);

/** One of the twins: its colors, and the side it keeps to. */
export interface Twin extends Tones {
  pre: Pre;
  ink: number;
  /** Inside its cloth, where no light comes. */
  deep: number;
  wood: Tones;
  way: -1 | 1;
}
const twin = (pre: Pre, way: -1 | 1): Twin => ({
  pre,
  way,
  ink: toned(COLORS[pre].ink),
  deep: hex(COLORS[pre].cloth.calm[0]),
  wood: flat(COLORS[pre].wood),
  ...flat(COLORS[pre].cloth.calm),
});
/** Fizz, flung open, and Crackle, half shut. */
export const FIZZ = twin("fz", -1);
export const CRACKLE = twin("ck", 1);

/** What one of them is drawn with, at one moment. */
export interface TwinPen {
  g: G;
  /** A point of its body on the screen. */
  at: (p: Pt) => Pt;
  /** How long a unit of it is on the screen. */
  u: number;
  plain: boolean;
  /** Large enough for the thinnest lines: smaller, they only muddy it. */
  fine: boolean;
}

/** Its cloth, held one way. */
export interface ClothForm {
  /** Up its left side, over its crown, down its right. */
  sides: Pt[];
  /** Its hem in front, from its right to its left, and on round behind. */
  hem: Pt[];
  back: Pt[];
  /** Its wires in front, from the hem up, and all their ends. */
  wires: Pt[][];
  knobs: Pt[];
  /** The part turned from the light, and the glint where it falls. */
  dim: Pt[];
  glint: Pt[];
  eyes: Pt;
  mouth: Pt;
  /** Its face's size there, of its own. */
  face: number;
}
/** The angles from `a` to `b`, in `n` steps. */
const angles = (a: number, b: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n) * DEG);

function clothOf(pre: Pre, hold: Hold, plain: boolean): ClothForm {
  const c = CANOPIES[pre][hold],
    n = plain ? 6 : 10,
    /** A line up the cloth, `a` round from its front. */
    up = (a: number, from = 0, to = 1, steps = n) =>
      Array.from({ length: steps + 1 }, (_, i) => {
        // Closer together where it turns over its crown.
        const t = Math.sin((mix(from, to, i / steps) * Math.PI) / 2);
        return seen(onCloth(c, a, mix(hemAt(c, a), c.crown, t)));
      }),
    hem = (a: number) => seen(onCloth(c, within(a), hemAt(c, within(a)))),
    front = (a: number) => Math.cos(a) > 0,
    ribs = Array.from({ length: RIBS }, (_, i) => i),
    spot = (y: number) => small(faceSpot(pre, hold, 0, y)),
    { eyes, mouth, size } = PLANS[pre][hold];
  return {
    sides: [
      ...up(-90 * DEG),
      ...up(90 * DEG)
        .slice(0, -1)
        .reverse(),
    ],
    hem: angles(90, -90, plain ? 12 : 24).map(hem),
    back: angles(-90, -270, plain ? 8 : 16).map(hem),
    wires: ribs
      .map(ribAt)
      .filter(front)
      .map((a) => up(a, 0, 1, plain ? 3 : 6)),
    knobs: ribs
      .filter((i) => Math.cos(ribAt(i)) > (plain ? 0 : -0.5))
      .map((i) => seen(wireEnd(c, i))),
    dim: [
      ...up(38 * DEG),
      ...up(90 * DEG)
        .slice(0, -1)
        .reverse(),
    ],
    glint: [
      ...up(-58 * DEG, 0.3, 0.72, 4),
      ...up(-34 * DEG, 0.3, 0.72, 4).reverse(),
    ],
    eyes: spot(eyes),
    mouth: spot(mouth),
    face: size,
  };
}
const forms = new Map<string, ClothForm>();
export function clothForm(pre: Pre, hold: Hold, plain: boolean) {
  const key = `${pre} ${hold} ${plain}`,
    form = forms.get(key) ?? clothOf(pre, hold, plain);
  forms.set(key, form);
  return form;
}
const between = (a: Pt[], b: Pt[], k: number) =>
  a.map((p, i) => ({ x: mix(p.x, b[i].x, k), y: mix(p.y, b[i].y, k) }));
/** Its cloth `k` of the way from its own hold to another. */
export function heldAt(
  pre: Pre,
  hold: Hold,
  k: number,
  plain: boolean,
): ClothForm {
  const own = clothForm(pre, "own", plain);
  if (k <= 0) return own;
  const to = clothForm(pre, hold, plain);
  if (k >= 1) return to;
  const [eyes, mouth] = between([own.eyes, own.mouth], [to.eyes, to.mouth], k);
  return {
    sides: between(own.sides, to.sides, k),
    hem: between(own.hem, to.hem, k),
    back: between(own.back, to.back, k),
    wires: own.wires.map((wire, i) => between(wire, to.wires[i], k)),
    knobs: between(own.knobs, to.knobs, k),
    dim: between(own.dim, to.dim, k),
    glint: between(own.glint, to.glint, k),
    eyes,
    mouth,
    face: mix(own.face, to.face, k),
  };
}

/** What carries it: the pole, the crook, and the rod on its crown. */
export interface PoleForm {
  pole: Pt[];
  crook: Pt[];
  rod: Pt[];
  /** Where a rope lies in its crook, and the tip its current leaves by. */
  hook: Pt;
  tip: Pt;
}
const poleOf = (pre: Pre): PoleForm => ({
  pole: [CROWN[pre] - 4, 100, 44].map((y) => seen(vec(0, y, 0))),
  crook: crookLine(HAND[pre]).map(({ x, y, z }) => seen(vec(x, y, z))),
  rod: [-4, 8, 18, ROD].map((y) => seen(vec(0, CROWN[pre] + y, 0))),
  hook: seen(vec(HAND[pre] * CROOK.x, CROOK.y - CROOK.r + 4, 0)),
  tip: seen(vec(0, CROWN[pre] + ROD + 6, 0)),
});
export const POLES: Record<Pre, PoleForm> = {
  fz: poleOf("fz"),
  ck: poleOf("ck"),
};

/** Its eyes on its own cloth: how far to each side, and their size. */
const eyesOf = (pre: Pre) => {
  const { around, w, h } = EYES[pre],
    { x } = onCloth(CANOPIES[pre].own, around * DEG, PLANS[pre].own.eyes);
  return { side: x * sheet, w: w * sheet, h: h * sheet };
};
export const LOOKS = { fz: eyesOf("fz"), ck: eyesOf("ck") };
