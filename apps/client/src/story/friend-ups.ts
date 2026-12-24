/**
 * The friendships a won stage raised, on its results sheet
 * (story-results.ts): one line a champion, its hearts now and the Void
 * Shards the third paid. Read from what the database says it paid
 * (friendship.ts, friendRef), never worked out here.
 */
import {
  CHARACTERS,
  type CharacterId,
} from "../../../../packages/shared/src/index";
import { friendOfRef } from "../../../../packages/shared/src/story/friendship";
import type { StoryPayout } from "../../../../packages/shared/src/story/rewards";
import { t } from "../i18n";
import { esc, shardPrice } from "../ui/components";
import {
  friendColor,
  friendFace,
  friendHeartsMarkup,
  knownChampion,
} from "./friend-hearts";

/** One champion's rise: the highest level paid now, and its shards. */
export interface FriendUp {
  champion: CharacterId;
  level: number;
  shards: number;
}

export function friendUps(paid: readonly StoryPayout[]): FriendUp[] {
  const ups = new Map<CharacterId, FriendUp>();
  for (const payout of paid) {
    const friend = friendOfRef(payout.ref);
    const champion = friend && knownChampion(friend.champion);
    if (!champion) continue;
    const before = ups.get(champion);
    ups.set(champion, {
      champion,
      level: Math.max(before?.level ?? 0, friend.level),
      shards: (before?.shards ?? 0) + payout.shards,
    });
  }
  return [...ups.values()];
}

export function friendUpsMarkup(paid: readonly StoryPayout[]) {
  const rows = friendUps(paid).map(
    ({ champion, level, shards }) =>
      `<li style="${friendColor(champion)}">${friendFace(champion, "story-friend")}<span class="friend-name">${esc(CHARACTERS[champion].name)}</span>${friendHeartsMarkup(champion, level)}<span class="friend-paid">${shards ? shardPrice(shards) : ""}</span></li>`,
  );
  return rows.length
    ? `<section class="story-pay is-friends"><h3 class="story-pay-head">${esc(t("storymap.friend.up"))}</h3><ul class="friend-list">${rows.join("")}</ul></section>`
    : "";
}
