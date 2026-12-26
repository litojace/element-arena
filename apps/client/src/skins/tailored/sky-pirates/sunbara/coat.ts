import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bagSleeves, loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import { FRONT } from "../../nova-vanguard/kit/cuts";
import type { Kit } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { CUT } from "../../wa-no-kokoro/sunbara/yukata";
import { braid, buttonOn, GOLD } from "../kit/gold";
import { openFront } from "../kit/open-front";
import { CREAM, INK, SASH, SHADE, STRIPE, SUNSET } from "./cloth";

type Side = "front" | "side";
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [162, 47.4, 152.6, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [162, 61.8, 156, 6],
  ]),
};
const TRIM_AT = 158.4;
/** What the open coat shows: a striped shirt, and a sash wound twice round. */
const shirt = (on: Drape, c: number) => {
  const sash = on.level(150);
  return (
    [118, 125, 132, 139].map((v) => line(on.level(v), STRIPE, 2.6)).join("") +
    line(sash, INK, 14) +
    line(sash, SASH.base, 11) +
    line(on.level(147.6), SASH.light, 1.6, 0.9) +
    line(on.level(151.6), SASH.deep, 1.5, 0.8) +
    sewn(
      line("M-1 0Q-5 7 -4 13M1 0Q5 6 5 11", INK, 6.4) +
        line("M-1 0Q-5 7 -4 13M1 0Q5 6 5 11", SASH.base, 4) +
        line("M-3 0H3", INK, 9) +
        line("M-3 0H3", SASH.light, 6),
      on.spot(c, 150),
    )
  );
};
export const longCoat = (k: Kit, dir: RedesignView) => {
  const side: Side = dir === "left" ? "side" : "front",
    cut = CUT[side],
    on = ROUND[side],
    c = FRONT[dir];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "coat", SUNSET, [48, 128, 152, 152]),
      braid(on.level(TRIM_AT), 3) +
        (side === "front" ? [-0.8, 0.8] : [0.42, 0.74])
          .map((u, i) =>
            fold(k, `p${i}`, on.down(u, 138, 172), 8, SUNSET, { depth: 0.6 }),
          )
          .join("") +
        (dir === "up"
          ? seam(on.down(0, 146, 172), SUNSET, 2.2) +
            line(on.level(143), INK, 7.4) +
            line(on.level(143), SUNSET.deep, 4.6) +
            buttonOn(on, INK, -0.3, 143, 2.8) +
            buttonOn(on, INK, 0.3, 143, 2.8)
          : openFront(k, on, c, {
              edge: [
                [0.3, 108],
                [0.34, 126],
                [0.38, 146],
                [0.46, 174],
              ],
              under: CREAM,
              inner: shirt(on, c),
              trim: (d) => braid(d, 2.2),
            })) +
        (dir === "down" ? loafShoulders(k, SUNSET) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 12, SUNSET.deep, 0.5, true) +
        headShade(k, SUNSET, SHADE),
      { outline },
    ) + ends
  );
};
/** The cuff turned back, a gold line on it. */
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, INK, 11.4) + line(d, SASH.base, 9.2) + line(d, SASH.light, 1.6, 0.9)
  );
};
export const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: SUNSET,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: SASH, share: 0.16, line: GOLD.lit },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
