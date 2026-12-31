import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade, seam, stitches } from "../../folds";
import { RAISED } from "../../pair-of-sleeves";
import { pawOf, sleeved } from "../../sleeve";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { MOSS, MOSS_DARK, THREAD } from "./cloth";
import { UNDER_ROLL } from "./neckerchief";

/**
 * A short trail cape: round the shoulders and over the upper arms, closed at
 * the neck by the pin and open a little toward the hem. From the front and
 * from behind it lies on the body, over both arms. In profile the near arm is
 * drawn over the body, so that arm carries the flap that covers it: cut from
 * the very same cloth, so the two are one at rest, and it lifts with the arm.
 */
type Side = "front" | "side";
/** Points along a lower edge that hangs from `hem`, cut `share` as deep as it is. */
export type Edge = (on: Drape, hem: number, share?: number) => readonly Pt[];
export interface CapeCut {
  /** How far down it hangs at the sides, and how much lower in the middle. */
  hem: number;
  sag?: number;
  /** How far it reaches from the middle at the hem. */
  front: number;
  side: readonly [before: number, behind: number];
  /** Half as wide as it parts at the hem, in front. */
  parted?: number;
  /** Its lower edge, where it isn't plain. */
  edge?: Edge;
  /** A second, shorter cape over its shoulders, cut in one with it: how far down. */
  tier?: number;
}
/** The folds down it, by how far round. */
const FOLDS: Record<RedesignView, readonly number[]> = {
  down: [-0.72, -0.4, 0.44, 0.74],
  left: [-0.76, 0.5, 0.78],
  up: [-0.7, -0.34, 0.34, 0.7],
};
/** Where its two fronts meet. */
const MEETS = { down: 0, left: -0.56 } as const;
const SHADE = [110, 127] as const;

const sideOf = (dir: RedesignView): Side => (dir === "left" ? "side" : "front");
const roundOf = ({ hem, sag = 7, front, side: [before, behind] }: CapeCut) => {
  const at = (t: number) => 119 + (hem - 119) * t;
  const rows = (left: number, right: number, middle: number) =>
    drape(
      (
        [
          [104, 0.4, 3],
          [111, 0.64, 4],
          [119, 0.82, 5],
          [at(0.5), 0.93, 6],
          [hem, 1, sag],
        ] as const
      ).map(([y, wide, low]) => [
        y,
        middle - left * wide,
        middle + right * wide,
        low,
      ]),
    );
  return { front: rows(front, front, 100), side: rows(before, behind, 100) };
};
export interface Cape {
  cut: CapeCut;
  ink: string;
  /** Sewn on it, inside its outline. */
  sewnOn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}

/** The upper tier's edge, and the shade it throws on the cloth below. */
const tierEdge = (on: Drape, v: number, ink: string) =>
  line(on.level(v + 2.4), MOSS.deep, 5, 0.6) +
  line(on.level(v), ink, 2) +
  line(on.level(v - 2.4), MOSS_DARK.base, 3) +
  stitches(on.level(v - 5.4), THREAD, 0.8, 2.2);
/** Its turned hem, and the one row of stitches that holds it. */
const trim = (on: Drape, { cut: { hem, edge, tier }, ink }: Cape) => {
  const at = (v: number, share = 1) =>
    edge ? smooth(edge(on, v, share), false, 0.8) : on.level(v);
  return (
    line(at(hem), MOSS.deep, 11, 0.4) +
    line(at(hem), MOSS_DARK.base, 8.4) +
    stitches(at(hem - 5.8, 0.6), THREAD, 0.9, 2.4) +
    (tier ? tierEdge(on, tier, ink) : "")
  );
};
const outer = (on: Drape, hem: number) => ({
  left: on.down(-1, 104, hem, 6),
  right: on.down(1, 104, hem, 6),
});
const cloth = (k: Kit) => clothFill(k, "cape", MOSS, [62, 116, 138, 142]);

/** Down from where the pin closes it, the two fronts part: a wedge left open. */
const opened = (
  on: Drape,
  dir: "down" | "left",
  { hem, parted = 5 }: CapeCut,
) => {
  const c = MEETS[dir],
    { x } = on.spot(c, 124),
    foot = on.spot(c, hem),
    lip = (way: 1 | -1): Pt => [foot.x + way * parted, foot.y - 0.2];
  return { top: [x, 129] as Pt, left: lip(-1), right: lip(1) };
};
const back = (points: readonly Pt[]) =>
  smooth([...points].reverse(), false).replace("M", "L");
const onward = (points: readonly Pt[], tension = 1) =>
  smooth(points, false, tension).replace("M", "L");
export const cape = (k: Kit, dir: RedesignView, made: Cape) => {
  const { cut, sewnOn } = made;
  const round = roundOf(cut)[sideOf(dir)],
    { hem } = cut,
    foot = cut.edge?.(round, hem) ?? round.along(hem, -1, 1, 13),
    { left, right } = outer(round, foot[0][1]),
    tension = cut.edge ? 0.8 : 1;
  const wedge = dir === "up" ? null : opened(round, dir, cut);
  const lower = wedge
    ? `${onward([...foot.filter(([x]) => x < wedge.left[0] - 1), wedge.left], tension)}L${wedge.top.join(" ")}L${wedge.right.join(" ")}${onward([wedge.right, ...foot.filter(([x]) => x > wedge.right[0] + 1)], tension)}`
    : onward(foot, tension);
  const outline = `${smooth(left, false)}${lower}${back(right)}`;
  const folds = FOLDS[dir]
    .map((u, i) =>
      fold(k, `c${i}`, round.down(u, 119 + (i % 2) * 4, hem + 5), 7.4, MOSS, {
        depth: 0.72,
        crease: 1.6,
      }),
    )
    .join("");
  const edges = wedge
    ? line(
        `M${wedge.left.join(" ")}L${wedge.top.join(" ")}L${wedge.right.join(" ")}`,
        MOSS_DARK.base,
        5.4,
      )
    : seam(round.down(0, 118, hem + 3), MOSS, 1.3);
  return k.form(
    `${outline}Z`,
    cloth(k),
    folds +
      trim(round, made) +
      edges +
      (sewnOn?.(k, round, dir) ?? "") +
      headShade(k, MOSS, SHADE),
    { outline: outline },
  );
};

/** The flap over the near arm at rest: from the neckerchief down to the hem. */
const flap = (k: Kit, made: Cape) => {
  const { cut } = made,
    on = roundOf(cut).side,
    { hem } = cut,
    before = on.down(-0.18, 125, hem),
    behind = on.down(0.5, 121, hem),
    foot = cut.edge
      ? cut.edge(on, hem).filter(([x]) => x > before[4][0] && x < behind[4][0])
      : on.along(hem, -0.18, 0.5);
  const slit = smooth(before, false);
  return k.form(
    `${smooth(before, false)}${smooth(foot, false).replace("M", "L")}${smooth([...behind].reverse(), false).replace("M", "L")}${smooth(UNDER_ROLL.slice(1, 5).reverse(), false).replace("M", "L")}Z`,
    cloth(k),
    trim(on, made) +
      fold(k, "f0", on.down(0.16, 126, hem + 5), 6, MOSS, { depth: 0.55 }) +
      headShade(k, MOSS, SHADE),
    { outline: `${slit}${smooth(foot, false).replace("M", "L")}` },
  );
};
/** What stays of the near arm under the flap: all that hangs out below it. */
const under = (hem: number) => `M40 ${hem}H160V200H40Z`;

/** The near arm's share of the cape. */
export const capeArms = (
  { dir, arms }: TailorView,
  made: Cape,
): TailoredLayers => {
  if (dir !== "left") return {};
  if (arms === "raised")
    return {
      armR: {
        ...sleeved(
          "near",
          { ...RAISED.near, wrist: 0.52 },
          {
            fabric: MOSS,
            ink: made.ink,
            ease: [2.8, 3.8, 4.2],
            cuff: { fabric: MOSS_DARK, share: 0.24, line: MOSS_DARK.light },
          },
          "across",
        ),
        keep: pawOf({ ...RAISED.near, wrist: 0.52 }),
      },
    };
  return {
    armR: { keep: under(made.cut.hem - 2), over: (k) => flap(k, made) },
  };
};
