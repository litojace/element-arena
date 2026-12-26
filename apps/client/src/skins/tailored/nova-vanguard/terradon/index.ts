import { group } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { sewn } from "../../drape";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { sleevesPawOut } from "../../paw-out";
import { capBill } from "../../stars-stripes/props/cap-bill";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { corpsStar, lightSeam } from "../kit/light";
import { CHANNEL, INK, LEAF, LINEN, OLIVE, PAW, SPROUT } from "./cloth";
import { dungarees } from "./dungarees";
import { capSprig, dome, pot } from "./plants";

const { front, side } = ARM_POSES.terradon;
const sleeves = sleevesPawOut(
  {
    fabric: LINEN,
    ink: INK,
    ease: [2.4, 2.8, 3.4],
    cuff: { fabric: OLIVE, share: 0.2, line: LEAF.mid },
  },
  {
    front,
    side,
    long: 0.7,
    out: {
      front: {
        spine: [
          [114, 119.6, 8.4],
          [123, 122.2, 9],
          [129, 126.7, 8.2],
          [132, 131.2, 7.2],
        ],
        wrist: 0.92,
      },
      side: {
        spine: [
          [89, 121, 8.4],
          [81.5, 124, 8.4],
          [75.5, 127.8, 7.8],
          [72.5, 131.5, 6.8],
        ],
        wrist: 0.92,
      },
    },
  },
);
const PALM: Record<"down" | "left", OnPalm> = {
  down: { palm: [56.9, 147.4], wrist: [66.9, 132.4] },
  left: { palm: [60.4, 147.7], wrist: [71.4, 132.7] },
};
const seedling = (view: TailorView) =>
  onOpenPalm(view, PALM, PAW, (k, [x, y]) =>
    slungProp("seedling", group(pot(k), `translate(${x} ${y - 0.6})`)),
  );
const CAP: CloseCap = {
  head: "terradon",
  cloth: OLIVE,
  brow: 63,
  nape: 71,
  top: 45,
  past: 1.4,
  full: 0.66,
  worn: (_, { rib, round }, dir) =>
    (dir === "left" ? [-0.4, 0.3] : [-0.5, 0.5])
      .map((u) => seam(rib(u), OLIVE, 1.4))
      .join("") +
    lightSeam(round.level(60), SPROUT, CHANNEL, 1.7) +
    (dir === "up"
      ? ""
      : sewn(
          corpsStar(6, SPROUT, CHANNEL),
          round.spot(dir === "left" ? -0.62 : 0, 56),
        )),
};
/** A sun visor of clear green, and two leaves at the top. */
const cap = (k: Kit, dir: RedesignView) =>
  group(capSprig(), `translate(${dir === "left" ? 99 : 100} 47)`) +
  closeCap(k, dir, CAP) +
  capBill(k, dir, capPlaces(dir, CAP), {
    cloth: { ...OLIVE, base: "#8fdc7a", light: "#e6ffd2", deep: "#3f9a4c" },
    long: 21,
  });
/** Where the garden grows on its shell, which the dome covers. */
const DOME: Record<RedesignView, string> = {
  down: "translate(100 121)",
  left: "translate(136 118) rotate(24)",
  up: "translate(100 122)",
};
const greenhouse = (k: Kit, dir: RedesignView) =>
  slungProp(
    "greenhouse",
    group(dir === "left" ? dome(k, 30, 50) : dome(k, 41, 58), DOME[dir]),
  );

/**
 * Terradon "Bulwark Grove": the crew's gardener. It grows what they eat under
 * glass on its own shell, and carries the next seedling to where it will stand.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, OLIVE),
      ...holding(sleeves(view), seedling(view)),
      body: { over: (k) => dungarees(k, dir) },
      wings: { over: (k) => greenhouse(k, dir) },
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
