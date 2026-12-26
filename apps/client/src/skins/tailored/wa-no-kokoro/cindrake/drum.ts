import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { closedOn, type ClosedPaw, type HandOf } from "../../closed-paw";
import { bachi, shimeDaiko, type Drum } from "../../props/shime-daiko";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { COAT, INK, RED } from "./cloth";

/**
 * The drum before the belly, on a strap over the left shoulder, and a stick in
 * each paw.
 */
const DRUM: Record<"down" | "left", Drum> = {
  down: { at: [100, 147], wide: 19, deep: 5.4, tall: 13 },
  left: { at: [70, 147], wide: 14.6, deep: 5, tall: 13 },
};
const STRAP: Record<RedesignView, readonly Pt[]> = {
  down: [
    [83, 151],
    [96, 134],
    [117, 109],
  ],
  left: [
    [82, 151],
    [96, 134],
    [107, 109],
  ],
  // Down to the right hip from the left shoulder, which is on the viewer's left.
  up: [
    [82, 109],
    [100, 131],
    [129, 151],
  ],
};
const strap = (dir: RedesignView) => {
  const d = smooth(STRAP[dir], false);
  return (
    line(d, INK, 6.6) + line(d, RED.base, 4.2) + line(d, RED.light, 1, 0.7)
  );
};
export const drum = (k: Kit, dir: RedesignView) =>
  strap(dir) +
  (dir === "up" ? "" : slungProp("drum", shimeDaiko(k, INK, DRUM[dir])));

// -------------------------------------------------------------------- Sticks
interface Stick {
  butt: Pt;
  tip: Pt;
  wrist: Pt;
}
/** From the front clear of the coat, which lies over the arms; in profile over the skin. */
const REST: Record<"front" | "near" | "far", Stick> = {
  front: { butt: [133, 162], tip: [153, 129], wrist: [134.6, 137] },
  near: { butt: [109, 157], tip: [73, 137], wrist: [104.4, 135] },
  far: { butt: [81, 158], tip: [50, 137], wrist: [76.4, 139] },
};
/** A raised arm is drawn hanging: the rig turns it out, and the stick up. */
const RAISED: Record<"front" | "near", Stick> = {
  front: { butt: [112, 154], tip: [152, 148], wrist: [122, 134] },
  near: { butt: [101, 145], tip: [70, 175], wrist: [97, 133] },
};
const other = ({ butt, tip, wrist }: Stick): Stick => ({
  butt: [200 - butt[0], butt[1]],
  tip: [200 - tip[0], tip[1]],
  wrist: [200 - wrist[0], wrist[1]],
});
const GRIP = 0.27;
const inPaw = (
  whose: HandOf,
  { butt: [ax, ay], tip: [bx, by], wrist }: Stick,
  size = 0.95,
) => {
  const paw: ClosedPaw = {
    fur: COAT,
    at: [
      +(ax + (bx - ax) * GRIP).toFixed(1),
      +(ay + (by - ay) * GRIP).toFixed(1),
    ],
    lean: +((Math.atan2(by - ay, bx - ax) * 180) / Math.PI + 90).toFixed(1),
    wrist,
    size,
  };
  return closedOn(whose, paw, () => bachi([ax, ay], [bx, by]));
};
export const sticks = ({ dir, arms }: TailorView): TailoredLayers => {
  const up = arms === "raised",
    size = up ? 1.2 : 0.95;
  if (dir === "left")
    return {
      armR: inPaw({ dir, arm: "armR" }, up ? RAISED.near : REST.near, size),
      ...(!up && { armL: inPaw({ dir, arm: "armL" }, REST.far, size) }),
    };
  const stick = up ? RAISED.front : REST.front;
  return {
    armR: inPaw({ dir, arm: "armR" }, stick, size),
    armL: inPaw({ dir, arm: "armL" }, other(stick), size),
  };
};
