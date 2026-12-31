import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lobe, type Box } from "../../costumes/astrabun/cloud-collar";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { Kit } from "../../types";
import { BLUE, GOLD, INK, WHITE } from "./cloth";

/**
 * The cloud collar of the stage: satin cloud heads round the shoulders, edged
 * in gold, a short fringe of silk under each.
 */
const LOBES: Record<RedesignView, readonly Box[]> = {
  down: [
    [62, 86, 112, 131],
    [114, 138, 112, 131],
    [85, 115, 116, 135],
  ],
  left: [
    [70, 88, 113, 130],
    [108, 127, 112, 129],
    [85, 112, 115, 135],
  ],
  up: [
    [62, 86, 112, 131],
    [114, 138, 112, 131],
    [85, 115, 116, 136],
  ],
};
const fringe = ([l, r, , foot]: Box) => {
  const m = (l + r) / 2;
  return line(
    [-6, -3, 0, 3, 6]
      .map((dx) => {
        const from = foot - 1.4 - Math.abs(dx) * 0.7;
        return `M${m + dx} ${from.toFixed(1)}v6.4`;
      })
      .join(""),
    GOLD.base,
    1.5,
  );
};
const NECK: Record<"front" | "side", readonly Pt[]> = {
  front: [
    [79, 112],
    [89, 119],
    [100, 121],
    [111, 119],
    [121, 112],
  ],
  side: [
    [79, 112],
    [86, 118.6],
    [98, 120.4],
    [110, 118],
    [118, 111],
  ],
};
export const cloudCollar = (k: Kit, dir: RedesignView) => {
  const neck = smooth(NECK[dir === "left" ? "side" : "front"], false);
  return (
    LOBES[dir]
      .map((box, i) => {
        const [l, r, top, foot] = box,
          m = (l + r) / 2,
          y = foot - (foot - top) * 0.42;
        return (
          fringe(box) +
          k.form(
            lobe(box),
            clothFill(k, `lobe${i}`, BLUE, [l, top, r, foot]),
            line(lobe(box), GOLD.deep, 5) +
              line(lobe(box), GOLD.base, 4) +
              dot(m, y, 2.6, 2.6, GOLD.lit) +
              dot(m, y, 1.3, 1.3, "#e8495e") +
              headShade(k, BLUE, [112, 128]),
            { kind: "seam" },
          )
        );
      })
      .join("") +
    line(neck, INK, 7.2) +
    line(neck, WHITE.deep, 4.8) +
    line(neck, WHITE.base, 3.8)
  );
};
