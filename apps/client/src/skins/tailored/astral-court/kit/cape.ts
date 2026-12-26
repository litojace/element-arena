import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sideOf, type Side } from "../../alma-mexicana/garment";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, Piece, TailoredLayers } from "../../types";
import { EDGE, INK, VELVET } from "./cloth";
import { constellation, type Constellation } from "./constellation";
import { bound } from "./trim";

/** A cape of the velvet, hung from the neck over both arms. */
export interface Cape {
  /** How low its hem hangs at the sides, and half its width there. */
  hem: number;
  wide: Readonly<Record<Side, number>>;
  /** Half its opening at the neck and at the hem, as `u` round it; closed without. */
  gap?: readonly [neck: number, hem: number];
  /** How far a place on the hem hangs below the rest: scallops, a point. */
  falls?: (u: number, dir: RedesignView) => number;
  folds?: readonly number[];
  /** Worn under the arms, its far front is behind them in profile: left out. */
  underArms?: boolean;
  sign: {
    of: Constellation;
    at: readonly [u: number, v: number];
    size?: number;
    /** Sewn on its back, not on its front. */
    onBack?: boolean;
  };
}
const NECK = 106,
  SIDE_MIDDLE = 100;
const drapeOf = ({ hem, wide }: Cape): Record<Side, Drape> => {
  const { front, side } = wide,
    mid = NECK + (hem - NECK) * 0.55;
  return {
    front: drape([
      [NECK, 80, 120, 4],
      [NECK + 11, 100 - front * 0.74, 100 + front * 0.74, 6],
      [mid, 100 - front * 0.93, 100 + front * 0.93, 7],
      [hem, 100 - front, 100 + front, 7.6],
      [hem + 12, 100 - front, 100 + front, 7.6],
    ]),
    side: drape([
      [NECK, 82, 117, 4],
      [NECK + 11, SIDE_MIDDLE - side * 0.74, SIDE_MIDDLE + side * 0.76, 6],
      [mid, SIDE_MIDDLE - side * 0.92, SIDE_MIDDLE + side * 0.95, 7],
      [hem, SIDE_MIDDLE - side, SIDE_MIDDLE + side, 7.6],
      [hem + 12, SIDE_MIDDLE - side, SIDE_MIDDLE + side, 7.6],
    ]),
  };
};
const HEIGHTS = [0, 0.16, 0.34, 0.55, 0.78, 1];
export const cape = (k: Kit, dir: RedesignView, made: Cape) => {
  const {
      hem,
      gap,
      falls = () => 0,
      folds = [-0.74, -0.42, 0.42, 0.74],
      sign,
    } = made,
    on = drapeOf(made)[sideOf(dir)],
    c = frontOf(dir);
  const spot = (u: number, v: number): Pt => {
    const { x, y } = on.spot(u, v);
    return [x, y];
  };
  const open = (v: number) =>
    gap ? gap[0] + ((gap[1] - gap[0]) * (v - NECK)) / (hem - NECK) : 0;
  const part = (
    name: string,
    from: (v: number) => number,
    to: (v: number) => number,
    edges: readonly ("from" | "to")[],
  ) => {
    const run = (u: (v: number) => number) =>
      HEIGHTS.map((t) => {
        const last = t === 1 ? falls(u(hem), dir) : 0,
          v = NECK + (hem - NECK) * t;
        return spot(u(v), v + last);
      });
    const [a, b] = [from(hem), to(hem)],
      count = Math.max(9, Math.round(33 * (b - a) * 0.5));
    const foot = Array.from({ length: count }, (_, i) => {
      const u = a + ((b - a) * i) / (count - 1);
      return spot(u, hem + falls(u, dir));
    });
    const left = run(from),
      right = run(to);
    // Behind, its neck is cut in a curve that rises to the nape, and bound.
    const neck = dir === "up" ? "M80 107Q100 98.6 120 107" : "";
    const shape = neck
      ? `${neck}${smooth(right, false).replace("M", "L")}${smooth([...foot].reverse(), false).replace("M", "L")}${smooth([...left].reverse(), false).replace("M", "L")}Z`
      : `${smooth(left, false)}${smooth(foot, false).replace("M", "L")}${smooth([...right].reverse(), false).replace("M", "L")}Z`;
    const edge = [
      ...edges.map((e) => smooth(e === "from" ? left : right, false)),
      smooth(foot, false),
      neck,
    ].join("");
    return k.form(
      shape,
      clothFill(k, name, VELVET, [
        100 - made.wide[sideOf(dir)],
        118,
        100 + made.wide[sideOf(dir)],
        140,
      ]),
      folds
        .filter((u) => u > a + 0.06 && u < b - 0.06)
        .map((u, i) =>
          fold(
            k,
            `${name}f${i}`,
            on.down(u, 114 + (i % 2) * 7, hem + 10),
            6.4,
            VELVET,
            { depth: 0.75, crease: 1.1 },
          ),
        )
        .join("") +
        fading(
          k,
          `${name}far`,
          on.down(0.99, 112, hem + 8),
          11,
          VELVET.deep,
          0.5,
          true,
        ) +
        headShade(k, VELVET, [110, 128]) +
        bound(edge) +
        ((dir === "up") !== !!sign.onBack || name === "far"
          ? ""
          : constellation(
              on,
              sign.of,
              [c + sign.at[0] * (dir === "left" ? 0.8 : 1), sign.at[1]],
              sign.size,
            )),
    );
  };
  if (dir === "up" || !gap)
    return part(
      "whole",
      () => -1,
      () => 1,
      [],
    );
  const near = part(
    "near",
    (v) => c + open(v),
    () => 1,
    ["from"],
  );
  if (dir === "left" && made.underArms) return near;
  return (
    part(
      "far",
      () => -1,
      (v) => Math.max(-0.97, c - open(v)),
      ["to"],
    ) + near
  );
};
/** The bar and stud that close it at the throat. */
export const clasp = (x: number, y: number, half: number) =>
  line(`M${x - half} ${y}Q${x} ${y + 4} ${x + half} ${y}`, INK, 4.6) +
  line(`M${x - half} ${y}Q${x} ${y + 4} ${x + half} ${y}`, EDGE.base, 2.6) +
  line(
    `M${x - half + 1} ${y - 0.4}Q${x} ${y + 3} ${x + half - 1} ${y - 0.4}`,
    EDGE.light,
    0.9,
  );
/**
 * The layers it goes on (the costume says `onShoulders`): over the arms from
 * the front and the side; from behind it lies on the body, or on what grows
 * from the back.
 */
export const overArms = (
  dir: RedesignView,
  worn: Piece,
  back: "body" | "scarf" | "wings" = "body",
): TailoredLayers =>
  dir === "up" ? { [back]: { over: worn } } : { shoulder: { over: worn } };
