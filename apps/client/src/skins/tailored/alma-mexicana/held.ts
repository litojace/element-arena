import { group, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { heldUp } from "../../free-paw";
import { slungProp } from "../../modern-designs";
import {
  closedOn,
  hangingFrom,
  type ClosedPaw,
  type HandOf,
} from "../closed-paw";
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

/** The point of a stick nearest a place: a fist closes on its haft, never beside it. */
export const onStick = (
  { foot: [x, y], top: [tx, ty] }: Stick,
  [px, py]: Pt,
): Pt => {
  const dx = tx - x,
    dy = ty - y,
    part = ((px - x) * dx + (py - y) * dy) / (dx * dx + dy * dy);
  return [+(x + dx * part).toFixed(1), +(y + dy * part).toFixed(1)];
};

/** Something in a fist: where it is closed, and the wrist under the cuff. */
interface Grip {
  at: Pt;
  wrist: Pt;
}
type Paw = Pick<ClosedPaw, "fur" | "claws" | "crossed">;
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
  down: {
    foot: [66.6, 158.3],
    top: [31, 70.3],
    at: [61, 144.3],
    wrist: [68.5, 135],
  },
  left: {
    foot: [73.6, 151.4],
    top: [7.4, 85.1],
    at: [63.4, 141.2],
    wrist: [72, 134.4],
  },
  up: {
    foot: [133.4, 158.3],
    top: [169, 70.3],
    at: [139, 144.3],
    wrist: [131.5, 135],
  },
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
          at: onStick(stick, stick.at),
          wrist: stick.wrist,
          lean: leanOf(stick),
        },
        drawnAs(name, (k) => stood(stick, (long) => drawn(k, long)), dir),
      );
    });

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
      return closedOn(
        whose,
        // Across the handle, the knuckles on top.
        { ...paw, at, wrist, lean: hangingFrom(whose) },
        drawnAs(
          name,
          (k) => group(drawn(k), `translate(${at.join(" ")})`),
          dir,
        ),
      );
    });
