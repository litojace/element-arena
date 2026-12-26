import {
  dot,
  group,
  line,
  oval,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * A toy drum on a stick (den-den daiko): a shallow hoop with a skin on both
 * faces and a bead on a cord at each side, which beats it when it is twirled.
 */
const LACQUER = { lit: "#ff8d6a", base: "#d23a2c", deep: "#7c1420" },
  SKIN = { lit: "#fffdf4", base: "#f6e7c4", deep: "#c79a62" },
  WOOD = { lit: "#fff0cc", base: "#d79a55" },
  BEAD = { lit: "#fff6c0", base: "#f3b52e", ink: "#7a4310" };
export interface PelletDrum {
  /** The middle of its face, and the lower end of its stick. */
  at: Pt;
  foot: Pt;
  r: number;
  ink: string;
  /** Painted on the skin, round (0, 0). */
  painted: string;
}
export function pelletDrum(
  k: Kit,
  { at: [x, y], foot: [fx, fy], r, ink, painted }: PelletDrum,
) {
  const lean = (Math.atan2(x - fx, fy - y) * 180) / Math.PI,
    long = Math.hypot(fx - x, fy - y);
  const cord = (way: 1 | -1) => {
    const [bx, by] = [way * (r + 5), 5.6],
      run = `M${way * (r - 0.6)} -1Q${way * (r + 5.4)} -2.6 ${bx} ${by}`;
    return (
      line(run, ink, 3.2) +
      line(run, LACQUER.lit, 1.4) +
      dot(bx, by + 1.6, 3.9, 3.9, ink) +
      dot(bx, by + 1.6, 2.7, 2.7, BEAD.base) +
      dot(bx - 0.8, by + 0.7, 1, 0.9, BEAD.lit)
    );
  };
  return group(
    line(`M0 0V${long}`, ink, 6.4) +
      line(`M0 0V${long}`, WOOD.base, 3.8) +
      line(`M-.9 ${r}V${long - 0.6}`, WOOD.lit, 1, 0.9) +
      cord(1) +
      cord(-1) +
      k.form(
        `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`,
        k.linear(
          "hoop",
          [-r, -r, r, r],
          [
            [0, LACQUER.lit],
            [0.45, LACQUER.base],
            [1, LACQUER.deep],
          ],
        ),
        oval(
          0,
          0,
          r - 3.4,
          r - 3.4,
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
        ) + painted,
      ),
    `translate(${x} ${y}) rotate(${lean.toFixed(1)})`,
  );
}
