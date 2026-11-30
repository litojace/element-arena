import type { CharacterId } from "@arena/shared";
import {
  RAID_BOSSES,
  RAID_REWARDS,
  type RaidProgress,
  type RaidReward,
  type RaidSlot,
} from "../../../packages/shared/src/raid";
import { itemPicture } from "./shop-ui";
import { tierChip } from "./tier-chip";
import { iconLabel } from "./menu-icons";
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

const SLOT_LABEL: Record<string, string> = {
  title: "Title",
  skin: "Colors",
  frame: "Portrait frame",
  aura: "Aura",
  entrance: "Entrance",
  victory: "Victory pose",
};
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
  slot: RaidSlot | "title";
  name: string;
  /** Where it came from: "Cragmuff · Clear 3 times", "Level 10 reward". */
  source: string;
  color?: string;
}
/** A raid reward as the reveal shows it: its boss and its goal. */
export function raidRevealItem(r: RaidReward): RevealItem {
  const boss = r.boss ? RAID_BOSSES[r.boss] : undefined;
  return {
    id: r.id,
    slot: r.slot,
    name: r.name,
    source: `${boss ? boss.name : "Boss raids"} · ${r.goal}`,
    color: boss?.color,
  };
}
const asReveal = (r: RaidReward | RevealItem): RevealItem =>
  "rule" in r ? raidRevealItem(r) : r;

export function rewardCard(
  item: RaidReward | RevealItem,
  champion: CharacterId,
) {
  const r = asReveal(item);
  const art =
    r.slot === "title"
      ? `<span class="reveal-title-art">${escape(r.name)}</span>`
      : itemPicture(r.id, champion, `reveal-${r.id}`);
  return `<div class="reveal-card" data-slot="${r.slot}" style="--reveal:${r.color ?? "#ffd76a"}"><div class="reveal-face reveal-back" aria-hidden="true"><span>?</span></div><div class="reveal-face reveal-front"><span class="reveal-slot">${SLOT_LABEL[r.slot] ?? r.slot}</span>${r.slot === "title" ? "" : tierChip(r.id)}<span class="reveal-art">${art}</span><b class="reveal-name">${escape(r.name)}</b><small class="reveal-source">${escape(r.source)}</small></div></div>`;
}

/**
 * Show the new rewards one card at a time, the way games hand over what you
 * won: the item big, what it is and where it came from, then Equip now
 * beside Later. Resolves when dismissed. With `wear`, an appearance reward
 * offers Equip now (titles are worn from the profile). Raid rewards, and any
 * other cosmetic (RevealItem), use the same card.
 */
export function showRewardReveal(
  items: (RaidReward | RevealItem)[],
  champion: CharacterId,
  host: HTMLElement = document.body,
  wear?: (reward: RevealItem) => Promise<void>,
) {
  const rewards = items.map(asReveal);
  if (!rewards.length) return Promise.resolve();
  document.getElementById("reward-reveal")?.remove();
  const root = document.createElement("div");
  root.id = "reward-reveal";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "New reward unlocked");
  host.append(root);
  let index = 0;
  return new Promise<void>((resolve) => {
    const show = () => {
      const r = rewards[index];
      const last = index === rewards.length - 1;
      const wearable = !!wear && r.slot !== "title";
      root.innerHTML = `<div class="reveal-stage"><p class="reveal-eyebrow">New reward unlocked${rewards.length > 1 ? ` · ${index + 1} of ${rewards.length}` : ""}</p>${rewardCard(r, champion)}<div class="reveal-actions">${wearable ? `<button type="button" class="primary reveal-wear">${iconLabel("wardrobe", "Equip now")}</button>` : ""}<button type="button" class="${wearable ? "secondary" : "primary"} reveal-next">${last ? (wearable ? "Later" : "Awesome!") : "Next reward"}</button></div><p class="reveal-hint" role="status">${r.slot === "title" ? "Equip it from your profile." : wearable ? "Or equip it later in the Wardrobe." : "Equip it in the Wardrobe."}</p></div>`;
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
          wearButton.textContent = "Equipping…";
          try {
            await wear(r);
            wearButton.textContent = "Equipped ✓";
            hint.textContent = "Equipped: it shows on all your fighters.";
            button.textContent = last ? "Awesome!" : "Next reward";
            button.className = "primary reveal-next";
            button.focus({ preventScroll: true });
          } catch {
            wearButton.disabled = false;
            wearButton.textContent = "Equip now";
            hint.textContent =
              "Couldn't equip it right now. Try again, or use the Wardrobe.";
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
