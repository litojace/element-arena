import { dot, line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { stitches } from "../../folds";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import {
  endingAt,
  pairOfSleeves,
  type SleevedArms,
} from "../../pair-of-sleeves";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { LEATHER, LEATHER_DARK, MOSS, MOSS_DARK, THREAD } from "./cloth";
import { UNDER_ROLL } from "./neckerchief";

/** A trail jacket: buttoned under the pin, open again from the last button. */
export interface Jacket {
  ink: string;
  /** How far down it reaches, and half its width there: in front, in profile. */
  hem: number;
  wide: readonly [front: number, side: number];
  /** Where its pockets sit, by how far round and how far down; none if left out. */
  pockets?: Record<"down" | "left", readonly (readonly [number, number])[]>;
  /** Heights of its buttons. */
  buttons?: readonly number[];
  sewnOn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
/** A patch pocket under its own flap. */
const pocket = (ink: string) => {
  const edge = ` stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"`;
  return (
    path("M-6.6 -4H6.6V5.6Q0 8.4 -6.6 5.6Z", MOSS.base, edge) +
    path("M-7.2 -5.4H7.2V-.4Q0 2.6 -7.2 -.4Z", MOSS_DARK.light, edge) +
    dot(0, -1.4, 1.3, 1.3, LEATHER_DARK.base)
  );
};
const button = (on: Drape, u: number, v: number, ink: string) => {
  const { x, y } = on.spot(u, v);
  return (
    dot(x, y, 2.5, 2.5, ink) +
    dot(x, y, 1.7, 1.7, LEATHER.base) +
    dot(x - 0.5, y - 0.6, 0.6, 0.5, LEATHER.light)
  );
};
export const jacket = (k: Kit, dir: RedesignView, made: Jacket) => {
  const { hem, wide, pockets, buttons = [138], ink, sewnOn } = made,
    cut = cutTo({ hem, wide }),
    on = cut.on[sideOf(dir)],
    c = FRONT[dir];
  /** The upper front's edge, turned and stitched. */
  const front = () => {
    const edge = smooth(on.down(c + 0.07, 112, hem + 8), false),
      sewing = smooth(on.down(c + 0.17, 112, hem + 8), false);
    return (
      line(edge, MOSS.deep, 3.4, 0.55) +
      line(edge, ink, 1.5) +
      stitches(sewing, THREAD, 0.8, 2) +
      buttons.map((v) => button(on, c - 0.02, v, ink)).join("")
    );
  };
  const band =
    line(on.level(hem), MOSS.deep, 11, 0.4) +
    line(on.level(hem), MOSS_DARK.base, 8.4) +
    stitches(on.level(hem - 5.8), THREAD, 0.9, 2.4);
  return garment(k, dir, {
    cut,
    cloth: MOSS,
    ink,
    backSeam: true,
    folds: [
      [-0.66, 126, 6.4],
      [0.36, 130, 5.4],
      [0.68, 124, 6.4],
    ],
    sewnOn: () =>
      band +
      (dir === "up"
        ? ""
        : front() +
          (pockets?.[dir] ?? [])
            .map(([u, v]) => sewn(pocket(ink), on.spot(u, v)))
            .join("")) +
      (sewnOn?.(k, on, dir) ?? ""),
  });
};

/** All that is lower than the neckerchief, in profile. */
const BELOW_ROLL = `${smooth(UNDER_ROLL, false)}L200 114V200H0V123Z`;
/** Its sleeves, turned up to the forearm: the paws and the wrists stay bare. */
export const turnedUpSleeves = (
  ink: string,
  { front, left, near, far }: SleevedArms,
  long = 0.56,
) => {
  const sleeves = pairOfSleeves(
    {
      fabric: MOSS,
      ink,
      ease: [2.6, 3.4, 3.8],
      cuff: { fabric: MOSS_DARK, share: 0.3, line: MOSS_DARK.light },
    },
    {
      front: endingAt(front, long),
      ...(left && { left: endingAt(left, long) }),
      near: endingAt(near, long),
      ...(far && { far: endingAt(far, long) }),
    },
  );
  return (view: TailorView): TailoredLayers => {
    const worn = sleeves(view),
      sleeve = worn.armR?.over;
    if (view.dir !== "left" || view.arms === "raised" || !sleeve) return worn;
    return {
      ...worn,
      armR: { ...worn.armR, over: (k) => k.cut(sleeve(k), BELOW_ROLL) },
    };
  };
};
