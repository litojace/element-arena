import type { CharacterId } from "@arena/shared";
import {
  RAID_BOSSES,
  RAID_REWARDS,
  type RaidProgress,
  type RaidReward,
  type RaidSlot,
} from "../../../packages/shared/src/raid";
import { itemPicture } from "./shop-ui";
import { tierChip, titleTierChip } from "./tier-chip";
import { titleColorOf } from "./title-colors";
import { titleTag } from "./title-tag";
import { iconLabel, menuIcon } from "./menu-icons";
import { t, type MessageKey } from "./i18n";
import { bossName, rewardGoal, rewardName } from "./raid-words";
import "./reward-reveal.css";

/**
 * "You unlocked something": a card that flips over when a raid clear earns
 * new rewards. Which rewards a player has already seen is remembered per
 * account in this browser; the first time we see an account we only record
 * its rewards (no flood of old unlocks), so only real new ones are revealed.
 */
const KEY = (account: string) => `ea-seen-rewards:${account}`;
function read(account: string): Set<string> | undefined {
  try {
    const raw = localStorage.getItem(KEY(account));
    return raw ? new Set(JSON.parse(raw) as string[]) : undefined;
  } catch {
    return undefined;
  }
}
function write(account: string, ids: Iterable<string>) {
  try {
    localStorage.setItem(KEY(account), JSON.stringify([...ids]));
  } catch {
    /* Optional: without storage the reveal simply does not repeat-guard. */
  }
}
function earnedIds(p: RaidProgress) {
  return new Set([...(p.earned ?? []), ...(p.cosmetics ?? [])]);
}
/** Remember what this account has, without revealing it (sign-in, hub). */
export function noteSeenRewards(account: string | undefined, p: RaidProgress) {
  if (!account) return;
  const seen = read(account) ?? new Set<string>();
  for (const id of earnedIds(p)) seen.add(id);
  write(account, seen);
}
/** Rewards earned since this account last looked; marks them seen. */
export function takeNewRewards(
  account: string | undefined,
  p: RaidProgress,
): RaidReward[] {
  if (!account) return [];
  const seen = read(account);
  const earned = earnedIds(p);
  write(account, new Set([...(seen ?? []), ...earned]));
  if (!seen) return [];
  return RAID_REWARDS.filter((r) => earned.has(r.id) && !seen.has(r.id));
}

const SLOT_LABEL: Record<string, MessageKey> = {
  title: "results.slot.title",
  frame: "results.slot.frame",
  aura: "results.slot.aura",
  entrance: "results.slot.entrance",
  victory: "results.slot.victory",
  coins: "results.slot.coins",
  shards: "results.slot.shards",
  "pet-look": "results.slot.pet-look",
};
/** A slot's name ("Portrait frame") in the player's language. */
const slotLabel = (slot: string) =>
  SLOT_LABEL[slot] ? t(SLOT_LABEL[slot]) : slot;
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

/**
 * Anything the reveal can show: a raid reward, or a cosmetic won another
 * way (the daily gift's day 7, a level milestone, a season tier), with where
 * it came from in words and its colour.
 */
export interface RevealItem {
  id: string;
  /** "coins" and "shards": an amount handed over with cosmetics (a pack,
   *  a gift from the team), never worn. */
  slot: RaidSlot | "title" | "coins" | "shards" | "pet-look";
  name: string;
  /** Where it came from: "Cragmuff · Clear 3 times", "Level 10 reward". */
  source: string;
  color?: string;
  /** A title's English name (its tier and colour go by it; `name` is the
   *  player's language). */
  title?: string;
  /** A picture of its own instead of the item's (markup): the Founder
   *  frame round your portrait, your fighter on the aura. */
  art?: string;
  /** Why it can't go on yet: said in place of Equip now. */
  cantWear?: string;
}
/** A raid reward as the reveal shows it: its boss and its goal. */
export function raidRevealItem(r: RaidReward): RevealItem {
  const boss = r.boss ? RAID_BOSSES[r.boss] : undefined;
  return {
    id: r.id,
    slot: r.slot,
    name: rewardName(r),
    source: `${boss ? bossName(boss.id) : t("results.reveal.bossRaids")} · ${rewardGoal(r)}`,
    color: boss?.color,
    title: r.slot === "title" ? r.name : undefined,
  };
}
export const asReveal = (r: RaidReward | RevealItem): RevealItem =>
  "rule" in r ? raidRevealItem(r) : r;
/** Whether Equip now can put it on a fighter (titles go on from the
 *  profile; coins and shards aren't worn). */
export const wearableSlot = (slot: RevealItem["slot"]): slot is RaidSlot =>
  slot !== "title" &&
  slot !== "coins" &&
  slot !== "shards" &&
  slot !== "pet-look";

/** A card's picture: a title in its lettering, coins, or the item. */
function cardArt(r: RevealItem, champion: CharacterId) {
  if (r.art) return r.art;
  if (r.slot === "title")
    // In its tier's look, as it will show on you (title-tag.ts).
    return `<span class="reveal-title-art">${titleTag(r.title ?? r.name, titleColorOf(r.title ?? r.name), { wrap: true })}</span>`;
  if (r.slot === "coins")
    return `<span class="reveal-coin-art">${menuIcon("coin")}</span>`;
  // Void Shards: the shop's violet gem (components.ts shardPrice), big.
  if (r.slot === "shards")
    return `<span class="reveal-coin-art reveal-shard-art"><i class="ui-shard" aria-hidden="true"></i></span>`;
  return itemPicture(r.id, `reveal-${r.id}`);
}

export function rewardCard(
  item: RaidReward | RevealItem,
  champion: CharacterId,
) {
  const r = asReveal(item);
  // Its rarity: an item's, or a title's tier (none for coins).
  const chip =
    wearableSlot(r.slot) || r.slot === "pet-look"
      ? tierChip(r.id)
      : r.slot === "title"
        ? titleTierChip(r.title ?? r.name)
        : "";
  const source = r.source
    ? `<small class="reveal-source">${escape(r.source)}</small>`
    : "";
  // A title's card takes the title's own color unless told another.
  const color =
    r.color ?? (r.slot === "title" ? titleColorOf(r.title ?? r.name) : null);
  return `<div class="reveal-card" data-slot="${r.slot}" style="--reveal:${color ?? "#ffd76a"}"><div class="reveal-face reveal-back" aria-hidden="true"><span>?</span></div><div class="reveal-face reveal-front"><span class="reveal-slot">${escape(slotLabel(r.slot))}</span>${chip}<span class="reveal-art">${cardArt(r, champion)}</span><b class="reveal-name">${escape(r.name)}</b>${source}</div></div>`;
}

/**
 * Show the new rewards one card at a time, the way games hand over what you
 * won: the item big, what it is and where it came from, then Equip now
 * beside Later. Resolves when dismissed. With `wear`, an appearance reward
 * offers Equip now (titles are worn from the profile). Raid rewards, and any
 * other cosmetic (RevealItem), use the same card.
 */
let dismissed: (() => void) | undefined;
export function showRewardReveal(
  items: (RaidReward | RevealItem)[],
  champion: CharacterId,
  host: HTMLElement = document.body,
  wear?: (reward: RevealItem) => Promise<void>,
) {
  const rewards = items.map(asReveal);
  if (!rewards.length) return Promise.resolve();
  // A new reveal takes the open one's place; that one is over.
  document.getElementById("reward-reveal")?.remove();
  dismissed?.();
  const root = document.createElement("div");
  root.id = "reward-reveal";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", t("results.reveal.aria"));
  host.append(root);
  let index = 0;
  return new Promise<void>((resolve) => {
    dismissed = resolve;
    const show = () => {
      const r = rewards[index];
      const last = index === rewards.length - 1;
      const wearable =
        !!wear &&
        !r.cantWear &&
        (wearableSlot(r.slot) || r.slot === "pet-look");
      const eyebrow =
        rewards.length > 1
          ? t("results.reveal.count", { i: index + 1, n: rewards.length })
          : t("results.reveal.aria");
      const next = last
        ? wearable
          ? t("results.reveal.later")
          : t("results.reveal.awesome")
        : t("results.reveal.next");
      // Coins and Void Shards are spent, not worn: no Wardrobe hint.
      const hint =
        r.cantWear ??
        (r.slot === "title"
          ? t("results.reveal.hint.title")
          : r.slot === "coins" || r.slot === "shards"
            ? ""
            : wearable
              ? t("results.reveal.hint.later")
              : t("results.reveal.hint.wardrobe"));
      root.innerHTML = `<div class="reveal-stage"><p class="reveal-eyebrow">${escape(eyebrow)}</p>${rewardCard(r, champion)}<div class="reveal-actions">${wearable ? `<button type="button" class="primary reveal-wear">${iconLabel("wardrobe", escape(t("results.reveal.equip")))}</button>` : ""}<button type="button" class="${wearable ? "secondary" : "primary"} reveal-next">${escape(next)}</button></div><p class="reveal-hint" role="status">${escape(hint)}</p></div>`;
      // Flip on the next frame so the turn animates.
      requestAnimationFrame(() =>
        root.querySelector(".reveal-card")?.classList.add("is-flipped"),
      );
      const button = root.querySelector<HTMLButtonElement>(".reveal-next")!;
      const wearButton = root.querySelector<HTMLButtonElement>(".reveal-wear");
      (wearButton ?? button).focus({ preventScroll: true });
      if (wearButton && wear)
        wearButton.onclick = async () => {
          const hint = root.querySelector(".reveal-hint")!;
          wearButton.disabled = true;
          wearButton.textContent = t("results.reveal.equipping");
          try {
            await wear(r);
            wearButton.textContent = t("results.reveal.equipped");
            hint.textContent = t("results.reveal.equippedHint");
            button.textContent = last
              ? t("results.reveal.awesome")
              : t("results.reveal.next");
            button.className = "primary reveal-next";
            button.focus({ preventScroll: true });
          } catch {
            wearButton.disabled = false;
            wearButton.textContent = t("results.reveal.equip");
            hint.textContent = t("results.reveal.failed");
          }
        };
      button.onclick = () => {
        if (last) {
          root.remove();
          resolve();
        } else {
          index++;
          show();
        }
      };
    };
    show();
  });
}

let queue: Promise<void> = Promise.resolve();
/**
 * showRewardReveal, after any other queued reveal is dismissed: one win can
 * bring a boss's rewards and a party's, each on its own answer from the
 * server.
 */
export function queueRewardReveal(
  ...args: Parameters<typeof showRewardReveal>
) {
  queue = queue.then(() => showRewardReveal(...args));
  return queue;
}
