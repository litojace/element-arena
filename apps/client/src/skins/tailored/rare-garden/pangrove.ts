import { line } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { BLOUSE, garment, sideOf } from "../alma-mexicana/garment";
import { wreath } from "../alma-mexicana/props/wreath";
import { skirt } from "../alma-mexicana/skirt";
import { softBow } from "../bow";
import type { Drape } from "../drape";
import { clothFill, fabric } from "../fabric";
import { FRONT } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import { pleated } from "../pleats";
import { sakura } from "../props/sakura";
import type { Kit, TailoredCostume } from "../types";
import { panel } from "./kit/panel";
import { roundCollar } from "./kit/round-collar";

const INK = "#5a2440";
const WHITE = fabric("cotton", "#fff4f4", {
    light: "#ffffff",
    deep: "#cf94ac",
  }),
  ROSE = fabric("cotton", "#d9507f", { light: "#ffa9c4", deep: "#8a2450" });
const { front, side } = ARM_POSES.pangrove;
/** Short and puffed. */
const sleeves = pairOfSleeves(
  {
    fabric: WHITE,
    ink: INK,
    ease: [3.2, 6, 4.4],
    cuff: { fabric: ROSE, share: 0.2, line: ROSE.light },
  },
  { front: endingAt(front, 0.4), near: endingAt(side, 0.4) },
);
const straps = (on: Drape, dir: RedesignView) => {
  const c = FRONT[dir];
  return ([-1, 1] as const)
    .map((way) => {
      const far = dir === "left" && way < 0 ? 0.7 : 1,
        from = on.spot(c + way * 0.38 * far, 144),
        to = on.spot(c + way * 0.52 * far, 106),
        d = `M${from.x} ${from.y}L${to.x} ${to.y}`;
      return (
        line(d, INK, 9) + line(d, ROSE.base, 6) + line(d, ROSE.light, 1, 0.7)
      );
    })
    .join("");
};
const pinafore = (k: Kit, dir: RedesignView) => {
  const on = BLOUSE.on[sideOf(dir)];
  const bib = panel(on, {
    at: FRONT[dir],
    far: dir === "left" ? 0.7 : 1,
    half: [
      [127, 0.4],
      [145, 0.46],
    ],
  });
  return (
    garment(k, dir, { cut: BLOUSE, cloth: WHITE, ink: INK }) +
    straps(on, dir) +
    (dir === "up"
      ? ""
      : k.form(
          bib.shape,
          clothFill(k, "bib", ROSE, [80, 126, 120, 146]),
          line(bib.level(130, 0.36), ROSE.light, 1.3, 0.9),
        )) +
    skirt(k, dir, {
      cloth: ROSE,
      waist: 141,
      hem: 163,
      flare: 9,
      sewnOn: (_, drape) => {
        const pleats = pleated(drape, 9);
        return (
          pleats.relief(144, 168, ROSE.deep, ROSE.light) +
          line(pleats.level(158.6), WHITE.base, 1.8) +
          line(drape.level(142.6), ROSE.deep, 4, 0.8)
        );
      },
    }) +
    roundCollar(k, dir, WHITE) +
    (dir === "up"
      ? softBow(k, {
          cloth: ROSE,
          edge: ROSE.light,
          at: [100, 146],
          size: 0.86,
        })
      : "")
  );
};
const crown = (k: Kit, dir: RedesignView) => {
  const leaf = `<path d="M0 -9Q-6.4 -2 0 8Q6.4 -2 0 -9Z" fill="#79b85a" stroke="${INK}" stroke-width="1.8"/>`;
  return wreath(dir, {
    ring: { head: "pangrove", brow: 66, nape: 69, tall: 4, thick: 1.6 },
    ink: INK,
    green: "#5f9a4a",
    flowers: [sakura(k, [0, 0], 0.86), leaf],
    size: 1.04,
  });
};

/**
 * Pangrove "Blossom": a rose pinafore over a white blouse, tied behind with a
 * bow, and the orchard's first cherry blossoms in a crown.
 */
export const PANGROVE: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => pinafore(k, view.dir) },
    flame: { over: (k) => crown(k, view.dir) },
  }),
};
