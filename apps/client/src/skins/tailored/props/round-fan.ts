import { group, line, path, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * An uchiwa: a flat round fan. One stick of bamboo is split into fine ribs that
 * spread through the paper; its handle is the unsplit rest.
 */
const BAMBOO = { lit: "#fff3c4", base: "#dcb565", ink: "#6b4a1c" };
export interface RoundFan {
  /** The middle of the paper, and the lower end of the handle. */
  at: Pt;
  foot: Pt;
  /** Half its width. */
  r: number;
  ink: string;
  /** The paper: its lit and its shaded color, and its bound edge. */
  paper: { lit: string; base: string; edge: string };
  /** Printed on it, round (0, 0), under the ribs. */
  printed: string;
}
const RIBS = [-58, -40, -24, -8, 8, 24, 40, 58];
export function roundFan(
  k: Kit,
  { at: [x, y], foot: [fx, fy], r, ink, paper, printed }: RoundFan,
) {
  const lean = (Math.atan2(x - fx, fy - y) * 180) / Math.PI,
    long = Math.hypot(fx - x, fy - y),
    neck = r * 0.8,
    n = (v: number) => +v.toFixed(1);
  const leaf = `M${n(-r * 0.42)} ${n(neck)}Q${n(-r * 1.06)} ${n(r * 0.62)} ${n(-r)} ${n(-r * 0.12)}Q${n(-r * 0.86)} ${n(-r * 0.92)} 0 ${n(-r * 0.94)}Q${n(r * 0.86)} ${n(-r * 0.92)} ${n(r)} ${n(-r * 0.12)}Q${n(r * 1.06)} ${n(r * 0.62)} ${n(r * 0.42)} ${n(neck)}Z`;
  const ribs = RIBS.map((a) => {
    const t = (a * Math.PI) / 180;
    return `M0 ${n(neck + 1)}L${n(Math.sin(t) * r * 2.2)} ${n(neck - Math.cos(t) * r * 2.2)}`;
  }).join("");
  return group(
    line(`M0 ${n(neck)}V${n(long)}`, ink, 6.6) +
      line(`M0 ${n(neck)}V${n(long)}`, BAMBOO.base, 4) +
      line(`M-1 ${n(neck + 3)}V${n(long - 1)}`, BAMBOO.lit, 1.1, 0.9) +
      k.form(
        leaf,
        k.linear(
          "paper",
          [n(-r * 0.7), n(-r * 0.8), n(r * 0.7), n(r * 0.8)],
          [
            [0, paper.lit],
            [1, paper.base],
          ],
        ),
        printed +
          line(ribs, "#ffffff", 0.9, 0.34) +
          `<path d="${leaf}" fill="none" stroke="${paper.edge}" stroke-width="4.6"/>`,
      ) +
      // The ribs are held spread by a thread at the neck.
      path(
        `M${n(-r * 0.46)} ${n(neck - 1.6)}Q0 ${n(neck + 1.4)} ${n(r * 0.46)} ${n(neck - 1.6)}V${n(neck + 1.8)}Q0 ${n(neck + 4.6)} ${n(-r * 0.46)} ${n(neck + 1.8)}Z`,
        BAMBOO.base,
        ` stroke="${ink}" stroke-width="1.4"`,
      ),
    `translate(${x} ${y}) rotate(${lean.toFixed(1)})`,
  );
}
