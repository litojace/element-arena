import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A tewak, the float a diver of Jeju rests on, tied round with rope, and the
 * net bag (mangsari) under it with the day's catch: abalone, a conch, a
 * strand of seaweed.
 */
const SKIN = { lit: "#ffd59a", base: "#ff8f35", deep: "#b84b12" },
  ROPE = { lit: "#fff6dc", base: "#e8d5a6" },
  SHELL = { lit: "#ffeef4", base: "#e9a9c0", deep: "#9a5a7e" },
  PEARL = "#bff4ec",
  WEED = "#3f8a4a";
export interface Tewak {
  /** The middle of the float, and its size. */
  at: Pt;
  r: number;
  ink: string;
  /** A fight's bolder drawing: the net's mesh wider. */
  small: boolean;
}
const conch = (x: number, y: number, ink: string) =>
  group(
    path(
      "M-6 2Q-6 -4 0 -5Q6 -5 7 0Q7 5 1 5.4Q-4 6 -8.6 4.6Q-6.4 3.6 -6 2Z",
      SHELL.base,
      ` stroke="${ink}" stroke-width="1.5"`,
    ) +
      line("M-1 -4.6Q-3 0 -1.6 5M3 -4.6Q1.4 0 2.6 5", SHELL.deep, 1) +
      line("M-4 -2Q-1 -4 3 -3.6", SHELL.lit, 1.1),
    `translate(${x} ${y})`,
  );
const abalone = (x: number, y: number, ink: string) =>
  dot(x, y, 6.2, 4.6, ink) +
  dot(x, y, 4.8, 3.3, "#8e6a5a") +
  dot(x + 0.4, y + 0.3, 3.5, 2.2, PEARL) +
  dot(x - 0.8, y - 0.4, 1.1, 0.7, "#ffffff");

export function tewak(k: Kit, { at: [x, y], r, ink, small }: Tewak) {
  const foot = r * 2.05,
    half = r * 0.86;
  const bag = `M${-half} ${r * 0.5}Q${-half - 3} ${foot * 0.8} ${-half * 0.5} ${foot}Q0 ${foot + 2.4} ${half * 0.5} ${foot}Q${half + 3} ${foot * 0.8} ${half} ${r * 0.5}Z`;
  const gap = small ? 6 : 4.4;
  const mesh = Array.from({ length: 13 }, (_, i) => {
    const at = -r * 2.4 + i * gap;
    return `M${at} ${r * 0.4}l${r * 2} ${r * 2}M${at + r * 2.4} ${r * 0.4}l${-r * 2} ${r * 2}`;
  }).join("");
  const round = `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`;
  return group(
    k.form(
      bag,
      "#35566e",
      flat(bag, "#13283c", 0.35) +
        line(
          `M${half * 0.7} ${r}Q${half * 0.2} ${foot * 0.8} ${half * 0.6} ${foot}`,
          WEED,
          3.4,
        ) +
        conch(-r * 0.24, foot * 0.8, ink) +
        abalone(r * 0.44, foot * 0.7, ink) +
        line(mesh, ROPE.base, 1.1, 0.9),
    ) +
      k.form(
        round,
        k.radial(
          "float",
          [-r * 0.36, -r * 0.42, r * 1.5],
          [
            [0, SKIN.lit],
            [0.42, SKIN.base],
            [1, SKIN.deep],
          ],
        ),
        [ink, ROPE.base]
          .map((color, i) =>
            line(
              `M${-r} ${r * 0.16}Q0 ${r * 0.62} ${r} ${r * 0.16}M${-r * 0.2} ${-r}Q${-r * 0.7} 0 ${-r * 0.2} ${r}M${r * 0.42} ${-r}Q${r * 0.5} 0 ${r * 0.34} ${r}`,
              color,
              i ? 1.9 : 3.6,
              i ? 1 : 0.55,
            ),
          )
          .join("") +
          dot(-r * 0.5, -r * 0.52, r * 0.16, r * 0.12, "#ffffff", 0.9),
      ),
    `translate(${x} ${y})`,
  );
}
