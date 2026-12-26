import { group, line, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { heldUp } from "../../free-paw";
import { slungProp } from "../../modern-designs";
import { closedOn, gripOf, type ClosedPaw, type HandOf } from "../closed-paw";
import type { Kit, TailoredLayers, TailorView } from "../types";

/** Where a stick stands: its lower end, and the end it points to. */
export interface Stick {
  foot: Pt;
  top: Pt;
}
/** Art drawn upright from (0, 0) up, stood on that stick; `long`: its length. */
export const stood = (
  { foot: [x, y], top: [tx, ty] }: Stick,
  drawn: (long: number) => string,
) =>
  group(
    drawn(Math.hypot(tx - x, ty - y)),
    `translate(${x} ${y}) rotate(${leanOf({ foot: [x, y], top: [tx, ty] }).toFixed(1)})`,
  );
/** Its lean from upright, in degrees. */
export const leanOf = ({ foot: [x, y], top: [tx, ty] }: Stick) =>
  (Math.atan2(tx - x, y - ty) * 180) / Math.PI;

/** Something in a fist: where it is closed, and the wrist under the cuff. */
interface Grip {
  at: Pt;
  wrist: Pt;
}
type Paw = Pick<ClosedPaw, "fur" | "claws" | "size">;
/**
 * In the paw that never casts, which is on the viewer's right from behind. It
 * is gone in a raised paw: held as at rest it would hang upside down.
 */
const inFreePaw = (
  { dir, armsDir, arms }: TailorView,
  layer: (armsDir: RedesignView, whose: HandOf) => TailoredLayers["armL"],
): TailoredLayers => {
  if (arms === "raised") return {};
  const arm = armsDir === "up" ? "armR" : "armL";
  return { [arm]: layer(armsDir, { dir, arm }) };
};
const drawnAs =
  (
    name: string,
    drawn: (k: Kit, dir: RedesignView) => string,
    dir: RedesignView,
  ) =>
  (k: Kit) =>
    heldUp(slungProp(name, drawn(k, dir)));

/** A stick in the fist, both its ends past it, clear of the cheek. */
export type HeldStick = Stick & Grip;
export const ASIDE: Record<RedesignView, HeldStick> = {
  down: { foot: [59.6, 164], top: [24, 76], at: [54, 150], wrist: [63, 139] },
  left: { foot: [66, 160], top: [14, 82], at: [58, 148], wrist: [70, 138] },
  up: { foot: [140.4, 164], top: [176, 76], at: [146, 150], wrist: [137, 139] },
};
export const stickInPaw =
  (
    name: string,
    paw: Paw,
    drawn: (k: Kit, long: number) => string,
    sticks = ASIDE,
  ) =>
  (view: TailorView) =>
    inFreePaw(view, (dir, whose) => {
      const stick = sticks[dir];
      return closedOn(
        whose,
        {
          ...paw,
          at: stick.at,
          wrist: stick.wrist,
          lean: leanOf(stick),
        },
        drawnAs(name, (k) => stood(stick, (long) => drawn(k, long)), dir),
      );
    });

/** The knuckles of a fist closed over a handle: its top, under no sleeve. */
const knuckleLine = ([x, y]: Pt, { fur, size = 1 }: Paw) =>
  group(
    line("M-6 -4.8Q-6 -8 0 -8.6Q6 -8 6 -4.8", fur.ink, 1.9),
    `translate(${x} ${y}) scale(${size})`,
  );
/** Something hung by its handle, drawn from (0, 0) where the handle is held. */
export const hungFromPaw =
  (
    name: string,
    paw: Paw,
    drawn: (k: Kit) => string,
    grips: Record<RedesignView, Grip>,
  ) =>
  (view: TailorView) =>
    inFreePaw(view, (dir, whose) => {
      const { at, wrist } = grips[dir];
      const fist = closedOn(
        whose,
        // Across the handle, the knuckles on top.
        { ...paw, at, wrist, lean: -90 * gripOf(whose).knuckles },
        drawnAs(
          name,
          (k) => group(drawn(k), `translate(${at.join(" ")})`),
          dir,
        ),
      );
      const { over } = fist;
      // From behind the hand's own line is there: its fingers are out of sight.
      return over
        ? { ...fist, over: (k) => over(k) + knuckleLine(at, paw) }
        : fist;
    });
