/**
 * The fitting room's own Shop | Wardrobe tabs, down its left side (owner,
 * 17 Dec: the Plaza's coins open the Shop, and its Wardrobe tab sits on the
 * left, so you change outfits and pets without leaving the Plaza).
 *
 * In the Lobby the rail beside the screen already holds Shop and Wardrobe
 * (lobby-screen.ts RAIL), so the screen shows these only where no rail
 * stands beside it: over the Plaza (FitView.places). Same icons and words
 * as the rail, so a player learns them once; the place you are in is lit
 * cream, as the rail's is (themes/poster/fit-places.css).
 *
 * Markup only: screens/fitting-room.ts handles a tap (data-fit-place).
 */
import { menuIcon } from "../menu-icons";
import { t } from "../i18n";
import { esc } from "../ui/components";

/** The Shop, or the Wardrobe (its Outfit and My Pets tabs). */
export type FitPlace = "shop" | "wardrobe";

const PLACES: [FitPlace, Parameters<typeof menuIcon>[0], string][] = [
  ["shop", "shop", t("fighters.shop")],
  ["wardrobe", "wardrobe", t("fighters.wardrobe")],
];

/** The two tabs, the one for `here` lit (aria-current); `news`: the
 * Wardrobe's quiet NEW mark (new-marks/marks.ts), on its icon; `sale`: the
 * Shop's sale mark (new-marks/sale-mark.ts), after its word. */
export function fitPlacesMarkup(here: FitPlace, news = "", sale = "") {
  return `<nav class="fit-places" aria-label="${esc(t("fighters.places.label"))}">${PLACES.map(
    ([id, icon, label]) =>
      `<button type="button" data-fit-place="${id}"${id === here ? ' aria-current="page"' : ""}><i class="fit-place-icon">${menuIcon(icon)}${id === "wardrobe" ? news : ""}</i><span>${esc(label)}</span>${id === "shop" ? sale : ""}</button>`,
  ).join("")}</nav>`;
}
