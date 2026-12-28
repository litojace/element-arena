import type { Rgb } from "../../boss-redesign/kit/color";
import { vec, type Pt, type Vec } from "../../boss-redesign/kit/view";
import {
  BRASS,
  COPPER,
  INKS,
  IVORY,
} from "../../boss-redesign/twins-plug/palette";
import {
  BELLS,
  COLLAR_MIDDLE,
  COLLAR_TOP,
  FRONT,
  halfAt,
  onRig,
  PRONG,
  SIZE,
} from "../../boss-redesign/twins-plug/shape";
import type { Pre } from "../../boss-redesign/twins/shape";
import { mix } from "../fx-timing";
import { TAU, type G } from "./shapes";

/**
 * The Storm Twins' outlines and colors, read off the boss's own solids and
 * materials (boss-redesign/twins-plug), so the little pair of the entrance and
 * the victory is the pair of the raid. The boss is painted light by light into
 * pictures; an effect is drawn as shapes, and these are its shapes.
 *
 * In effect units about the middle of the bell, y down.
 */
/** Half a bell's width, in effect units. */
export const BELL = 21;
const UNIT = BELL / (BELLS.fz.wide * SIZE);
/** From the boss's rig to effect units. */
export const small = (p: Pt): Pt => ({ x: p.x * UNIT, y: p.y * UNIT });
/** Lengths of the boss's sheet in effect units. */
export const sheet = SIZE * UNIT;
/** A point of its body as we see it. */
export const seen = (pre: Pre, p: Vec) => small(onRig(pre, FRONT.at(p)));

const toned = ([r, g, b]: Rgb) =>
  (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
/** A material as flat colors: in the shade, its own, in the light. */
export interface Tones {
  shade: number;
  base: number;
  lit: number;
}
const flat = (
  of: (light: number) => Rgb,
  [shade, base, lit]: [number, number, number],
): Tones => ({
  shade: toned(of(shade)),
  base: toned(of(base)),
  lit: toned(of(lit)),
});
export const METAL = {
  brass: flat(BRASS, [0.36, 0.62, 0.92]),
  copper: flat(COPPER, [0.32, 0.58, 0.86]),
  ivory: flat(IVORY, [0.42, 0.78, 1]),
};
const JELLY: Record<Pre, [number, number, number]> = {
  fz: [0.26, 0.5, 0.8],
  ck: [0.26, 0.5, 0.78],
};
export const hex = (color: string) => parseInt(color.slice(1), 16);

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
  t: number;
}

/** One of the twins: its colors, and the side it keeps to. */
export interface Twin extends Tones {
  pre: Pre;
  ink: number;
  way: -1 | 1;
}
const twin = (pre: Pre, way: -1 | 1): Twin => ({
  pre,
  way,
  ink: hex(INKS[pre].line.calm),
  ...flat(INKS[pre].jelly.calm, JELLY[pre]),
});
/** Fizz, the plug, and Crackle, the outlet. */
export const FIZZ = twin("fz", -1);
export const CRACKLE = twin("ck", 1);

/** The bell: up its left side, over its crown, down its right, `n` a side. */
export function domeOf(pre: Pre, n: number): Pt[] {
  const { foot, crown } = BELLS[pre],
    side = Array.from({ length: n + 1 }, (_, i) => {
      // Closer together where it turns over its crown.
      const y = mix(foot, crown, Math.sin(((i / n) * Math.PI) / 2));
      return seen(pre, vec(halfAt(pre, y), y, 0));
    });
  return [
    ...side.map((p) => ({ x: -p.x, y: p.y })),
    ...side.slice(0, -1).reverse(),
  ];
}
/** The hem's scallops as they hang in front, from its right to its left. */
export function hemOf(pre: Pre, perLobe: number): Pt[] {
  const { foot, scallop, lobes } = BELLS[pre],
    n = Math.round((lobes / 2) * perLobe),
    r = halfAt(pre, foot);
  return Array.from({ length: n + 1 }, (_, i) => {
    const round = Math.PI / 2 - (i / n) * Math.PI,
      low = scallop * Math.abs(Math.cos((round * lobes) / 2)) ** 0.7;
    return seen(pre, vec(Math.sin(round) * r, foot - low, Math.cos(round) * r));
  });
}
/** Where two scallops meet, in front. */
export function notchesOf(pre: Pre): Pt[] {
  const { foot, lobes } = BELLS[pre],
    r = halfAt(pre, foot);
  return Array.from({ length: lobes }, (_, i) => ((i + 0.5) / lobes) * TAU)
    .map((a) => (a > Math.PI ? a - TAU : a))
    .filter((a) => Math.abs(a) < 1.3)
    .map((a) => seen(pre, vec(Math.sin(a) * r, foot, Math.cos(a) * r)));
}

/** A round plate as we see it: its face, and all of it with its edge. */
export interface PlateForm {
  face: (n: number, share?: number) => Pt[];
  all: (n: number) => Pt[];
  /** A point on its face: across, and up it. */
  on: (x: number, up: number) => Pt;
}
/** What a plate is made with (twins-plug/field.ts, plate). */
interface Plate {
  /** Its middle. */
  at: Vec;
  radius: number;
  half: number;
  /** How far its face is tipped to its front. */
  tip: number;
}
function plateForm(pre: Pre, { at, radius, half, tip }: Plate): PlateForm {
  const s = Math.sin(tip),
    c = Math.cos(tip),
    on = (x: number, up: number, out = half) =>
      seen(
        pre,
        vec(at.x + x, at.y + up * s + out * c, at.z - up * c + out * s),
      ),
    round = (n: number, r: number, out: (a: number) => number) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU;
        return on(Math.cos(a) * r, Math.sin(a) * r, out(a));
      });
  return {
    on,
    face: (n, share = 1) => round(n, radius * share, () => half),
    // Its face stands over its back: that is its lower edge.
    all: (n) => round(n, radius, (a) => (Math.sin(a) < 0 ? -half : half)),
  };
}
/**
 * Fizz's collar and Crackle's outlet from the front, as twins-plug/shape.ts
 * has them (its solids keep no sizes; tests/unit/plug-twins.test.ts holds
 * these to them).
 */
export const PLATES: Record<Pre, Plate> = {
  fz: { at: COLLAR_MIDDLE, radius: 45, half: 7, tip: 0 },
  ck: { at: vec(0, 188, 2), radius: 53, half: 11, tip: 0.62 },
};
export const CAPS: Record<Pre, PlateForm> = {
  fz: plateForm("fz", PLATES.fz),
  ck: plateForm("ck", PLATES.ck),
};
/** The outlet's slots and its round hole on its face (twins-plug/cap.ts). */
export const SLOTS = { x: 17, up: 7, wide: 4.6, half: 12.5 };
export const GROUND = { up: -21, r: 7.2 };
/** The brass ring let into it, of its whole width. */
export const RING = 42 / PLATES.ck.radius;

/** A prong's blade; `sunk`: how much of it is in a slot, 0 to 1. */
export function bladeOf(side: -1 | 1, sunk: number): Pt[] {
  const top = PRONG.y + PRONG.half,
    tip = mix(top, COLLAR_TOP + 6, sunk),
    [x, w] = [PRONG.x * side, PRONG.wide],
    cut = 2.6;
  return (
    [
      [-w, COLLAR_TOP - 1],
      [-w, tip - cut],
      [-w + cut, tip],
      [w - cut, tip],
      [w, tip - cut],
      [w, COLLAR_TOP - 1],
    ] as const
  ).map(([dx, y]) => seen("fz", vec(x + dx, y, 0)));
}
export const PRONG_HOLE = { x: PRONG.x, y: PRONG.hole, r: 3.8 };
