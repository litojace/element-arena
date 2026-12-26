/**
 * What the Plaza never draws mirrored. It turns a fighter to its way by
 * mirroring its picture (plaza-view.ts drawnFace); a costume that isn't the
 * same both ways round stays as it is worn:
 *
 * - a football kit's back: its number would read backwards;
 * - a robe that crosses left over right (`ownRight`): mirrored, it crosses as
 *   the dead are dressed. From behind it stays too, so what a paw holds in
 *   front is in the same paw there. From the side it turns, with the right
 *   side's own front (plaza-rig-paint.ts), as in a match.
 */
import type { Facing } from "../animation/controller";
import type { SkinLook } from "../creature-design";
import { tailoredFor } from "../skins/tailored/preview";
import type { PlazaView } from "./plaza-view";

/** Whether this look's costume crosses over in front, one way only. */
export const crossesOver = (look: SkinLook | null | undefined) =>
  !!tailoredFor(look?.skin)?.ownRight;

const NONE: readonly PlazaView[] = [],
  NUMBERED: readonly PlazaView[] = ["up"],
  CROSSED: readonly PlazaView[] = ["down", "up"];
/** The views this look is never mirrored in. */
export const oneWayViews = (
  look: SkinLook | null | undefined,
): readonly PlazaView[] =>
  look?.kit ? NUMBERED : crossesOver(look) ? CROSSED : NONE;

/** The side a view's picture is drawn from for a fighter facing `face`: a
 *  robe's right one is its own, any other's is the left one mirrored. */
export const artSide = (
  look: SkinLook | null | undefined,
  view: PlazaView,
  face = -1,
): Facing =>
  view === "left" && face > 0 && crossesOver(look) ? "right" : view;
