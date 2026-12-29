import { CHAMPION_OUTLINE } from "../../art-outline";
import {
  alongSpine,
  flat,
  line,
  ribbon,
  ribbonSides,
  smooth,
  swelling,
  type Pt,
  type SpinePoint,
} from "../kit";
import type { Spine } from "./materials";
import type { Kit } from "./soft";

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
  /**
   * For a root low on the back: the heights between which its coat closes over
   * the back's, level all the way across. By default a round opening.
   */
  closes?: readonly [from: number, to: number];
}
/** What it is drawn in. */
interface Coat {
  /** The coat it shares with the back. */
  fur: string;
  ink: string;
  dark: string;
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
/** How many places light and shade follow along a tail (`rail`). */
const PLACES = 9;
/** Along a line beside a tail's middle, `at` of its half width out. */
const beside = (places: readonly SpinePoint[], at: number) =>
  places.map(({ x, y, half, dx, dy }): Pt => [
    x - dy * half * at,
    y + dx * half * at,
  ]);
const rootPlaces = ({ own, from, root }: Rerooted) =>
  alongSpine([...root, own[from]!], 7, [0.12, 0.9]);
const ownPlaces = ({ own, from }: Rerooted) =>
  alongSpine(own, PLACES, [0.04, 0.96]).filter(
    (_, i) => 0.04 + (i * 0.92) / (PLACES - 1) > from / (own.length - 1),
  );
/** Shade under the root alone, thin where it starts and where it ends. */
export const rootShade = (tail: Rerooted, shade: string, width: number) =>
  flat(
    ribbon(
      beside(rootPlaces(tail), 0.8).map(([x, y], i, { length }) => [
        x,
        y,
        (width / 2) * Math.sin(((i + 0.2) / (length - 0.6)) * Math.PI),
      ]),
    ),
    shade,
    0.34,
  );
/**
 * The light and shade that make it round (`rounded`): the shade swells along
 * its new root, the light starts `light` of the way down that.
 */
export const roundedBehind = (
  tail: Rerooted,
  half: number,
  shade: string,
  { light = 0.3, bright = 0.6 } = {},
) => {
  const root = rootPlaces(tail),
    rest = ownPlaces(tail),
    wide = half * 0.62;
  const under = beside([...root, ...rest.slice(0, 1)], 0.78);
  return (
    `<g opacity=".34">${flat(
      ribbon(
        under.map(([x, y], i) => [
          x,
          y,
          (wide / 2) * Math.min(1, 0.08 + i / (root.length - 2)),
        ]),
      ),
      shade,
    )}${line(open(beside(rest, 0.78)), shade, wide)}</g>` +
    line(
      open(
        beside(
          [...root.slice(Math.round(light * root.length)), ...rest],
          -0.42,
        ),
      ),
      "#ffffff",
      half * 0.34,
      bright,
    )
  );
};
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
 * Drawn: a soft shadow on the back, the tail with `inner` on it, and its two
 * edges running out into the coat. `fades: false` where something covers the root.
 */
export const drawnBehind = (
  k: Kit,
  tail: TailBehind,
  { fur, ink, dark }: Coat,
  inner: (shape: string) => string,
  { fades = true } = {},
) => {
  const { outer, stays, inner: near } = tail,
    edge = [...outer, ...stays, ...near],
    [left, right] = [outer[0], near.at(-1)!];
  const middle = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2] as const,
    wide = Math.hypot(right[0] - left[0], right[1] - left[1]) / 2;
  const top: Pt = [middle[0], middle[1] - wide * (tail.closes ? 0.1 : 0.45)];
  const shape = `${open([...edge, top])}Z`;
  const shadow = outer
    .slice(0, 5)
    .map(([x, y], i): [number, number, number] => [
      x - 1.6 + i * 0.3,
      y + 0.4,
      [0.3, 2, 2.6, 2, 0.3][i],
    ]);
  const rootCoat = () =>
    tail.closes
      ? k.linear(
          "tailRoot",
          [0, tail.closes[0], 0, tail.closes[1]],
          [
            [0, fur, 0],
            [1, fur],
          ],
        )
      : k.radial(
          "tailRoot",
          [middle[0], middle[1] - wide * 0.4, wide * 1.35],
          [
            [0.6, fur, 0],
            [1, fur],
          ],
        );
  /** Past its near side a low root is all tail. */
  const nearSide = () =>
    fades && tail.closes
      ? flat(
          shape,
          k.linear(
            "tailSide",
            [right[0] - 4, 0, right[0] + 2, 0],
            [
              [0, fur, 0],
              [1, fur],
            ],
          ),
        )
      : "";
  return (
    flat(ribbon(shadow), dark, 0.26) +
    k.form(shape, fades ? rootCoat() : fur, nearSide() + inner(shape), {
      outline: open(edge),
    }) +
    (fades
      ? flat(fade(outer[1], outer[0], 1), ink) +
        flat(fade(near.at(-2)!, right, -1), ink)
      : "")
  );
};
