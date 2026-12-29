import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  garment,
  sideOf,
  type Cut,
  type Side,
} from "../../alma-mexicana/garment";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fold, headShade, hem } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { closures } from "./closures";
import { sheen } from "./rubber";

/**
 * How a raincoat is cut: where its hem hangs, and how far that stands from the
 * middle of the body. Rubber is stiff, so the hem never lies on the legs.
 */
export interface CoatCut {
  hem: number;
  /** Half its width at the hem. */
  flare: number;
  /** How much lower it hangs in the middle: a poncho's point. */
  sag?: number;
}
const n = (v: number) => +v.toFixed(1);
/** On from the first of these points in quadratic bends, as every cut is drawn. */
const bends = (points: readonly Pt[]) =>
  points
    .slice(1, -1)
    .map(([x, y], i) => {
      const [nx, ny] = points[i + 2],
        last = i === points.length - 3;
      return last
        ? `Q${x} ${y} ${nx} ${ny}`
        : `Q${x} ${y} ${n((x + nx) / 2)} ${n((y + ny) / 2)}`;
    })
    .join("");
/** The middle of the body, and how much narrower it is seen, in each view. */
const MIDDLE: Record<Side, readonly [x: number, share: number]> = {
  front: [100, 1],
  side: [101.6, 0.95],
};
const SAG = 5.6;
/** Neck, shoulder, chest and waist: half widths, all the way round the same. */
const TORSO: readonly Pt[] = [
  [16, 106],
  [22.6, 112.4],
  [26.2, 121],
  [29.4, 132],
  [31.4, 143],
];
/** A cut from its half widths, neck to hem. */
const cutOf = (halves: readonly Pt[], sag = SAG): Cut => {
  const [flare, end] = halves[halves.length - 1];
  const cut = (side: Side) => {
    const [middle, share] = MIDDLE[side];
    const edge = (way: 1 | -1): Pt[] =>
      halves.map(([half, y]) => [n(middle + way * half * share), y]);
    const [left, right] = [edge(-1), edge(1)],
      half = flare * share;
    return {
      shape: `M${left[0].join(" ")}${bends(left)}Q${n(middle - half * 0.5)} ${n(end + sag)} ${middle} ${n(end + sag)}Q${n(middle + half * 0.5)} ${n(end + sag)} ${n(middle + half)} ${end}${bends([...right].reverse())}Z`,
      on: drape(
        halves
          .slice(1)
          .map(
            ([across, y]) =>
              [
                y,
                n(middle - across * share),
                n(middle + across * share),
                SAG + ((sag - SAG) * (y - 112)) / (end - 112),
              ] as const,
          ),
      ),
    };
  };
  const [front, side] = [cut("front"), cut("side")];
  return {
    shape: { front: front.shape, side: side.shape },
    on: { front: front.on, side: side.on },
    hem: end,
  };
};
export const coatCut = ({ hem: end, flare, sag }: CoatCut): Cut =>
  cutOf([...TORSO.filter(([, y]) => y < end - 6), [flare, end]], sag);
/** A cape over the shoulders and the arms, `hem` down. */
export const capeCut = ({ hem: end, flare, sag }: CoatCut): Cut =>
  cutOf(
    [
      [16, 106],
      [27, 111],
      [35, 119],
      [n(35 + (flare - 35) * 0.6), n(119 + (end - 119) * 0.5)],
      [flare, end],
    ],
    sag,
  );

export interface Raincoat {
  cut: Cut;
  cloth: Fabric;
  ink: string;
  /** Its thick turned hem, in the same cloth or another. */
  edge?: Fabric;
  /** What closes it, drawn round (0, 0), and at which heights; it hangs open without. */
  closed?: { drawn: string; at: readonly number[]; size?: number };
  /** The flap that covers the opening, from the closure's line outward. */
  flap?: number;
  /** What its back has in place of the plain vent. */
  back?: (k: Kit, on: Drape) => string;
  /** Sewn on it, over its folds and under its closures: a pocket, dots. */
  sewnOn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
/** Two soft folds: the cloth is too stiff for more. */
const FOLDS = [
  [0.42, 140, 6],
  [0.74, 128, 7],
] as const;

/** The storm flap: its lit edge, and the shade it throws beside it. */
const stormFlap = (
  on: Drape,
  { light, deep }: Fabric,
  u: number,
  to: number,
) => {
  const d = smooth(on.down(u, 108, to), false);
  return (
    line(d, deep, 3.4, 0.34) +
    line(d, deep, 1.3, 0.9) +
    `<g transform="translate(-1.3 0)">${line(d, light, 1, 0.75)}</g>`
  );
};
/** The vent behind: the coat opens a little toward the hem. */
const vent = (on: Drape, { deep, light }: Fabric, to: number) =>
  line(smooth(on.down(0, 112, to), false), deep, 1.1, 0.6) +
  flat(
    `M${on.spot(0, to - 13).x} ${on.spot(0, to - 13).y}L${on.spot(0.09, to + 4).x} ${on.spot(0, to + 4).y}H${on.spot(-0.02, to).x}Z`,
    deep,
    0.8,
  ) +
  line(smooth(on.down(-0.03, to - 12, to), false), light, 1, 0.7);

export const raincoat = (
  k: Kit,
  dir: RedesignView,
  { cut, cloth, ink, edge = cloth, closed, flap = 0.2, back, sewnOn }: Raincoat,
) => {
  const c = frontOf(dir),
    end = cut.hem;
  return garment(k, dir, {
    cut,
    cloth,
    ink,
    folds: FOLDS,
    sewnOn: (kit, on) =>
      sheen(
        kit,
        "coat",
        on,
        cloth,
        [120, end - 3],
        dir === "left" ? -0.12 : -0.52,
      ) +
      (sewnOn?.(kit, on, dir) ?? "") +
      (dir === "up"
        ? (back?.(kit, on) ?? vent(on, cloth, end))
        : !closed
          ? ""
          : stormFlap(on, cloth, c + flap, end + 2)) +
      hem(on.level(end - 0.4), cloth, edge.base, edge.light, 2.5) +
      (dir === "up" || !closed
        ? ""
        : closures(on, c, closed.at, closed.drawn, closed.size)),
  });
};
/** The cape of a cape coat, all one piece round the shoulders and the arms. */
export const cape = (
  k: Kit,
  dir: RedesignView,
  { cut, cloth, edge = cloth }: Pick<Raincoat, "cut" | "cloth" | "edge">,
) => {
  const side = sideOf(dir),
    on = cut.on[side],
    end = cut.hem;
  const down = (u: number, from: number) => on.down(u, from, end + 6);
  return k.form(
    cut.shape[side],
    clothFill(k, "cape", cloth, [62, 112, 140, 140]),
    fold(k, "cape0", down(0.46, 118), 6, cloth, { depth: 0.6 }) +
      fold(k, "cape1", down(-0.74, 120), 5, cloth, { depth: 0.6 }) +
      sheen(k, "cape", on, cloth, [112, end - 3], -0.42) +
      headShade(k, cloth, [110, 126]) +
      hem(on.level(end - 0.4), cloth, edge.base, edge.light, 2.2),
  );
};
