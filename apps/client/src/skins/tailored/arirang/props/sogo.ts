import {
  dot,
  group,
  line,
  oval,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A sogo, the small flat drum on a handle that the band's dancers beat: a hoop
 * of painted wood, the skin nailed on round its edge.
 */
const HOOP = { lit: "#ff9a78", base: "#d94530", deep: "#8a1c22" },
  SKIN = { lit: "#fffdf2", base: "#f5e4bd", deep: "#cfa56a" },
  WOOD = { lit: "#ffe0ae", base: "#c98544" },
  NAIL = "#8a5a2a";
export interface Sogo {
  /** The middle of its face, and the lower end of its handle. */
  at: Pt;
  foot: Pt;
  r: number;
  ink: string;
}
export function sogo(k: Kit, { at: [x, y], foot: [fx, fy], r, ink }: Sogo) {
  const lean = (Math.atan2(x - fx, fy - y) * 180) / Math.PI,
    long = Math.hypot(fx - x, fy - y);
  const nails = Array.from({ length: 12 }, (_, i) => {
    const turn = (i * Math.PI) / 6;
    return dot(
      Math.cos(turn) * (r - 5.2),
      Math.sin(turn) * (r - 5.2),
      0.9,
      0.9,
      NAIL,
    );
  }).join("");
  return group(
    line(`M0 0V${long}`, ink, 7) +
      line(`M0 0V${long}`, WOOD.base, 4.4) +
      line(`M-1 ${r}V${long - 0.6}`, WOOD.lit, 1.1, 0.9) +
      k.form(
        `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`,
        k.linear(
          "hoop",
          [-r, -r, r, r],
          [
            [0, HOOP.lit],
            [0.45, HOOP.base],
            [1, HOOP.deep],
          ],
        ),
        oval(
          0,
          0,
          r - 3,
          r - 3,
          k.radial(
            "face",
            [-r * 0.3, -r * 0.4, r * 1.3],
            [
              [0, SKIN.lit],
              [0.6, SKIN.base],
              [1, SKIN.deep],
            ],
          ),
          ` stroke="${ink}" stroke-width="1.2"`,
        ) + nails,
      ),
    `translate(${x} ${y}) rotate(${lean.toFixed(1)})`,
  );
}
