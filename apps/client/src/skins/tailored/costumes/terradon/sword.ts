import type { Pt } from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import {
  closedOn,
  gripOf,
  type ClosedPaw,
  type HandOf,
} from "../../closed-paw";
import { HEAVEN_SWORD, heavenSword } from "../../props/heaven-sword";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { PAW } from "./cloth";

interface Held {
  /** Where the paw closes on the hilt. */
  grip: Pt;
  /** Which way the blade points from there: 0 to the right, -90 up. */
  points: number;
  /** From the end of the hilt to the point. */
  long: number;
}
/** The sword it came up from the lake for, in the paw on the viewer's right. */
const REST: Held = { grip: [141.6, 154.8], points: -47, long: 90 };
/**
 * A raised arm is drawn hanging and then turned out to the side: there the blade
 * lies level, so that it stands up again once the arm is out.
 */
const RAISED: Held = { grip: [118, 152], points: -4, long: 94 };
/**
 * In profile the arm comes up under the chin: the blade points down and ahead,
 * so that it ends up ahead of the face and not behind it.
 */
const PROFILE: Record<TailorView["arms"], Held> = {
  rest: { grip: [90.4, 156.4], points: 205.5, long: 97 },
  raised: { grip: [98.4, 158], points: 133.7, long: 96 },
};
/** From behind it is in the same paw, on the other side. */
const mirrored = ({ grip: [x, y], points, long }: Held): Held => ({
  grip: [200 - x, y],
  points: 180 - points,
  long,
});
const drawn =
  ({ grip: [x, y], points, long }: Held, trails: boolean) =>
  (k: Kit) => {
    const a = (points * Math.PI) / 180;
    const at = (along: number): Pt => [
      +(x + Math.cos(a) * along).toFixed(1),
      +(y + Math.sin(a) * along).toFixed(1),
    ];
    return slungProp(
      "sword",
      heavenSword(
        k,
        at(-HEAVEN_SWORD.grip),
        at(long - HEAVEN_SWORD.grip),
        trails,
      ),
    );
  };
const pawOn = (
  whose: HandOf,
  { grip, points }: Held,
  raised: boolean,
): ClosedPaw => ({
  ...PAW,
  at: grip,
  lean: points + 90,
  wrist: raised
    ? [grip[0], grip[1] - 14]
    : [grip[0] - gripOf(whose).knuckles * 3, grip[1] - 12],
  size: raised ? 1.3 : 1,
});
export const sword = ({ dir, arms }: TailorView): TailoredLayers => {
  const raised = arms === "raised",
    front = raised ? RAISED : REST,
    held =
      dir === "left" ? PROFILE[arms] : dir === "up" ? mirrored(front) : front,
    arm = dir === "up" ? "armL" : "armR",
    whose = { dir, arm } as const;
  return {
    [arm]: closedOn(whose, pawOn(whose, held, raised), drawn(held, raised)),
  };
};
