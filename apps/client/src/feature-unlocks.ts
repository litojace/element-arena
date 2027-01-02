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
 * Rules and markup only; lobby-screen.ts draws the padlocks and main.ts
 * decides when the sheet shows. To move a feature, change its level here.
 */
import { esc, type ConfirmOptions } from "./ui/components";
import { menuIcon, type IconName } from "./menu-icons";
import "./feature-unlocks.css";
import { t } from "./i18n";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { RAID_PORTRAIT } from "./raid-splash-art";
import { bossName } from "./raid-words";

export type Feature = "missions" | "spire" | "plaza" | "shop" | "ranks";
export interface FeatureUnlock {
  id: Feature;
  /** The player level that opens it. */
  level: number;
  icon: IconName;
}
/**
 * In the order a new player meets them. The Spire opens beside Missions
 * (owner, 1 Jan 2027); its floors above the gate ask for more
 * (packages/shared/src/spire-gate.ts). Their words are unlockName() and
 * unlockText(), in the player's language.
 */
export const FEATURE_UNLOCKS: readonly FeatureUnlock[] = [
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
const BY_ID = Object.fromEntries(
  FEATURE_UNLOCKS.map((u) => [u.id, u]),
) as Record<Feature, FeatureUnlock>;
export const unlockOf = (feature: Feature) => BY_ID[feature];
/** A feature's name and line in the player's language. */
export const unlockName = (u: FeatureUnlock) => t(`lobby.unlock.${u.id}.name`);
export const unlockText = (u: FeatureUnlock) => t(`lobby.unlock.${u.id}.text`);

/**
 * Whether a feature is still locked at this level. While the account loads
 * (no level yet) nothing is: a padlock never flashes on for a player who
 * has the feature.
 */
export function featureLocked(feature: Feature, level: number | undefined) {
  return level !== undefined && level < BY_ID[feature].level;
}
/** The features still locked at this level. */
export function lockedFeatures(level: number | undefined): Feature[] {
  return FEATURE_UNLOCKS.filter((u) => featureLocked(u.id, level)).map(
    (u) => u.id,
  );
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
  return FEATURE_UNLOCKS.filter((u) => u.level > from && u.level <= to);
}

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

/** One thing the "Unlocked" dialog tells of. */
interface Unlocked {
  name: string;
  text: string;
  /** Its picture, on the dialog's block. */
  art: string;
  /** What opened it, beside its name in a list. */
  by: string;
}
const featureOpened = (u: FeatureUnlock): Unlocked => ({
  name: unlockName(u),
  text: unlockText(u),
  art: `<span class="unlock-art">${menuIcon(u.icon)}</span>`,
  by: t("lobby.unlock.badge", { level: u.level }),
});
const bossOpened = (boss: RaidBossId): Unlocked => ({
  name: bossName(boss),
  text: t("lobby.unlock.boss.text"),
  art: `<span class="unlock-art is-boss"><img src="${RAID_PORTRAIT[boss]}" alt="" decoding="async" /></span>`,
  by: t("hub.room.mode.raid"),
});

/**
 * The "Unlocked" dialog (ui/components.ts confirmModal, shown by askConfirm):
 * what a level opened, the raid bosses that opened (raid-doors/), and what
 * the levels bring next. Its main button goes to the first of them; Later
 * closes it.
 */
export function unlockDialog(
  level: number,
  unlocks: readonly FeatureUnlock[],
  bosses: readonly RaidBossId[] = [],
): ConfirmOptions {
  const opened = [...unlocks.map(featureOpened), ...bosses.map(bossOpened)];
  const [first] = opened;
  const one = opened.length === 1;
  const small = (words: string) =>
    `<span class="unlock-next">${esc(words)}</span>`;
  // What comes at a later level belongs to a sheet about a level.
  const next = FEATURE_UNLOCKS.find((u) => u.level > level);
  const coming: [string, string][] = unlocks.length
    ? [
        [
          t("lobby.unlock.next"),
          small(
            next
              ? t("lobby.unlock.nextLine", {
                  name: unlockName(next),
                  level: next.level,
                })
              : t("lobby.unlock.allOpen"),
          ),
        ],
      ]
    : [];
  return {
    kicker: unlocks.length
      ? t("lobby.unlock.kicker", { level })
      : t("hub.room.mode.raid"),
    title: one
      ? t("lobby.unlock.titleOne", { name: first.name })
      : t("lobby.unlock.title"),
    sub: one ? `<span class="unlock-sub">${esc(first.text)}</span>` : undefined,
    art: first.art,
    // One thing: its line is the title, and the ledger says what's next.
    lines: one ? coming : opened.map((o) => [o.name, small(o.by)]),
    total: one ? undefined : coming[0],
    cancel: t("lobby.unlock.later"),
    confirm: one
      ? t("lobby.unlock.open")
      : t("lobby.unlock.openName", { name: first.name }),
    confirmIcon: "enter",
  };
}
