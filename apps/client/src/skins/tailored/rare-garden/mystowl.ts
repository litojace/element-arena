import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, sideOf } from "../alma-mexicana/garment";
import { clothFill, fabric } from "../fabric";
import { fold } from "../folds";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { ringEdges } from "../props/tilted-ring";
import { openVest } from "../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../types";
import { wingCaps } from "../wing-caps";
import { petalRing } from "./kit/petal-ring";

const INK = "#1a1036";
const PLUM = fabric("cotton", "#8a3a86", { light: "#e79ad6", deep: "#43184e" }),
  FELT = fabric("cotton", "#3a2468", { light: "#8a70cc", deep: "#1c1040" }),
  LIME = "#a6e35a";
const CLOAK = cutTo({ hem: 149, wide: [34, 33] });
const cloak = (k: Kit, dir: RedesignView) => {
  const on = CLOAK.on[sideOf(dir)];
  const trim = (d: string) => line(d, PLUM.deep, 5) + line(d, LIME, 2.6);
  return (
    (dir === "up"
      ? garment(k, dir, {
          cut: CLOAK,
          cloth: PLUM,
          ink: INK,
          backSeam: true,
          sewnOn: () => trim(on.level(147)),
        })
      : openVest(k, dir, on, {
          cloth: PLUM,
          hem: 149,
          gap: dir === "left" ? [0.1, 0.24] : [0.12, 0.44],
          edge: LIME,
          sewnOn: (kit) =>
            [-0.74, 0.72]
              .map((u, i) =>
                fold(kit, `cl${i}`, on.down(u, 118, 156), 7, PLUM, {
                  depth: 0.6,
                }),
              )
              .join(""),
        })) +
    petalRing(k, on, {
      name: "collar",
      cut: "pointed",
      cloth: PLUM,
      ink: INK,
      at: 111,
      count: 6,
      long: 14,
      wide: 8.4,
    }) +
    (dir === "up"
      ? ""
      : dot(dir === "left" ? 83 : 100, 122, 4.8, 4.8, INK) +
        dot(dir === "left" ? 83 : 100, 122, 3.4, 3.4, LIME) +
        dot(dir === "left" ? 82 : 99, 121, 1.1, 0.9, "#ffffff"))
  );
};
const caps = (dir: RedesignView) =>
  wingCaps(dir, {
    cloth: PLUM,
    ink: INK,
    shade: [110, 126],
    edged: (hem) => line(hem, PLUM.deep, 6) + line(hem, LIME, 2.8),
  });

/** A witch's hat of soft felt, its tip fallen over: a brim round the brow. */
const HAT = { brow: 66, nape: 69, out: 13, tall: 45 } as const;
const hat = (k: Kit, dir: RedesignView) => {
  const { brow, nape, out, tall } = HAT,
    foot = ringEdges(
      { head: "mystowl", brow, nape, tall: 0, thick: 1.4 },
      dir,
    )(1),
    last = foot.length - 1,
    m = (foot[0][0] + foot[last][0]) / 2,
    half = (foot[last][0] - foot[0][0]) / 2,
    y = (foot[0][1] + foot[last][1]) / 2;
  /** The brim, from the crown's foot (0) out to its edge (1). */
  const near = (t: number) =>
    foot.map(([x, fy], i): Pt => {
      const bow = Math.sin((Math.PI * i) / last);
      return [m + ((x - m) * (half + out * t)) / half, fy + t * (2 + 4 * bow)];
    });
  const rim = near(1),
    farEdge = foot.map(([x], i): Pt => {
      const bow = Math.sin((Math.PI * i) / last);
      return [m + ((x - m) * (half + out)) / half, y - 1.4 - 6.6 * bow];
    });
  const way = dir === "up" ? -1 : 1,
    at = (x: number, up: number): Pt => [m + way * x, y - up];
  const w = half * 0.86,
    left = way > 0 ? foot[0] : foot[last],
    right = way > 0 ? foot[last] : foot[0],
    pull = ([x, fy]: Pt): Pt => [m + ((x - m) * w) / half, fy - 1];
  const cone = [
    pull(left),
    at(-w * 0.66, tall * 0.42),
    at(-w * 0.26, tall * 0.88),
    at(w * 0.22, tall * 1.06),
    at(w * 0.86, tall * 0.88),
  ] as const;
  const under = [
    at(w * 0.86, tall * 0.88),
    at(w * 0.42, tall * 0.78),
    at(w * 0.56, tall * 0.44),
    pull(right),
  ] as const;
  const base = foot.slice(1, -1).map(pull);
  const shape = `${smooth([...cone], false)}${smooth([...under], false).replace("M", "L")}${smooth(way > 0 ? [...base].reverse() : base, false).replace("M", "L")}Z`;
  const round = (up: number) =>
    smooth(
      foot.map(([x, fy]): Pt => [m + (x - m) * 0.96, fy - up]),
      false,
    );
  return `<g data-hat="worn">${
    k.form(
      smooth([...rim, ...[...farEdge].reverse()], true),
      clothFill(k, "brim", FELT, [m - half, y - 6, m + half, y + 9]),
      line(smooth(near(0.12), false), FELT.deep, 7, 0.7) +
        line(smooth(near(0.86), false), FELT.light, 1.2, 0.6),
    ) +
    k.form(
      shape,
      clothFill(k, "cone", FELT, [m - w, y - tall, m + w, y]),
      fold(
        k,
        "slump",
        [
          at(-w * 0.4, tall * 0.62),
          at(0, tall * 0.56),
          at(w * 0.5, tall * 0.66),
        ],
        6,
        FELT,
        { depth: 0.8 },
      ) +
        fold(
          k,
          "slump2",
          [
            at(-w * 0.1, tall * 0.9),
            at(w * 0.2, tall * 0.8),
            at(w * 0.46, tall * 0.8),
          ],
          5,
          FELT,
          { depth: 0.7 },
        ) +
        line(round(5), FELT.deep, 9.6) +
        line(round(5), PLUM.base, 7) +
        line(round(6.8), PLUM.light, 1.1, 0.7),
    ) +
    (dir === "up"
      ? ""
      : buckle(
          dir === "left" ? m - half * 0.5 : m,
          y + (dir === "left" ? 0 : 1),
        ))
  }</g>`;
};
const buckle = (x: number, y: number) =>
  path(
    `M${x - 5.4} ${y - 9.6}H${x + 5.4}V${y + 0.6}H${x - 5.4}Z`,
    LIME,
    ` stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"`,
  ) +
  flat(`M${x - 2.4} ${y - 6.8}H${x + 2.4}V${y - 2.2}H${x - 2.4}Z`, FELT.deep);

/**
 * Mystowl "Witch's Familiar": a short plum cloak lined in potion green, and its
 * witch's second-best hat.
 */
export const MYSTOWL: TailoredCostume = {
  takesOff: ["scarf"],
  dress: ({ dir }) => ({
    wings: { over: caps(dir) },
    body: { over: (k) => cloak(k, dir) },
    flame: { keep: "", over: (k) => hat(k, dir) },
  }),
};
