import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { drape, sewn, type Drape } from "../drape";
import { fading } from "../folds";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * Thánh Gióng's iron hat: a nón, as the tale says, not a helmet. A low cone of
 * iron scales laced in rows, cut open at the top for a head whose hair is
 * fire, its rim and crown bound in bronze cast like a Đông Sơn drum: the star
 * in front, a band of ringed dots between two rows of teeth round the brow.
 */
export const IRON = {
  lit: "#a9b6c9",
  half: "#78849a",
  base: "#4f5869",
  deep: "#2a303d",
} as const;
export const BRONZE = {
  lit: "#ffe3a0",
  base: "#c98f3e",
  deep: "#7a4b1a",
} as const;
const HEAT = "#ffb347";

export interface IronHatFit {
  /** The open crown: its height, its two ends, how far it bows down in front. */
  crown: HatEdge;
  rim: HatEdge;
  /** Where the star sits round the hat (drape.ts), if it is seen. */
  star?: number;
}
interface HatEdge {
  y: number;
  left: number;
  right: number;
  bow: number;
}
/** How deep the bronze band round the rim is. */
const BAND = 9;

const coneOf = ({ crown, rim }: IronHatFit): Drape =>
  drape([
    [crown.y, crown.left, crown.right, crown.bow],
    [rim.y, rim.left, rim.right, rim.bow],
  ]);
const edge = (points: readonly Pt[]) => smooth(points, false);

/** A drum's star: rays between two rings, warm in the middle. */
const star = (k: Kit, r: number) => {
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8 - Math.PI / 2,
      reach = r * (i % 2 ? 0.26 : 0.66);
    return `${i ? "L" : "M"}${(Math.cos(a) * reach).toFixed(2)} ${(Math.sin(a) * reach).toFixed(2)}`;
  }).join("");
  return (
    `<circle r="${r}" fill="${k.radial(
      "disc",
      [-r * 0.3, -r * 0.4, r * 1.5],
      [
        [0, BRONZE.lit],
        [0.45, BRONZE.base],
        [1, BRONZE.deep],
      ],
    )}" stroke-width="1.7"/>` +
    `<circle r="${(r * 0.8).toFixed(2)}" fill="none" stroke="${BRONZE.deep}" stroke-width="1" stroke-dasharray="1.4 1.2"/>` +
    lit(flat(`${rays}Z`, "#fff3c4"), HEAT) +
    dot(0, 0, r * 0.17, r * 0.17, BRONZE.deep)
  );
};

/** One row of scales: rounded feet, each a little over the next row. */
function scaleRow(
  on: Drape,
  top: number,
  tall: number,
  count: number,
  odd: boolean,
) {
  const step = 2 / count;
  return Array.from({ length: count + 1 }, (_, i) => {
    const u = -1 + (i + (odd ? 0.5 : 0)) * step - step / 2,
      at = (du: number, v: number) => {
        const { x, y } = on.spot(Math.max(-1, Math.min(1, u + du * step)), v);
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      };
    return `M${at(0, top)}L${at(0, top + tall * 0.55)}Q${at(0.06, top + tall)} ${at(0.5, top + tall)}Q${at(0.94, top + tall)} ${at(1, top + tall * 0.55)}L${at(1, top)}`;
  }).join("");
}
/** The rows, the lowest first, so each lies over the one below it. */
const scales = (on: Drape, top: number, foot: number, rows: number) => {
  const tall = (foot - top) / rows;
  return Array.from({ length: rows }, (_, i) => rows - 1 - i)
    .map((row) => {
      const d = scaleRow(on, top + row * tall - 1, tall + 2, 8, row % 2 > 0);
      return (
        line(d, IRON.deep, 2.2) +
        `<path d="${d}" transform="translate(-.9 -1.3)" fill="none" stroke="${IRON.lit}" stroke-width=".8" opacity=".55"/>`
      );
    })
    .join("");
};
/** A drum's border: ringed dots between two rows of saw teeth. */
function drumBand(on: Drape, v0: number, v1: number) {
  const mid = (v0 + v1) / 2,
    turns = Array.from({ length: 12 }, (_, i) => -0.92 + (i * 1.84) / 11);
  const teeth = Array.from({ length: 45 }, (_, i) => {
    const { x, y } = on.spot(-1 + i / 22, i % 2 ? v0 + 2.7 : v0 + 1);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join("");
  return (
    line(teeth, BRONZE.deep, 0.9, 0.85) +
    turns
      .map((u) => {
        const { x, y, narrow } = on.spot(u, mid + 0.9),
          across = Math.max(0.3, narrow);
        return (
          dot(x, y, 2.1 * across, 2.1, BRONZE.deep) +
          dot(x, y, 1.2 * across, 1.2, BRONZE.lit)
        );
      })
      .join("")
  );
}

/** The far side of the open crown, behind the flame: lit by it from within. */
export function ironHatInside(k: Kit, { crown }: IronHatFit) {
  const { y, left, right, bow } = crown,
    middle = (left + right) / 2;
  return path(
    `M${left} ${y}Q${middle} ${y - bow * 2.2} ${right} ${y}Q${middle} ${y + bow * 2.2} ${left} ${y}Z`,
    k.linear(
      "inside",
      [0, y - bow, 0, y + bow],
      [
        [0, IRON.deep],
        [1, HEAT],
      ],
    ),
  );
}

export function ironHat(k: Kit, fit: IronHatFit) {
  const on = coneOf(fit),
    { crown, rim } = fit,
    turn = rim.y - BAND;
  const shape = `${edge(on.along(crown.y))}L${rim.right} ${rim.y}${edge([...on.along(rim.y)].reverse()).replace("M", "L")}Z`;
  const round = (v: number, width: number) =>
    line(on.level(v), BRONZE.deep, width + 1.6) +
    line(on.level(v - 0.2), BRONZE.base, width) +
    line(on.level(v - width * 0.24), BRONZE.lit, width * 0.32, 0.95);
  return (
    k.form(
      shape,
      k.linear(
        "iron",
        [rim.left, crown.y, rim.right, crown.y + 10],
        [
          [0, IRON.base],
          [0.24, IRON.lit],
          [0.42, IRON.half],
          [0.68, IRON.base],
          [0.92, IRON.deep],
          [1, IRON.half],
        ],
      ),
      scales(on, crown.y + 2, turn, 2) +
        fading(k, "glowline", on.along(crown.y), -10, HEAT, 0.7, true) +
        fading(k, "foot", on.along(turn), 6, IRON.deep, 0.75, true) +
        flat(
          on.band(turn, rim.y + 1),
          k.linear(
            "bronze",
            [rim.left, 0, rim.right, 0],
            [
              [0, BRONZE.deep],
              [0.2, BRONZE.base],
              [0.32, BRONZE.lit],
              [0.5, BRONZE.base],
              [0.86, BRONZE.deep],
              [1, BRONZE.base],
            ],
          ),
        ) +
        drumBand(on, turn, rim.y - 1) +
        line(on.level(turn), BRONZE.deep, 1.8) +
        line(on.level(turn + 0.9), BRONZE.lit, 0.9, 0.9) +
        line(on.level(rim.y - 0.9), BRONZE.deep, 2.4, 0.9) +
        round(crown.y + 1.2, 3.4),
    ) +
    (fit.star === undefined
      ? ""
      : sewn(star(k, 8.6), on.spot(fit.star, (crown.y + turn) / 2 + 2)))
  );
}
