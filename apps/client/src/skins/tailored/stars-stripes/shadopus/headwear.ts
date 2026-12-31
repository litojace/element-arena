import { dot, flat, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { seam, stitches } from "../../folds";
import type { Kit } from "../../types";
import { capBill } from "../props/cap-bill";
import { capPlaces, closeCap, type CloseCap } from "../props/close-cap";
import { star } from "../props/star";
import { BLACK, CYAN, GOLD, INK, NIGHT, PINK } from "./cloth";

/** A ball cap worn back to front, under a pair of headphones. */
const CAP: CloseCap = {
  head: "shadopus",
  cloth: BLACK,
  brow: 62,
  nape: 64,
  top: 32,
  past: 2.2,
  full: 0.72,
  worn: (_, { rib, round }, dir) =>
    (dir === "left" ? [-0.55, 0.1, 0.7] : [-0.62, 0, 0.62])
      .map(
        (u) =>
          seam(rib(u), BLACK, 1.3) + stitches(smooth(rib(u), false), PINK, 0.9),
      )
      .join("") +
    (dir === "up"
      ? sewn(flat(star(8), INK) + flat(star(6.4), GOLD), round.spot(0, 50))
      : dir === "down"
        ? // The gap over its strap.
          flat("M86 66Q86 45 100 45Q114 45 114 66Z", "#e67fdc") +
          line("M86 66Q86 45 100 45Q114 45 114 66", INK, 2.4) +
          line("M83 58.4Q100 62.4 117 58.4", INK, 5.4) +
          line("M83 58.4Q100 62.4 117 58.4", BLACK.light, 3)
        : ""),
};
/** The padded cup, face on or from its edge. */
const cup = (x: number, y: number, seen: "face" | "edge") => {
  const w = seen === "face" ? 13 : 6.6;
  return (
    dot(x, y, w + 2, 15, INK) +
    dot(x, y, w, 13, NIGHT.base) +
    dot(x, y, w * 0.76, 10, PINK) +
    dot(x, y, w * 0.56, 7.6, NIGHT.deep) +
    (seen === "face"
      ? flat(star(6), CYAN, 1).replace(
          "<path",
          `<path transform="translate(${x} ${y})"`,
        )
      : "") +
    line(
      `M${x - w * 0.7} ${y - 5}Q${x - w * 0.6} ${y - 9.6} ${x - w * 0.1} ${y - 11}`,
      "#ffffff",
      1.6,
      0.8,
    )
  );
};
const band = (d: string) =>
  line(d, INK, 9) + line(d, NIGHT.base, 6) + line(d, PINK, 1.8);
export const headwear = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, CAP) +
  capBill(k, dir, capPlaces(dir, CAP), {
    cloth: BLACK,
    long: 20,
    backwards: true,
  }) +
  (dir === "left"
    ? band("M108 76V44Q108 34 105 30.6") + cup(108, 80, "face")
    : band("M55 74Q53 28 100 28Q147 28 145 74") +
      cup(55, 78, "edge") +
      cup(145, 78, "edge"));
