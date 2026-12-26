import { dot, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { stickInPaw } from "../../alma-mexicana/held";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { stitches } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { FURS } from "../props/furs";
import { panel } from "../props/suit";
import { CHARCOAL, INK, STEEL, YELLOW } from "./cloth";
import { hardHat } from "./hard-hat";
import { spanner } from "./spanner";

const TEE = fabric("cotton", "#f0e6d2", { light: "#ffffff", deep: "#a8977c" });
const { front, side } = ARM_POSES.wombolder;
const sleeves = sleevesPawOut(
  {
    fabric: TEE,
    ink: INK,
    ease: [2.6, 3.2, 3],
    cuff: { fabric: CHARCOAL, share: 0.18, line: YELLOW.base },
  },
  { front, side, long: 0.62 },
);
const held = stickInPaw("spanner", { fur: FURS.wombolder }, spanner, {
  down: {
    foot: [67.3, 157.2],
    top: [17.3, 106.2],
    at: [59.8, 145.2],
    wrist: [66, 137],
  },
  left: {
    foot: [74.3, 152.4],
    top: [16.3, 109.9],
    at: [67.7, 143.1],
    wrist: [71, 135],
  },
  up: {
    foot: [132.7, 157.2],
    top: [182.7, 106.2],
    at: [140.2, 145.2],
    wrist: [134, 137],
  },
});
const BELT = { v: 147, wide: 9 };
/** Slanting bars of yellow and black, all the way round. */
const hazard = (on: Drape) => {
  const { v, wide } = BELT,
    top = v - wide / 2,
    foot = v + wide / 2;
  const at = (u: number, h: number) => {
    const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), h);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const bars = Array.from({ length: 9 }, (_, i) => {
    const u = -1.1 + i * 0.25;
    return `M${at(u + 0.1, top)}L${at(u + 0.22, top)}L${at(u + 0.12, foot)}L${at(u, foot)}Z`;
  }).join("");
  return (
    line(on.level(v), INK, wide + 3.6) +
    line(on.level(v), YELLOW.base, wide) +
    path(bars, INK, ' stroke="none"')
  );
};
/** A round amber beacon where the buckle would be. */
const beacon = (k: Kit) =>
  softGlow(
    k,
    { r: 19, color: "#ffb84a" },
    dot(0, 0, 9.6, 9.6, INK) +
      dot(0, 0, 7.9, 7.9, STEEL.base) +
      dot(0, 0, 6.2, 6.2, INK) +
      dot(
        0,
        0,
        5.1,
        5.1,
        k.radial(
          "beacon",
          [-1, -1.4, 7],
          [
            [0, "#fffbd8"],
            [0.5, "#ffc044"],
            [1, "#f07a14"],
          ],
        ),
      ) +
      dot(-1.6, -1.9, 1.3, 1.1, "#ffffff"),
  );
const stud = dot(0, 0, 2.9, 2.9, INK) + dot(0, 0, 1.9, 1.9, STEEL.light);
/** The bib and its two straps, over the tee. */
const overalls = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir),
    out = dir === "left" ? 0.34 : 0.46;
  const edge = ` stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`;
  const strap = (u: number) =>
    path(panel(on, [u - 0.09, u + 0.09], [104, 130]), CHARCOAL.base, edge);
  const legs = path(on.band(BELT.v, 170), CHARCOAL.base, edge);
  if (dir === "up")
    return (
      [-0.36, 0.36].map(strap).join("") +
      path(panel(on, [-0.5, 0.5], [128, 150]), CHARCOAL.base, edge) +
      legs
    );
  const bib: [number, number] = [c - out, c + out];
  return (
    [c - out + 0.1, c + out - 0.1].map(strap).join("") +
    path(panel(on, bib, [122, 150]), CHARCOAL.base, edge) +
    stitches(on.level(125, bib[0] + 0.05, bib[1] - 0.05), CHARCOAL.light, 1) +
    [c - out + 0.1, c + out - 0.1]
      .map((u) => sewn(stud, on.spot(u, 126)))
      .join("") +
    legs
  );
};
const worn = (k: Kit, dir: RedesignView) =>
  seat(k, dir, CHARCOAL) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: TEE,
    ink: INK,
    sewnOn: (_, on) =>
      overalls(on, dir) +
      hazard(on) +
      (dir === "up" ? "" : sewn(beacon(k), on.spot(frontOf(dir), BELT.v))),
  });

/**
 * Wombolder "Bulldozer": nothing stays in its way, in charcoal overalls and a
 * hard hat, a spanner in its paw and an amber beacon on its hazard belt.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CHARCOAL),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => worn(k, dir) },
      // On the head, so the ears stand out past it.
      head: { over: (k) => hardHat(k, dir) },
      flame: { keep: "" },
    };
  },
};
