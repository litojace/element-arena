import { CHAMPION_OUTLINE } from "../../art-outline";
import {
  alongSpine,
  flat,
  ribbon,
  ribbonSides,
  smooth,
  swelling,
  type Pt,
} from "../kit";
import type { Spine } from "./materials";
import type { Kit } from "./soft";
import { openingBand, roundEdge, UNDER_CLOTH } from "./tail-openings";

/**
 * A tail from behind. It starts in the middle of the lower back, comes down
 * toward the camera and sweeps round to its side in one curve, so no cut end of
 * it is ever seen (the owner, 28 Dec). Past its root it is the champion's
 * own tail, to the pixel.
 */
export interface TailBehind {
  /** The outline of what stays: down its lower side to the tip, and back. */
  stays: readonly Pt[];
  /** The root's outline: from its far side round the bottom... */
  outer: readonly Pt[];
  /** ...and back along the top to the near side. */
  inner: readonly Pt[];
  /** Where the root rounds off, if not straight above its middle. */
  end?: Pt;
}
/** What it is drawn in. */
interface Coat {
  /** The coat it shares with the back. */
  fur: string;
  ink: string;
  dark: string;
  /** Through cloth: the trim of its opening (`openingOf`). */
  opening?: string | null;
}
const open = (points: readonly Pt[]) => smooth(points, false);

/** The outline of a tail along a spine, from one of its points on. */
export const staysFrom = (own: Spine, from: number): Pt[] => {
  const sides = ribbonSides(own);
  return sides.slice(from, sides.length - from);
};
/** A tail along a spine: `root` takes the place of its first `from` points. */
export interface Rerooted {
  own: Spine;
  from: number;
  root: Spine;
}
/**
 * The middle of the whole tail from root to tip, [x, y, half its width], for
 * what bends the drawing along it (the story's films).
 */
export const middleOf = ({ own, from, root }: Rerooted): Spine => [
  ...root,
  ...own.slice(from),
];
/** An outline's end runs out on the back, bending in over the root. */
const fade = (before: Pt, end: Pt, turn: number) => {
  const [dx, dy] = [end[0] - before[0], end[1] - before[1]],
    long = Math.hypot(dx, dy);
  const step = (reach: number, bend: number): Pt => [
    end[0] + ((dx * Math.cos(bend) - dy * Math.sin(bend)) / long) * reach,
    end[1] + ((dx * Math.sin(bend) + dy * Math.cos(bend)) / long) * reach,
  ];
  return swelling(
    [
      [(before[0] + end[0]) / 2, (before[1] + end[1]) / 2],
      end,
      step(3.2, turn * 0.12),
      step(6.4, turn * 0.26),
    ],
    CHAMPION_OUTLINE,
  );
};

/**
 * Drawn where something lies over the root: a soft shadow on the back, the
 * tail with `inner` on it and its two edges running out into the coat, unless
 * `fades` is false or it comes through cloth.
 */
export const drawnBehind = (
  k: Kit,
  tail: TailBehind,
  { fur, ink, dark, opening }: Coat,
  inner: (shape: string) => string,
  { fades = !opening } = {},
) => {
  const { outer, stays, inner: near } = tail,
    edge = [...outer, ...stays, ...near],
    [left, right] = [outer[0], near.at(-1)!];
  const middle = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2] as const,
    wide = Math.hypot(right[0] - left[0], right[1] - left[1]) / 2;
  const top: Pt = tail.end ?? [middle[0], middle[1] - wide * 0.45];
  const shape = `${open([...edge, top])}Z`;
  const shadow = outer
    .slice(0, 5)
    .map(([x, y], i): [number, number, number] => [
      x - 1.6 + i * 0.3,
      y + 0.4,
      [0.3, 2, 2.6, 2, 0.3][i],
    ]);
  const rootCoat = () =>
    k.radial(
      "tailRoot",
      [middle[0], middle[1] - wide * 0.4, wide * 1.35],
      [
        [0.6, fur, 0],
        [1, fur],
      ],
    );
  return (
    flat(ribbon(shadow), dark, 0.26) +
    k.form(shape, fades ? rootCoat() : fur, inner(shape), {
      outline: open(edge),
    }) +
    (fades
      ? flat(fade(outer[1], outer[0], 1), ink) +
        flat(fade(near.at(-2)!, right, -1), ink)
      : "") +
    (opening
      ? openingBand(
          roundEdge(
            middle,
            [wide + 1, wide * 0.6],
            Math.atan2(left[0] - right[0], right[1] - left[1]),
          ),
          opening,
          { dark, ink },
        )
      : "")
  );
};

/**
 * Two places for each stretch of a spine but the last, whose own end shapes the
 * tip: its edge has no corner.
 */
const closely = (spine: Spine): Spine => [
  ...alongSpine(spine, spine.length * 2 - 3, [
    0,
    (spine.length - 2) / (spine.length - 1),
  ]).map(({ x, y, half }) => [x, y, half] as const),
  spine.at(-1)!,
];
/** A line of light or shade beside a tail's middle, thin where it starts. */
const along = (spine: Spine, side: number, from: number, wide: number) =>
  ribbon(
    alongSpine(spine, 10, [from, 0.96]).map(({ x, y, half, dx, dy }, i) => [
      x - dy * half * side,
      y + dx * half * side,
      (wide / 2) * Math.min(1, 0.06 + i / 3),
    ]),
  );
/** The light and shade that make it round (`rounded`), from past its root. */
export const roundedBehind = (
  spine: Spine,
  half: number,
  shade: string,
  from = 0.2,
) =>
  flat(along(spine, 0.78, from, half * 0.62), shade, 0.34) +
  flat(along(spine, -0.42, from + 0.08, half * 0.34), "#ffffff", 0.6);
/** How many of those places its outline takes to come in from nothing. */
const SOFT = 3;
/**
 * Drawn on an open back: it grows out sideways from the middle, above the feet.
 * The coat runs on into it with no line over its root; its two edges come in
 * softly from there, over a soft shadow (the LEAD's round of 28 Dec: a root that
 * came straight down hid a foot and drew a crease). `opens`: how far along the
 * coat has closed. Through cloth its root is whole, in an opening of its size.
 */
export const grownBehind = (
  k: Kit,
  spine: Spine,
  { fur, ink, dark, opening }: Coat,
  inner: (shape: string) => string,
  opens = 18,
) => {
  const places = closely(spine),
    sides = ribbonSides(places),
    shape = smooth(sides);
  const [[x, y, half], [toX, toY]] = [spine[0]!, spine[1]!],
    long = Math.hypot(toX - x, toY - y);
  const coat = k.linear(
    "tailRoot",
    [x, y, x + ((toX - x) / long) * opens, y + ((toY - y) / long) * opens],
    [
      [0.1, fur, 0],
      [1, fur],
    ],
  );
  const under = sides
    .slice(1, SOFT * 2)
    .map(([px, py], i, { length }): [number, number, number] => {
      const deep = 0.2 + 2 * Math.sin((i / (length - 1)) * Math.PI);
      return [px, py + deep, deep];
    });
  if (opening === UNDER_CLOTH)
    return k.form(shape, fur, inner(shape), { outline: open(sides) });
  if (opening) {
    const rim = roundEdge(
      [x, y],
      [half + 1.6, half * 0.7 + 1],
      Math.atan2(y - toY, x - toX),
    );
    return (
      flat(ribbon(under), dark, 0.2) +
      flat(`${open(rim)}Z`, fur) +
      k.form(shape, fur, inner(shape), { outline: open(sides) }) +
      openingBand(rim, opening, { dark, ink }, half < 6 ? 0.76 : 0.9)
    );
  }
  const softly = (edge: readonly Pt[]) =>
    flat(swelling(edge.slice(0, SOFT + 2).reverse(), CHAMPION_OUTLINE), ink);
  return (
    flat(ribbon(under), dark, 0.2) +
    k.form(shape, coat, inner(shape), {
      outline: open(sides.slice(SOFT, sides.length - SOFT)),
    }) +
    softly(sides) +
    softly([...sides].reverse())
  );
};

/**
 * Where a place on the tail seen from the front lies along the tail from
 * behind: what a costume puts there stays where it was past the root.
 */
export const sameOnBehind =
  (own: Spine, behind: Spine) =>
  (at: number): number => {
    const [place] = alongSpine(own, 1, [at, at]),
      steps = 120;
    const away = alongSpine(behind, steps + 1).map(({ x, y }) =>
      Math.hypot(x - place!.x, y - place!.y),
    );
    return away.indexOf(Math.min(...away)) / steps;
  };
