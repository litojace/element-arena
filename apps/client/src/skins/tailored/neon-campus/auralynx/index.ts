import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { softBow } from "../../bow";
import { sewn, type Drape } from "../../drape";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { star } from "../../stars-stripes/props/star";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { inked } from "../props/inked";
import { openFront } from "../props/open-front";
import { shirtCollar, tie } from "../props/shirt-collar";
import { GOLD, GRAY, INK, NAVY, RED, SHIRT_WHITE } from "./cloth";
import { heldGavel } from "./gavel";

const LONG = 0.7;
const { front, side, far } = ARM_POSES.auralynx;
const sleeves = pairOfSleeves(
  {
    fabric: NAVY,
    ink: INK,
    ease: [2.8, 3.6, 3.4],
    // The shirt's cuff shows past the blazer's.
    cuff: { fabric: SHIRT_WHITE, share: 0.12, line: GOLD.mid },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const button =
  dot(0, 0, 2.7, 2.7, NAVY.deep) +
  dot(0, 0, 2, 2, GOLD.mid) +
  dot(-0.6, -0.7, 0.8, 0.8, GOLD.lit);
/** The council's crest on the breast pocket: a gold star on red. */
const crest =
  inked(
    path("M-6 -5.4Q0 -7 6 -5.4V1Q5 6 0 8.4Q-5 6 -6 1Z", RED.base),
    GOLD.mid,
    1.6,
  ) + flat(star(4), GOLD.lit);
const pocket =
  line("M-6 0L6 -1", NAVY.deep, 4) + line("M-6 0L6 -1", GOLD.mid, 1.4);
const closed = (k: Kit, on: Drape, dir: RedesignView) => {
  const c = frontOf(dir);
  const wrap = seam(on.down(c + 0.04, 139, 164), NAVY, 1.8);
  return (
    openFront(k, on, dir, {
      cloth: NAVY,
      inside: SHIRT_WHITE,
      gap: [
        [106, 0.4],
        [122, 0.28],
        [141, 0.02],
      ],
      lapelTo: 140,
      edge: GOLD.mid,
      worn: tie(k, dir, RED, 141, GOLD.mid),
    }) +
    wrap +
    [145, 152.4].map((v) => sewn(button, on.spot(c + 0.02, v))).join("") +
    (dir === "left"
      ? sewn(pocket, on.spot(0.24, 149))
      : sewn(crest, on.spot(0.6, 133), 0.95) +
        sewn(pocket, on.spot(-0.6, 149)) +
        sewn(group(pocket, "scale(-1 1)"), on.spot(0.6, 149)))
  );
};
const blazer = (k: Kit, dir: RedesignView) =>
  seat(k, dir, GRAY) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: NAVY,
    ink: INK,
    backSeam: true,
    sewnOn: (kit, on) =>
      line(on.level(156.4), GOLD.deep, 2.8) +
      line(on.level(156.4), GOLD.mid, 1.5) +
      (dir === "up" ? "" : closed(kit, on, dir)),
  }) +
  shirtCollar(k, dir, dir === "up" ? NAVY : SHIRT_WHITE);
/** Tied at the foot of one ear, the only thing on its head. */
const EAR_BOW: Record<RedesignView, readonly [number, number, number]> = {
  down: [127, 61, 14],
  left: [111, 58, 8],
  up: [73, 61, -14],
};
const earBow = (k: Kit, dir: RedesignView) => {
  const [x, y, turn] = EAR_BOW[dir];
  return softBow(k, {
    cloth: RED,
    edge: GOLD.mid,
    at: [x, y],
    size: 0.96,
    turn,
  });
};

/**
 * Auralynx "Council President": the council's piped blazer, a red bow by one
 * ear, and the gavel that brings the meeting to order.
 */
export const AURALYNX: TailoredCostume = {
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, GRAY),
      ...holding(sleeves(view), heldGavel(view)),
      body: { over: (k) => blazer(k, dir) },
      flame: { keep: "", over: (k) => earBow(k, dir) },
    };
  },
};
