import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { clothFill, fabric } from "../fabric";
import { fold } from "../folds";
import type { Kit } from "../types";

/**
 * A cờ lệnh: one of a hát bội general's command flags. A slim staff wound with
 * white cloth, a gilded spear point at its end, and a pennant tied along it
 * that hangs of its own weight, bordered in gold cut to tongues of flame.
 */
const GOLD = { base: "#e8b23c", lit: "#fff0b0", deep: "#8a5a16" } as const;
const STAFF = { base: "#fdf6ea", shade: "#b9a894", ink: "#54443c" } as const;

export interface CommandFlag {
  color: string;
  /** Where the staff comes out from the back, and its end. */
  foot: Pt;
  tip: Pt;
  /** The pennant's lowest corner, hanging under the staff's end. */
  hang: Pt;
}
const spot = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
/** The point `t` of the way from one to the other, `out` to one side. */
const between = (a: Pt, b: Pt, t: number, out = 0): Pt => {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [
    a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / long) * out,
    a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / long) * out,
  ];
};
/** An edge cut to flames that lick downward; `out` picks the side. */
const flames = (a: Pt, b: Pt, count: number, out: number) =>
  Array.from({ length: count }, (_, i) => {
    const at = (t: number, by: number) =>
      spot(between(a, b, (i + t) / count, by * out));
    return `Q${at(0.3, 0.7)} ${at(0.86, 1)}Q${at(0.86, 0.35)} ${at(1, 0)}`;
  }).join("");

export function commandFlag(
  k: Kit,
  name: string,
  { color, foot, tip, hang }: CommandFlag,
) {
  const cloth = fabric("silk", color);
  const head = between(foot, tip, 0.94),
    heel = between(foot, tip, 0.34);
  // Away from the staff, whichever way the flag leans.
  const out = tip[0] < foot[0] ? 4.6 : -4.6;
  const shape = `M${spot(head)}${flames(head, hang, 3, out)}${flames(hang, heel, 3, out)}Z`;
  const inset = (at: Pt, by: number): Pt =>
    between(
      at,
      [(head[0] + heel[0] + hang[0]) / 3, (head[1] + heel[1] + hang[1]) / 3],
      by,
    );
  const field = `M${spot(inset(head, 0.14))}L${spot(inset(hang, 0.16))}L${spot(inset(heel, 0.12))}Z`;
  const furrow = (t: number, name2: string) =>
    fold(
      k,
      name + name2,
      [
        between(head, heel, t),
        between(between(head, heel, t), hang, 0.5, out * 0.5),
        between(heel, hang, 1 - t * 0.4),
      ],
      out > 0 ? 5 : -5,
      cloth,
      { depth: 0.8, crease: 1.1 },
    );
  const spear = [
    between(foot, tip, 0.96),
    between(foot, tip, 1.02, 3.1),
    between(foot, tip, 1.14),
    between(foot, tip, 1.02, -3.1),
  ].map(spot);
  const run = smooth([foot, tip], false);
  return (
    line(run, STAFF.ink, 5) +
    line(run, STAFF.base, 3) +
    line(run, STAFF.shade, 3).replace(
      "<path ",
      '<path stroke-dasharray="1 3.4" stroke-linecap="butt" ',
    ) +
    k.form(
      shape,
      GOLD.base,
      flat(field, clothFill(k, name, cloth, [...head, ...hang])) +
        k.cut(furrow(0.26, "a") + furrow(0.62, "b"), field) +
        line(field, GOLD.deep, 1, 0.8) +
        line(`M${spot(head)}L${spot(heel)}`, GOLD.lit, 2.4, 0.9),
    ) +
    path(`M${spear.join("L")}Z`, GOLD.base, ' stroke-width="1.4"')
  );
}
