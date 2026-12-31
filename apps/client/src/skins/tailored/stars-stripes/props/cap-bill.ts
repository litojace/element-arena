import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";
import type { CapPlaces } from "./close-cap";

/**
 * A ball cap's stiff bill, sewn to the cap's edge: over the brow, or over the
 * nape when the cap is worn backwards. Nothing of it shows from the other side.
 */
export const capBill = (
  k: Kit,
  dir: RedesignView,
  { edge }: Pick<CapPlaces, "edge">,
  {
    cloth,
    long,
    backwards = false,
  }: { cloth: Fabric; long: number; backwards?: boolean },
) => {
  if (dir === (backwards ? "down" : "up")) return "";
  // A deerstalker has both.
  const name = backwards ? "bill-back" : "bill";
  const [ax, ay] = edge[0],
    [bx, by] = edge[edge.length - 1],
    m = (ax + bx) / 2;
  if (dir === "left") {
    // Out from the end it is sewn to, dipping a little.
    const [x, y, out] = backwards ? [bx, by, 1] : [ax, ay, -1];
    const at = (dx: number, dy: number) =>
      `${(x + out * dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
    const shape = `M${at(-20, 1.6)}Q${at(-6, -3)} ${at(1, -3)}Q${at(long * 0.7, -2)} ${at(long, 4)}Q${at(long + 1, 7)} ${at(long - 3, 7)}Q${at(4, 6)} ${at(-20, 1.6)}Z`;
    return k.form(
      shape,
      clothFill(k, name, cloth, [x - long, y - 4, x + long, y + 7]),
      line(
        `M${at(-14, -0.4)}Q${at(long * 0.6, -0.4)} ${at(long - 2, 4.6)}`,
        cloth.light,
        1.2,
        0.8,
      ),
    );
  }
  const y = edge[(edge.length - 1) / 2][1],
    wide = (bx - ax) * 0.35;
  const x = (share: number) => (m + wide * share).toFixed(1);
  const v = (dy: number) => (y + dy).toFixed(1);
  return k.form(
    `M${x(-1)} ${v(-2.6)}Q${m} ${v(2)} ${x(1)} ${v(-2.6)}Q${x(1.02)} ${v(long * 0.3)} ${x(0.72)} ${v(long * 0.42)}Q${m} ${v(long * 0.62)} ${x(-0.72)} ${v(long * 0.42)}Q${x(-1.02)} ${v(long * 0.3)} ${x(-1)} ${v(-2.6)}Z`,
    clothFill(k, name, cloth, [m - wide, y - 4, m + wide, y + 8]),
    line(
      `M${x(-0.86)} ${v(long * 0.2)}Q${m} ${v(long * 0.42)} ${x(0.86)} ${v(long * 0.2)}`,
      cloth.light,
      1.1,
      0.8,
    ),
  );
};
