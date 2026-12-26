import { group } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { closedOn, type ClosedPaw } from "../../closed-paw";
import type { Kit, TailoredLayers, TailorView } from "../../types";

/** Both sides of a shield, drawn round (0, 0) where its bar is held. */
export interface Shield {
  face: (k: Kit) => string;
  inside: (k: Kit) => string;
}
const PLACE: Record<
  RedesignView,
  { at: [number, number]; wrist: [number, number]; wide: number }
> = {
  down: { at: [57, 143.5], wrist: [68.5, 135], wide: 0.96 },
  left: { at: [61, 143.5], wrist: [72, 134.4], wide: 0.72 },
  up: { at: [143, 143.5], wrist: [131.5, 135], wide: 0.96 },
};
/**
 * On the free paw, which is closed on the bar inside: from the front and in
 * profile the shield covers it, from behind the paw lies over the bar. It stays
 * upright, so a raised arm leaves it down.
 */
export const shieldOnBar =
  (
    name: string,
    paw: Pick<ClosedPaw, "fur" | "claws">,
    { face, inside }: Shield,
  ) =>
  ({ dir, armsDir, arms }: TailorView): TailoredLayers => {
    if (arms === "raised") return {};
    const { at, wrist, wide } = PLACE[dir];
    const placed = (art: string) =>
      heldUp(
        slungProp(
          name,
          group(art, `translate(${at.join(" ")}) scale(${wide} 1)`),
        ),
      );
    return armsDir === "up"
      ? {
          armR: closedOn(
            { dir, arm: "armR" },
            { ...paw, at, wrist, lean: 0 },
            (k) => placed(inside(k)),
          ),
        }
      : { armL: { keep: "", over: (k) => placed(face(k)) } };
  };
