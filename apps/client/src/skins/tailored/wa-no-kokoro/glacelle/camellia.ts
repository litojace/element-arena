import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";

/**
 * Her hairpin (kanzashi): a red winter camellia, a bud and two glossy leaves,
 * with small silver plates that hang on chains.
 */
const PETAL = { lit: "#ff8a86", base: "#dc2a40", deep: "#8d1028" },
  LEAF = { lit: "#8fd0a0", base: "#2f7d4a", ink: "#143d28" },
  GOLD = { lit: "#fff1a8", base: "#ffc93c", deep: "#c47a12" },
  SILVER = { base: "#e8f2fb", ink: "#64768f" };
const flower = (k: Kit) => {
  const fill = k.radial(
    "camellia",
    [0, 0, 11],
    [
      [0, PETAL.deep],
      [0.5, PETAL.base],
      [1, PETAL.lit],
    ],
  );
  const petal =
    "M0 2Q-8.4 -1 -7.4 -7.4Q-4.6 -11.6 0 -10Q4.6 -11.6 7.4 -7.4Q8.4 -1 0 2Z";
  return (
    [36, 108, 180, 252, 324]
      .map((a) =>
        group(path(petal, fill, ' stroke-width="1.6"'), `rotate(${a})`),
      )
      .join("") +
    // Its stamens stand together in a short tube.
    path(
      "M-3.4 0A3.4 3.4 0 1 0 3.4 0A3.4 3.4 0 1 0 -3.4 0Z",
      GOLD.base,
      ` stroke="${GOLD.deep}" stroke-width="1.2"`,
    ) +
    [0, 72, 144, 216, 288]
      .map((a) => {
        const r = (a * Math.PI) / 180;
        return dot(
          +(Math.sin(r) * 2).toFixed(1),
          +(-Math.cos(r) * 2).toFixed(1),
          0.8,
          0.8,
          GOLD.lit,
        );
      })
      .join("")
  );
};
const leaf = (turn: number, long: number) =>
  group(
    path(
      `M0 0Q-6.4 -${long * 0.46} 0 -${long}Q6.4 -${long * 0.46} 0 0Z`,
      LEAF.base,
      ` stroke="${LEAF.ink}" stroke-width="1.5"`,
    ) + line(`M0 -3V-${long - 4}`, LEAF.lit, 1, 0.9),
    `rotate(${turn})`,
  );
/** Three chains, a thin silver plate at the end of each. */
const drops = () =>
  [-3.6, 0.4, 4.4]
    .map((x, i) => {
      const y = 14 + (i % 2) * 3.4;
      return (
        line(`M${x} 6V${y}`, SILVER.ink, 1.9) +
        line(`M${x} 6V${y}`, SILVER.base, 0.9) +
        path(
          `M${x} ${y - 0.6}L${x + 2.6} ${y + 3.6}L${x} ${y + 6.6}L${x - 2.6} ${y + 3.6}Z`,
          SILVER.base,
          ` stroke="${SILVER.ink}" stroke-width="1.2"`,
        ) +
        flat(`M${x} ${y + 0.6}V${y + 5.4}L${x + 1.6} ${y + 3.6}Z`, "#a9c3dd")
      );
    })
    .join("");
/** Over her left temple, below the horn; the chains hang straight. */
const AT: Record<RedesignView, readonly [x: number, y: number, turn: number]> =
  {
    down: [141, 69, 14],
    left: [113, 70, 8],
    up: [59, 69, -14],
  };
export const hairpin = (dir: RedesignView) => (k: Kit) => {
  const [x, y, turn] = AT[dir];
  return group(
    drops() +
      group(leaf(78, 17) + leaf(-66, 16) + flower(k), `rotate(${turn})`),
    `translate(${x} ${y})`,
  );
};
