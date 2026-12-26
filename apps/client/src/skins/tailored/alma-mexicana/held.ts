import { group, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { heldUp } from "../../free-paw";
import { slungProp } from "../../modern-designs";
import type { Kit, TailoredLayers, TailorView } from "../types";

/**
 * Something carried upright in the paw that never casts: behind the arm, clear
 * of the cheek, and it stays as it is held while the other paw strikes.
 */
export const heldAside =
  (name: string, drawn: (k: Kit, dir: RedesignView) => string) =>
  ({ armsDir, arms }: TailorView): TailoredLayers =>
    arms === "raised"
      ? {}
      : {
          // The same paw from behind, where it is on the viewer's right.
          [armsDir === "up" ? "armR" : "armL"]: {
            under: (k: Kit) => heldUp(slungProp(name, drawn(k, armsDir))),
          },
        };
/** Where a stick stands: its lower end, and the end it points to. */
export interface Stick {
  foot: Pt;
  top: Pt;
}
export const ASIDE: Record<RedesignView, Stick> = {
  down: { foot: [62, 160], top: [24, 76] },
  left: { foot: [62, 160], top: [14, 82] },
  up: { foot: [138, 160], top: [176, 76] },
};
/** Art drawn upright from (0, 0) up, stood on that stick; `long`: its length. */
export const stood = (
  { foot: [x, y], top: [tx, ty] }: Stick,
  drawn: (long: number) => string,
) =>
  group(
    drawn(Math.hypot(tx - x, ty - y)),
    `translate(${x} ${y}) rotate(${((Math.atan2(tx - x, y - ty) * 180) / Math.PI).toFixed(1)})`,
  );
