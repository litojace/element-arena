import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { peony } from "./peony";

/**
 * A fan of the fan dance, open: pink silk on dark ribs, a peony painted over
 * its folds, and a border of soft down.
 */
export interface PeonyFan {
  /** The rivet, in the paw. */
  at: Pt;
  /** The way it opens, in degrees from upright; and how far, end to end. */
  lean: number;
  open: number;
  r: number;
  ink: string;
}
const SILK = { lit: "#ffe3ec", base: "#ff9ec0", deep: "#d9487f" },
  DOWN = { lit: "#ffffff", base: "#ffd3e2" },
  LEAF = "#3d9a68",
  RIB = "#7a3324";
const n = (v: number) => v.toFixed(1);
export function peonyFan(k: Kit, { at, lean, open, r, ink }: PeonyFan) {
  const half = (open * Math.PI) / 360,
    on = (t: number, far: number): Pt => [
      Math.sin(t * half) * far,
      -Math.cos(t * half) * far,
    ],
    p = (t: number, far: number) => on(t, far).map(n).join(" ");
  const inner = r * 0.3,
    silk = `M${p(-1, inner)}L${p(-1, r)}A${n(r)} ${n(r)} 0 ${open > 180 ? 1 : 0} 1 ${p(1, r)}L${p(1, inner)}A${n(inner)} ${n(inner)} 0 ${open > 180 ? 1 : 0} 0 ${p(-1, inner)}Z`;
  const count = 13;
  /** The down: a row of puffs past the silk's edge. */
  const puffs = Array.from({ length: count }, (_, i) => {
    const t = -1 + (i * 2) / (count - 1),
      [x, y] = on(t, r + (i % 2 ? 1.6 : 0.4));
    return [x, y, i % 2 ? 4.6 : 4] as const;
  });
  const folds = Array.from({ length: 11 }, (_, i) => -1 + (i + 1) / 6);
  const [ex, ey] = on(0, r * 0.66);
  return group(
    puffs
      .map(([x, y, w]) => dot(+n(x), +n(y), w + 1.3, w + 1.3, ink))
      .join("") +
      puffs.map(([x, y, w]) => dot(+n(x), +n(y), w, w, DOWN.base)).join("") +
      puffs
        .map(([x, y, w]) =>
          dot(+n(x - 0.8), +n(y - 1), w * 0.6, w * 0.6, DOWN.lit),
        )
        .join("") +
      // The ribs, bare from the rivet to the silk.
      line(
        Array.from(
          { length: 7 },
          (_, i) => `M0 0L${p(-1 + i / 3, inner + 2)}`,
        ).join(""),
        ink,
        3.4,
      ) +
      line(
        Array.from(
          { length: 7 },
          (_, i) => `M0 0L${p(-1 + i / 3, inner + 2)}`,
        ).join(""),
        RIB,
        1.7,
      ) +
      k.form(
        silk,
        k.radial(
          "fansilk",
          [0, 0, r],
          [
            [0.25, SILK.deep],
            [0.55, SILK.base],
            [1, SILK.lit],
          ],
        ),
        flat(
          folds
            .filter((_, i) => i % 2)
            .map(
              (t) =>
                `M${p(t, inner)}L${p(t, r)}L${p(t + 1 / 6, r)}L${p(t + 1 / 6, inner)}Z`,
            )
            .join(""),
          SILK.deep,
          0.16,
        ) +
          group(
            path(
              "M-3 4Q-15 1 -17.6 9Q-9 13 -2 7ZM3 4Q15 1 17.6 9Q9 13 2 7Z",
              LEAF,
              ' stroke="#1f5c3c" stroke-width="1"',
            ) + peony(k, r * 0.33),
            `translate(${n(ex)} ${n(ey)})`,
          ) +
          line(
            folds.map((t) => `M${p(t, inner)}L${p(t, r)}`).join(""),
            SILK.deep,
            0.8,
            0.42,
          ),
      ) +
      dot(0, 0, 2.4, 2.4, ink) +
      dot(0, 0, 1.4, 1.4, "#ffe08a"),
    `translate(${at.join(" ")}) rotate(${lean})`,
  );
}
