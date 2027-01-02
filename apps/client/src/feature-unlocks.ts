/**
 * Features that open by level (owner, 26 Nov 2026): a new player's Lobby
 * shows everything, but the side systems wear a padlock with the level that
 * opens them, so each early level-up brings something new and a short
 * "Unlocked" sheet says what. Playing itself is never locked: every mode on
 * PLAY but the Spire, Fighters, Friends, invites and rooms are open from the
 * start, and so is anything a friend invites you to. Raids can be looked
 * into from the start: each boss opens by its own two doors (raid-doors/),
 * and the same sheet tells of it.
 *
 * Apple's onboarding guide for games: let people play at once, teach in
 * steps, introduce side features afterwards (docs/onboarding.md).
 *
 * Rules and markup only; lobby-screen.ts draws the padlocks, and the sheet is
 * lobby/openings.ts. To move a feature, change its level here.
 */
import { menuIcon, type IconName } from "./menu-icons";
import "./feature-unlocks.css";
import { t } from "./i18n";
import { storyScreensAllowed } from "./story/story-flag";

export type Feature =
  "missions" | "spire" | "plaza" | "shop" | "ranks" | "story";
export interface FeatureUnlock {
  id: Feature;
  /** The player level that opens it. */
  level: number;
  icon: IconName;
  /** Told by a film of its own (story/premiere/), not by the "Unlocked" sheet. */
  ownFilm?: true;
}
/**
 * In the order a new player meets them. The first win reaches Lv 2 (the
 * First Win XP, migration 20261126120000) and opens the story, which is also
 * Getting started's next step. The Spire opens beside Missions (owner, 1 Jan
 * 2027); its floors above the gate ask for more
 * (packages/shared/src/spire-gate.ts). Their words are unlockName() and
 * unlockText(), in the player's language.
 */
export const FEATURE_UNLOCKS: readonly FeatureUnlock[] = [
  {
    id: "story",
    level: 2,
    icon: "book",
    ownFilm: true,
  },
  {
    id: "missions",
    level: 3,
    icon: "missions",
  },
  {
    id: "spire",
    level: 3,
    icon: "spire",
  },
  {
    id: "plaza",
    level: 4,
    icon: "home",
  },
  {
    id: "shop",
    level: 5,
    icon: "shop",
  },
  {
    id: "ranks",
    level: 6,
    icon: "leaderboard",
  },
];
/** Those there are for whoever is signed in: the story only where the server
 *  has opened it to them, so it is never promised to anyone else. */
const unlocksNow = () =>
  FEATURE_UNLOCKS.filter((u) => u.id !== "story" || storyScreensAllowed());
const BY_ID = Object.fromEntries(
  FEATURE_UNLOCKS.map((u) => [u.id, u]),
) as Record<Feature, FeatureUnlock>;
export const unlockOf = (feature: Feature) => BY_ID[feature];
/** A feature's name and line in the player's language. */
export const unlockName = (u: FeatureUnlock) => t(`lobby.unlock.${u.id}.name`);
export const unlockText = (u: FeatureUnlock) => t(`lobby.unlock.${u.id}.text`);

let anyLevel = false;
/** The server lets this account in at any level (story/server-word.ts). */
export function openAtAnyLevel(yes: boolean) {
  anyLevel = yes;
}
/**
 * Whether a feature is still locked at this level. While the account loads
 * (no level yet) nothing is: a padlock never flashes on for a player who
 * has the feature.
 */
export function featureLocked(feature: Feature, level: number | undefined) {
  return !anyLevel && level !== undefined && level < BY_ID[feature].level;
}
/** The level a feature still locked at this level opens at. */
export const opensAt = (feature: Feature, level: number | undefined) =>
  featureLocked(feature, level) ? BY_ID[feature].level : undefined;
/** The features still locked at this level. */
export function lockedFeatures(level: number | undefined): Feature[] {
  return unlocksNow()
    .filter((u) => featureLocked(u.id, level))
    .map((u) => u.id);
}
/**
 * What a tap on a locked feature says. Short: a toast is one line on a
 * small phone, and the player card beside it shows their level.
 */
export function lockedMessage(feature: Feature) {
  return t(`lobby.unlock.${feature}.locked`, { level: BY_ID[feature].level });
}
/** The features levels `from` (exclusive) to `to` (inclusive) open. */
export function unlocksBetween(from: number, to: number) {
  return unlocksNow().filter((u) => u.level > from && u.level <= to);
}

/** The next feature above this level, if there is one. */
export const nextUnlock = (level: number) =>
  unlocksNow().find((u) => u.level > level);

const KEY = (account: string) => `arena-unlocks:${account}`;
/** The level this browser last showed this account its unlocks for. */
export function loadSeenLevel(account: string): number | null {
  try {
    const raw = localStorage.getItem(KEY(account));
    const n = raw === null ? NaN : Number(raw);
    return Number.isInteger(n) && n >= 1 ? n : null;
  } catch {
    return null;
  }
}
export function saveSeenLevel(account: string, level: number) {
  try {
    localStorage.setItem(KEY(account), String(level));
  } catch {
    /* Private mode: the sheet may show once more. */
  }
}
/**
 * What to show now, and the level to remember. The first time this browser
 * sees an account it only remembers its level: an account that already had
 * its features (or signs in on another device) gets no sheets for them.
 */
export function unlocksDue(seen: number | null, level: number) {
  if (seen === null || level <= seen)
    return { show: [] as FeatureUnlock[], seen: Math.max(seen ?? 0, level) };
  return { show: unlocksBetween(seen, level), seen: level };
}

/** A padlock and the level that opens what it is on. */
export const levelBadge = (level: number) =>
  `<i class="feature-lock" aria-hidden="true">${menuIcon("lock")}<b>${t("lobby.unlock.badge", { level })}</b></i>`;
/** A locked button's badge, over its corner. */
export const lockBadge = (feature: Feature) => levelBadge(BY_ID[feature].level);
/** A locked button's name for a screen reader. */
export const lockedLabel = (label: string, feature: Feature) =>
  t("lobby.unlock.label", { label, level: BY_ID[feature].level });
