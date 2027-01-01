import type { CharacterId } from "@arena/shared";
import { t } from "../i18n";
import { iconLabel } from "../menu-icons";
import { rewardCard, wearableSlot, type RevealItem } from "../reward-reveal";
import { esc } from "../ui/components";

/**
 * A pack handed over at once (the Founder pack: iap/founder-celebration.ts;
 * the coins it gained since: iap/founder-gift.ts):
 * the reward reveal's cards (reward-reveal.ts, the same look and motion),
 * all of them in a row, turning over one after another, under a heading and
 * a line. Equip all puts every wearable piece on in one tap; Later closes.
 * Resolves when dismissed.
 */
export interface RewardPack {
  heading: string;
  line: string;
  items: RevealItem[];
  champion: CharacterId;
  /** Put on every wearable piece; rejects when the server refuses. */
  wearAll?: () => Promise<void>;
  host?: HTMLElement;
}

/** Coins alone: spent, not worn, and no rarity. */
const coinsOnly = (pack: RewardPack) =>
  pack.items.every((i) => i.slot === "coins");

/** The pack's markup: heading, line, cards, buttons and the hint. */
function packMarkup(pack: RewardPack, wearable: boolean) {
  const cards = pack.items
    .map(
      (item, i) =>
        `<div class="reveal-slot-cell" style="--i:${i}">${rewardCard(item, pack.champion)}</div>`,
    )
    .join("");
  const wear = wearable
    ? `<button type="button" class="primary reveal-wear">${iconLabel("wardrobe", esc(t("results.pack.equipAll")))}</button>`
    : "";
  const later = `<button type="button" class="${wearable ? "secondary" : "primary"} reveal-next">${esc(t(wearable ? "results.reveal.later" : "results.reveal.awesome"))}</button>`;
  const words = wearable
    ? t("results.pack.hint")
    : t("results.reveal.hint.wardrobe");
  const hint = coinsOnly(pack)
    ? ""
    : `<p class="reveal-hint" role="status">${esc(words)}</p>`;
  return `<div class="reveal-stage reveal-pack"><h2 class="reveal-heading">${esc(pack.heading)}</h2><p class="reveal-line">${esc(pack.line)}</p><div class="reveal-row" style="--cards:${pack.items.length}">${cards}</div><div class="reveal-actions">${wear}${later}</div>${hint}</div>`;
}

export function showRewardPack(pack: RewardPack) {
  if (!pack.items.length) return Promise.resolve();
  document.getElementById("reward-reveal")?.remove();
  const root = document.createElement("div");
  root.id = "reward-reveal";
  root.className = coinsOnly(pack) ? "is-pack is-coins" : "is-pack";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", pack.heading);
  const wearable =
    !!pack.wearAll && pack.items.some((item) => wearableSlot(item.slot));
  root.innerHTML = packMarkup(pack, wearable);
  (pack.host ?? document.body).append(root);
  // Turn the cards over on the next frame, so the turn animates (each
  // waits its turn: reward-reveal.css, `--i`).
  requestAnimationFrame(() =>
    root
      .querySelectorAll(".reveal-card")
      .forEach((card) => card.classList.add("is-flipped")),
  );
  const next = root.querySelector<HTMLButtonElement>(".reveal-next")!;
  const wear = root.querySelector<HTMLButtonElement>(".reveal-wear");
  const hint = root.querySelector(".reveal-hint")!;
  (wear ?? next).focus({ preventScroll: true });
  return new Promise<void>((resolve) => {
    next.onclick = () => {
      root.remove();
      resolve();
    };
    if (!wear || !pack.wearAll) return;
    const wearAll = pack.wearAll;
    wear.onclick = async () => {
      wear.disabled = true;
      wear.textContent = t("results.reveal.equipping");
      try {
        await wearAll();
        wear.textContent = t("results.reveal.equipped");
        hint.textContent = t("results.pack.equippedHint");
        next.textContent = t("results.reveal.awesome");
        next.className = "primary reveal-next";
        next.focus({ preventScroll: true });
      } catch (error) {
        console.warn("reward pack: Equip all failed", error);
        wear.disabled = false;
        wear.innerHTML = iconLabel("wardrobe", esc(t("results.pack.equipAll")));
        hint.textContent = t("results.pack.failed");
      }
    };
  });
}
