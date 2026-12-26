import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * A vest worn open over a shirt, on the shirt's own drape: whole behind, two
 * fronts parting toward the hem.
 */
export interface OpenVest {
  cloth: Fabric;
  hem: number;
  /** Half the opening at the neck and at the hem, as `u` round the body. */
  gap: readonly [neck: number, hem: number];
  /** Along each front edge and the hem. */
  edge?: string;
  /** Sewn on each part, inside its outline: from `u0` to `u1` round. */
  sewnOn?: (k: Kit, u0: number, u1: number) => string;
}
const NECK = 106;
/** The middle of the front, round the body. */
export const frontOf = (dir: RedesignView) => (dir === "left" ? -0.5 : 0);
export const openVest = (
  k: Kit,
  dir: RedesignView,
  on: Drape,
  { cloth, hem, gap, edge, sewnOn }: OpenVest,
) => {
  const heights = [0, 0.25, 0.5, 0.75, 1].map((t) => NECK + (hem - NECK) * t);
  const gapAt = (v: number) =>
    gap[0] + ((gap[1] - gap[0]) * (v - NECK)) / (hem - NECK);
  const run = (u: (v: number) => number): Pt[] =>
    heights.map((v) => {
      const { x, y } = on.spot(u(v), v);
      return [x, y];
    });
  const part = (
    name: string,
    from: (v: number) => number,
    to: (v: number) => number,
  ) => {
    const left = run(from),
      right = run(to),
      foot = on.along(hem, from(hem), to(hem));
    const shape = `${smooth(left, false)}${smooth(foot, false).replace("M", "L")}${smooth([...right].reverse(), false).replace("M", "L")}Z`;
    const edges = [
      ...(from(hem) > -1 ? [left] : []),
      ...(to(hem) < 1 ? [right] : []),
      foot,
    ];
    return k.form(
      shape,
      clothFill(k, name, cloth, [70, 116, 132, hem]),
      (sewnOn?.(k, from(hem), to(hem)) ?? "") +
        (edge
          ? line(edges.map((e) => smooth(e, false)).join(""), edge, 4)
          : "") +
        line(on.level(NECK + 5), cloth.deep, 13, 0.4),
    );
  };
  if (dir === "up")
    return part(
      "vest",
      () => -1,
      () => 1,
    );
  const c = frontOf(dir);
  return (
    part(
      "vestl",
      () => -1,
      (v) => Math.max(-0.99, c - gapAt(v)),
    ) +
    part(
      "vestr",
      (v) => c + gapAt(v),
      () => 1,
    )
  );
};
