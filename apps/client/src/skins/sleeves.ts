import type { CharacterId } from "@arena/shared";
import type { FashionCollection } from "../../../../packages/shared/src/shop";
import type { Palette } from "../creature-palette";
import { redesignOf, type Sleeve } from "../champion-redesign/registry";
import { APRON_CLOTH, armholeOf } from "./armholes";
import { SUIT_CLOTH } from "./dive-suit";
import { mixHex } from "../champion-markings";
import { outfitCloth, type ModernTheme } from "./modern-fashion";
import { luminance } from "./eye-depth";
import { jacketCloth, rareCloth, type RareCollection } from "./rare-fashion";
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

/** What differs from the cloth of the front, by collection and champion. */
const OWN: Partial<Record<`${ModernTheme}:${CharacterId}`, Partial<Sleeve>>> = {
  // A charcoal suit on a brown dragon: ember seams part its arm from both.
  "hero:cindrake": { trim: null, piping: "#ff8a3a" },
};

/** Below this a cloth is dark: lines and folds no longer part its pieces. */
const DARK = 0.13;
/** The same hue with more light on it, never grayer. */
const brighter = (cloth: string) =>
  `#${[1, 3, 5]
    .map((i) =>
      Math.min(255, Math.round(parseInt(cloth.slice(i, i + 2), 16) * 1.3))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
/** A dark sleeve is lighter than the front it lies on, so both read. */
const apart = (cloth: string) =>
  luminance(cloth) < DARK ? mixHex(brighter(cloth), "#ffffff", 0.08) : cloth;

/** A Rare robe's: a kimono's hang wide, the court's velvet is fitted. */
function rareSleeve(
  id: CharacterId,
  art: SkinArt | undefined,
  { dark: ink }: Palette,
): Sleeve | null {
  const worn = art?.accessories?.find((a) => a.startsWith("fashion-"));
  const collection = worn?.slice("fashion-".length) as RareCollection;
  const robe = rareCloth(collection, id);
  return (
    robe && {
      front: robe.cloth,
      seam: true,
      cloth: apart(robe.cloth),
      ink,
      trim: robe.trim,
      cut: collection === "moonlit-tea" ? "wide" : "fitted",
    }
  );
}

/** The collection of the garment worn, if it is one of modern-fashion.ts. */
const themeOf = (art: SkinArt | undefined) =>
  art?.accessories
    ?.find((a) => a.startsWith("modern-"))
    ?.slice("modern-".length) as ModernTheme | undefined;

const wears = (art: SkinArt | undefined, collection: FashionCollection) =>
  !!art?.accessories?.includes(`fashion-${collection}`);

/** The cloth a redesigned champion's bare arms come out of, if any. */
export function sleevelessCloth(
  id: CharacterId,
  art: SkinArt | undefined,
  palette: Palette,
): string | null {
  if (!redesignOf(id)) return null;
  if (wears(art, "abyssal-expedition")) return SUIT_CLOTH;
  if (wears(art, "wayfarer")) return jacketCloth(id);
  if (art?.accessories?.includes("apron")) return APRON_CLOTH;
  const theme = themeOf(art);
  if (!theme || armholeOf(theme, id) !== "bare") return null;
  return outfitCloth(theme, id, palette)?.cloth ?? null;
}

export function sleeveOf(
  id: CharacterId,
  art: SkinArt | undefined,
  palette: Palette,
): Sleeve | null {
  if (!redesignOf(id)) return null;
  const theme = themeOf(art);
  if (!theme) return rareSleeve(id, art, palette);
  const armhole = armholeOf(theme, id);
  if (armhole === "bare") return null;
  const front = outfitCloth(theme, id, palette);
  if (!front) return null;
  return {
    front: front.cloth,
    seam: armhole === "sewn",
    cloth: apart(front.cloth),
    ink: palette.dark,
    trim: front.trim ?? mixHex(front.cloth, "#ffffff", 0.3),
    cut: WIDE.has(theme) ? "wide" : "fitted",
    ...OWN[`${theme}:${id}`],
  };
}
