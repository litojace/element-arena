import { CHAMPION_SKIN_BY_ID } from "../../../packages/shared/src/shop";
import { nextPacificDayAt } from "../../../packages/shared/src/raid-roster";
import { serverNow } from "./server-clock";
import { buttonIcon } from "./menu-icons";
import { cosmeticPicture } from "./cosmetic-picture";
import { petSvgById } from "./pets/pet-art";
import { skinThumbnail, thumbSlot } from "./skin-thumbnails";
import { t } from "./i18n";

/**
 * Coin amounts, the coin pill, the daily countdown and item
 * pictures: small pieces the HUD, Missions, Journey and the fitting room
 * (screens/fitting-room-view.ts) share.
 */
export const coins = (n: number) => n.toLocaleString("en-US");
/** Short form for the fixed-size top bar pills: 99,999 · 100K · 1.25M · 10M. */
export function compactCoins(n: number) {
  if (n < 100_000) return coins(n);
  if (n < 1_000_000) return `${Math.floor(n / 1000)}K`;
  return `${(n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, "")}M`;
}
/** The coin balance chip (header and Shop). */
export function coinChip(
  balance: number | null | undefined,
  id = "",
  unlimited = false,
  compact = false,
  after = "",
) {
  return `<span class="coin-chip pill"${id ? ` id="${id}"` : ""}>${unlimited ? `<span class="sr-only">${t("progress.coinChip.unlimited")} </span>` : ""}${buttonIcon("coin")}<b${unlimited ? ` aria-hidden="true" title="${t("progress.coinChip.title")}"` : ""}>${unlimited ? "∞" : balance == null ? "—" : compact ? compactCoins(balance) : coins(balance)}</b><span class="sr-only"> ${t("progress.coinChip.coins")}</span>${after}</span>`;
}
/**
 * "7 h 24 min" until the next Pacific midnight, when Today's Picks (and
 * missions and the Daily Spark) change. Counted on the server's clock.
 */
export function picksCountdown(now = serverNow()) {
  const minutes = Math.max(
    1,
    Math.round((nextPacificDayAt(new Date(now)) - now) / 60_000),
  );
  const h = Math.floor(minutes / 60),
    m = minutes % 60;
  return h ? t("progress.time.hm", { h, m }) : t("progress.time.m", { m });
}
/**
 * A longer countdown in the player's language: "28 d 6 h", "7 h 12 min"
 * or "5 min" (never less than a minute). The same as ui/countdown.ts's
 * countdownText.
 */
export { countdownText as countdownWords } from "./ui/countdown";

/**
 * A small picture of the actual item; only skins show a fighter, and a pet
 * skin shows its pet. Nothing for an id this build doesn't know. `scope`
 * keeps the art's gradient ids apart where a page draws an item twice.
 */
export function itemPicture(id: string, scope: string, stage = 1, stars = 0) {
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin)
    return skinThumbnail(id, skin.champion, stage, thumbSlot(scope, id));
  return (
    petSvgById(id, { scope: `${scope}-${id}`, className: "item-pet" }) ||
    cosmeticPicture(id, stars)
  );
}
