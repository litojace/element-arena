import type { BodyLayer, BodyPaint, BodyView } from "../../pets/pet-bodies";
import type { PetDesign, PetWorn } from "../registry";
import { dress, type WornLayer, type WornParts } from "../worn/worn";

/**
 * One skin designed whole for a 2.0 body (docs/pets-2-0-looks.md): what it
 * draws anew of the body itself, what is painted on it, and what it wears.
 * Each look has its own file in this folder, by species; `index.ts` there
 * lists them by skin id. It takes the place of the skin's accessory, motif
 * and Legendary or Mythical pieces, which stay version 1's.
 */
export interface Look extends WornParts {
  /** Body parts drawn anew, in place of the body's own ("" leaves one out). */
  instead?: Partial<Record<BodyLayer, string>>;
  /**
   * A hat on a joint of its own (`hatAt`): it rides the head, and stays in
   * sight when a Shellkin draws its head in or a Quillpup curls up.
   */
  hat?: string;
  /** What it asks of the body as it is drawn. */
  body?: Partial<PetWorn>;
}
export type LookDraw = (p: BodyPaint, view: BodyView) => Look;
export interface SkinLook {
  draw: LookDraw;
  /** Its pieces that its head carries (the rest ride its body). */
  rides?: Partial<Record<"back" | "front" | "top", "head">>;
  /** Where its `hat` sits in each view that shows it. */
  hatAt?: Partial<Record<BodyView, readonly [number, number]>>;
  /** What its `top` piece turns about, in place of version 1's (pet-rig.ts). */
  pivot?: Readonly<Record<BodyView, readonly [number, number]>>;
}
/** By skin id. */
export type Looks = Partial<Record<string, SkinLook>>;

export function lookLayers(
  design: PetDesign,
  look: SkinLook,
  p: BodyPaint,
  view: BodyView,
): [BodyLayer | WornLayer | "hat", string][] {
  const { instead = {}, body, hat, ...worn } = look.draw(p, view);
  const parts: [BodyLayer | "hat", string][] = design
    .draw(p, view, { hat: false, ...body })
    .map(([name, svg]) => [name, instead[name] ?? svg]);
  if (hat) {
    const eyes = parts.findIndex(([name]) => name === "eyes");
    if (eyes < 0) throw new Error(`hat: no eyes to sit over from the ${view}`);
    parts.splice(eyes + 1, 0, ["hat", hat]);
  }
  return dress(parts, worn).filter(([, svg]) => svg);
}
