import { dot, flat, line, oval, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/** A round brass bell (suzu): two halves joined at a raised rim, and a slit. */
export interface Brass {
  lit: string;
  base: string;
  deep: string;
}
export const catBell = (
  k: Kit,
  name: string,
  { at: [x, y], r, look = 0 }: { at: Pt; r: number; look?: number },
  { lit, base, deep }: Brass,
  ink: string,
) => {
  const n = (v: number) => +v.toFixed(1),
    slit = x + look * r * 0.5;
  return (
    // The loop it hangs by.
    line(
      `M${n(x - r * 0.24)} ${n(y - r * 0.9)}q${n(r * 0.24)} ${n(-r * 0.56)} ${n(r * 0.48)} 0`,
      ink,
      r * 0.42,
    ) +
    line(
      `M${n(x - r * 0.24)} ${n(y - r * 0.9)}q${n(r * 0.24)} ${n(-r * 0.56)} ${n(r * 0.48)} 0`,
      base,
      r * 0.18,
    ) +
    oval(
      x,
      y,
      r,
      n(r * 0.96),
      k.radial(
        name,
        [n(x - r * 0.35), n(y - r * 0.45), n(r * 1.5)],
        [
          [0, lit],
          [0.34, base],
          [0.72, base],
          [1, deep],
        ],
      ),
      ' stroke-width="1.9"',
    ) +
    // The raised rim, its shade under it.
    line(
      `M${n(x - r * 0.95)} ${n(y + r * 0.1)}Q${x} ${n(y + r * 0.44)} ${n(x + r * 0.95)} ${n(y + r * 0.1)}`,
      deep,
      r * 0.3,
    ) +
    line(
      `M${n(x - r * 0.95)} ${n(y)}Q${x} ${n(y + r * 0.34)} ${n(x + r * 0.95)} ${n(y)}`,
      lit,
      r * 0.13,
    ) +
    flat(
      `M${n(slit - r * 0.13)} ${n(y + r * 0.5)}h${n(r * 0.26)}v${n(r * 0.42)}h${n(-r * 0.26)}Z`,
      ink,
    ) +
    dot(n(slit), n(y + r * 0.5), n(r * 0.2), n(r * 0.17), ink) +
    dot(
      n(x - r * 0.36),
      n(y - r * 0.44),
      n(r * 0.24),
      n(r * 0.16),
      "#ffffff",
      0.9,
    )
  );
};
