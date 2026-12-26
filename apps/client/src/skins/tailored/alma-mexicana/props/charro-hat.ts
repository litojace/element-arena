import type { CharacterId } from "@arena/shared";
import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/**
 * A sombrero de charro in felt: a tall pinched crown, a wide brim whose edge
 * turns up all round like a saucer's, both worked in galoon, and a corded band
 * (toquilla). Its opening is the champion's own head at that height, so the
 * hat goes round the skull in every view and nothing shows above the brim.
 */
export interface CharroHat {
  head: CharacterId;
  felt: Fabric;
  /** The galoon, and what the band is studded with. */
  thread: Fabric;
  silver: Fabric;
  /** Where the opening meets the head's sides. */
  y: number;
  /** How far the brim reaches past the head, and how tall the crown stands. */
  brim: number;
  crown: number;
}
/** How much of the brim's roundness is seen, and how far its edge turns up. */
const SEEN: Record<RedesignView, { tilt: number; lift: number; sag: number }> =
  {
    down: { tilt: 9.4, lift: 6, sag: 10 },
    left: { tilt: 6.6, lift: 5.4, sag: 8 },
    up: { tilt: 7.4, lift: 5, sag: 12 },
  };

interface Fit {
  middle: number;
  half: number;
  brim: Drape;
  crown: Drape;
  top: number;
  rim: { y: number; left: number; right: number; tilt: number };
}
const fitted = (hat: CharroHat, dir: RedesignView): Fit => {
  const [a, b] = sides(hat.head, dir, hat.y),
    middle = (a + b) / 2,
    half = (b - a) / 2 + 1,
    { tilt, lift, sag } = SEEN[dir],
    reach = half + hat.brim,
    edge = hat.y - lift,
    top = hat.y - hat.crown;
  return {
    middle,
    half,
    top,
    rim: { y: edge, left: middle - reach, right: middle + reach, tilt },
    // The near side of the turned-up edge, seen from outside.
    brim: drape([
      [edge, middle - reach, middle + reach, tilt],
      [hat.y, middle - half * 1.02, middle + half * 1.02, sag],
    ]),
    crown: drape([
      [top, middle - half * 0.4, middle + half * 0.4, 1.6],
      [top + hat.crown * 0.3, middle - half * 0.5, middle + half * 0.5, 2.4],
      [top + hat.crown * 0.66, middle - half * 0.74, middle + half * 0.74, 3.6],
      [hat.y - 5, middle - half * 0.97, middle + half * 0.97, 5],
      [hat.y + 2, middle - half, middle + half, 6],
    ]),
  };
};
const n = (v: number) => +v.toFixed(1);

/** A scroll of galoon: two curls out of one stem, with a leaf between. */
const SCROLL =
  "M0 4Q-1 0 -4.6 -.4Q-8 -.2 -7.4 2.8Q-6.4 4.6 -4.8 3.2M0 4Q1 0 4.6 -.4Q8 -.2 7.4 2.8Q6.4 4.6 4.8 3.2M0 4V-4";
const scroll = (thread: Fabric) =>
  line(SCROLL, thread.deep, 2.4) +
  line(SCROLL, thread.base, 1.4) +
  flat("M0 -6.4Q2.2 -3.6 0 -1.4Q-2.2 -3.6 0 -6.4Z", thread.light);

/** The far half of the brim, its worked upper side. */
const inside = (k: Kit, { felt, thread }: CharroHat, { rim, middle }: Fit) => {
  const { y, left, right, tilt } = rim,
    rx = (right - left) / 2;
  const round = (s: number) =>
    `M${n(middle - rx * s)} ${y}A${n(rx * s)} ${n(tilt * s)} 0 0 1 ${n(middle + rx * s)} ${y}`;
  return (
    path(
      `M${n(left)} ${y}A${n(rx)} ${tilt} 0 0 1 ${n(right)} ${y}A${n(rx)} ${tilt} 0 0 1 ${n(left)} ${y}Z`,
      k.linear(
        "inside",
        [0, y - tilt, 0, y + tilt],
        [
          [0, felt.light],
          [0.3, felt.base],
          [1, felt.deep],
        ],
      ),
    ) +
    line(round(0.93), thread.base, 1.6) +
    `<path d="${round(0.8)}" fill="none" stroke="${thread.base}" stroke-width="2.2" stroke-dasharray="1.2 3.6" stroke-linecap="round"/>`
  );
};
/** The turned-up edge nearest the viewer, piped and worked round. */
const near = (
  k: Kit,
  { felt, thread }: CharroHat,
  { rim: { y, left, right }, brim }: Fit,
  foot: number,
) => {
  const upper = brim.along(y),
    lower = brim.along(foot, -1, 1).slice(1, -1);
  const shape = `${smooth(upper, false)}${smooth([[right, y] as Pt, ...[...lower].reverse(), [left, y] as Pt], false).replace(/^M\S+ \S+?(?=C)/, "")}Z`;
  const middle = (y + foot) / 2;
  return k.form(
    shape,
    clothFill(k, "edge", felt, [left, y, right, foot + 8]),
    [-0.62, -0.31, 0, 0.31, 0.62]
      .map((u) => sewn(scroll(thread), brim.spot(u, middle + 0.4), 0.58))
      .join("") +
      line(smooth(upper, false), thread.deep, 5.4) +
      line(smooth(upper, false), thread.base, 3.6) +
      line(smooth(upper, false), thread.light, 1, 0.9),
  );
};
/** The crown, pinched in front, with galoon up it and the band round its foot. */
const crownOf = (
  k: Kit,
  { felt, thread, silver, y }: CharroHat,
  { crown: on, top, middle, half }: Fit,
  dir: RedesignView,
) => {
  const left = [top + 1, top + 11, top + 22, y - 5, y + 2].map((v): Pt => [
      on.spot(-1, v).x,
      v,
    ]),
    right = left.map(([x, v]): Pt => [2 * middle - x, v]);
  const shape =
    smooth([...left].reverse(), false) +
    `Q${n(middle - half * 0.34)} ${n(top - 6)} ${n(middle)} ${n(top - 5)}Q${n(middle + half * 0.34)} ${n(top - 6)} ${n(right[0][0])} ${n(right[0][1])}` +
    smooth(right, false).replace(/^M\S+ \S+?(?=C)/, "") +
    smooth([...on.along(y + 2)].reverse(), false).replace("M", "L") +
    "Z";
  const pinch = dir === "left" ? -0.42 : 0;
  const dent = on.spot(pinch, top + 8);
  const band = (width: number, color: string, v = y - 8) =>
    line(on.level(v), color, width);
  return k.form(
    shape,
    clothFill(k, "crown", felt, [
      n(middle - half),
      n(top),
      n(middle + half * 0.9),
      n(top + 16),
    ]),
    // The pinch, its shaded hollow between two lit ridges.
    (dir === "up"
      ? ""
      : flat(
          `M${n(dent.x - 5)} ${n(top - 6)}Q${n(dent.x - 3)} ${n(top + 8)} ${n(dent.x)} ${n(top + 15)}Q${n(dent.x + 3)} ${n(top + 8)} ${n(dent.x + 5)} ${n(top - 6)}Z`,
          felt.deep,
          0.8,
        ) +
        line(
          `M${n(dent.x - 6)} ${n(top - 3)}Q${n(dent.x - 4)} ${n(top + 8)} ${n(dent.x - 1)} ${n(top + 15)}`,
          felt.light,
          1.2,
          0.6,
        )) +
      [-0.66, 0.02, 0.66]
        .map((u) =>
          sewn(
            scroll(thread),
            on.spot(u + (dir === "left" ? -0.06 : 0), y - 18),
            1.06,
          ),
        )
        .join("") +
      band(9, felt.deep) +
      band(6.6, thread.deep) +
      band(5, thread.base) +
      band(1.1, thread.light, y - 9.6) +
      [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8]
        .map((u) => {
          const { x, y: at, narrow } = on.spot(u, y - 8);
          return (
            dot(x, at, 2.5 * narrow + 0.4, 2.7, silver.deep) +
            dot(x, at - 0.2, 1.8 * narrow + 0.2, 2, silver.base) +
            dot(x - 0.5, at - 0.8, 0.7, 0.7, "#ffffff")
          );
        })
        .join(""),
  );
};
export const charroHat = (k: Kit, hat: CharroHat, dir: RedesignView) => {
  const fit = fitted(hat, dir);
  return `<g data-hat="worn">${inside(k, hat, fit)}${crownOf(k, hat, fit, dir)}${near(k, hat, fit, hat.y)}</g>`;
};
/** Its shade on the brow, for the head's own layer. */
export const charroShade = (
  k: Kit,
  hat: CharroHat,
  dir: RedesignView,
  ink: string,
) => {
  const { brim } = fitted(hat, dir);
  return line(brim.level(hat.y + 0.6, -0.94, 0.94), ink, 5, 0.28);
};
