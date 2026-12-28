import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { Kit } from "../../types";
import { GOLD, INK, JADE, MOON, ROSE, SHADE, THREAD } from "./cloth";

/**
 * The cloud collar (vân kiên) that the statues of the Lê queens wear over the
 * shoulders: four curled cloud heads (tứ hợp như ý) round the neck, a string
 * of beads hanging between each two.
 */
export type Box = readonly [
  left: number,
  right: number,
  top: number,
  foot: number,
];
/**
 * One cloud head hanging to its foot: two curls, and a point between them.
 */
export const lobe = ([l, r, top, foot]: Box) => {
  const m = (l + r) / 2,
    w = r - l,
    curl = foot - (foot - top) * 0.34;
  return `M${l + w * 0.16} ${top}Q${l - w * 0.1} ${curl - 1} ${l + w * 0.1} ${curl + 1.6}Q${l + w * 0.26} ${curl + 4} ${l + w * 0.36} ${curl + 1.4}Q${l + w * 0.38} ${foot - 1} ${m} ${foot}Q${r - w * 0.38} ${foot - 1} ${r - w * 0.36} ${curl + 1.4}Q${r - w * 0.26} ${curl + 4} ${r - w * 0.1} ${curl + 1.6}Q${r + w * 0.1} ${curl - 1} ${r - w * 0.16} ${top}Z`;
};
const head = (k: Kit, name: string, box: Box) => {
  const [l, r, top, foot] = box,
    m = (l + r) / 2,
    h = foot - top,
    inner: Box = [l + 3.4, r - 3.4, top - 2, foot - 4];
  return (
    line(lobe(box), MOON.deep, 3.4, 0.6) +
    k.form(
      lobe(box),
      clothFill(k, name, JADE, [l, top, r, foot]),
      line(lobe(box), GOLD.deep, 5.4) +
        line(lobe(box), GOLD.base, 4.4) +
        line(lobe(inner), THREAD, 0.9, 0.9) +
        // A lotus bud on each.
        dot(m, foot - h * 0.4, 2.6, 3, ROSE) +
        dot(m, foot - h * 0.4 - 0.6, 1.1, 1.8, "#ffe3ec") +
        headShade(k, JADE, SHADE),
      { kind: "seam" },
    )
  );
};
/** A string of beads, ending in a drop. */
const beads = (x: number, y: number) =>
  line(`M${x} ${y}V${y + 4}`, GOLD.deep, 1) +
  [0, 3.2]
    .map((by, i) => {
      const r = i ? 1.8 : 1.4;
      return (
        dot(x, y + by + 1, r + 0.7, r + 0.7, INK) +
        dot(x, y + by + 1, r, r, i ? "#58c897" : GOLD.base) +
        dot(x - 0.4, y + by + 0.5, 0.5, 0.5, "#ffffff")
      );
    })
    .join("");
/** The gold band that closes it round the neck. */
const neckband = (k: Kit, run: readonly Pt[]) => {
  const d = smooth(run, false);
  return (
    line(d, INK, 7.4) +
    line(d, GOLD.deep, 5) +
    line(d, GOLD.base, 4) +
    line(d, THREAD, 0.9)
  );
};
const FRONT_NECK: readonly Pt[] = [
  [79, 112],
  [89, 119.6],
  [100, 121.6],
  [111, 119.6],
  [121, 112],
];
const SIDE_NECK: readonly Pt[] = [
  [79, 112],
  [86, 119],
  [98, 121],
  [110, 118.6],
  [118, 111],
];
export const cloudCollar =
  (dir: RedesignView) =>
  (k: Kit): string => {
    if (dir === "left")
      return (
        head(k, "far", [70, 88, 114, 131]) +
        head(k, "nape", [110, 128, 113, 130]) +
        head(k, "shoulder", [86, 114, 116, 137.4]) +
        neckband(k, SIDE_NECK) +
        beads(86, 128) +
        beads(114, 127.4)
      );
    return (
      head(k, "l", [63, 87, 112, 131.6]) +
      head(k, "r", [113, 137, 112, 131.6]) +
      head(k, "mid", [87, 113, 117, 133.4]) +
      neckband(k, FRONT_NECK) +
      beads(86.2, 126.4) +
      beads(113.8, 126.4)
    );
  };
