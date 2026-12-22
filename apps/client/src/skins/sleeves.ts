import type { CharacterId } from "@arena/shared";
import type { Palette } from "../creature-palette";
import { redesignOf, type Sleeve } from "../champion-redesign/registry";
import { mixHex } from "../champion-markings";
import { outfitCloth, type ModernTheme } from "./modern-fashion";
import type { SkinArt } from "./skin-art";

/**
 * The sleeves a costume gives a redesigned champion. Its paws lie folded on
 * the belly, over the garment, so an outfit that has sleeves shows them: in
 * the cloth of its front, with a cuff in its trim. Today's bodies wear none.
 */

/** Collections whose sleeves hang wide: kimono, hanbok, hanfu. */
const WIDE: ReadonlySet<ModernTheme> = new Set<ModernTheme>([
  "wa",
  "han",
  "hua",
]);

/** What differs from the cloth of the front, by collection and champion; null: a vest. */
const OWN: Partial<
  Record<`${ModernTheme}:${CharacterId}`, Partial<Sleeve> | null>
> = {
  // A wrestler's bare arms.
  "mex:coilemur": null,
};

export function sleeveOf(
  id: CharacterId,
  art: SkinArt | undefined,
  palette: Palette,
): Sleeve | null {
  if (!redesignOf(id)) return null;
  const worn = art?.accessories?.find((a) => a.startsWith("modern-"));
  if (!worn) return null;
  const theme = worn.slice("modern-".length) as ModernTheme;
  const own = OWN[`${theme}:${id}`];
  if (own === null) return null;
  const front = outfitCloth(theme, id, palette);
  if (!front) return null;
  return {
    cloth: front.cloth,
    trim: front.trim ?? mixHex(front.cloth, "#ffffff", 0.3),
    cut: WIDE.has(theme) ? "wide" : "fitted",
    ...own,
  };
}
