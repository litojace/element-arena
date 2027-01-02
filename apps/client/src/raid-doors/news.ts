/**
 * Which bosses this browser has already shown an account as open, so each
 * one that opens is told once (the "Unlocked" sheet, lobby/hub.ts).
 */
import {
  RAID_BOSS_ORDER,
  type RaidBossId,
} from "../../../../packages/shared/src/raid-roster";

const KEY = (account: string) => `arena-raids-open:${account}`;

/** The bosses already told, or null when this browser never looked. */
export function loadToldBosses(account: string): RaidBossId[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY(account))!);
    return Array.isArray(saved)
      ? RAID_BOSS_ORDER.filter((id) => saved.includes(id))
      : null;
  } catch {
    return null;
  }
}
export function saveToldBosses(account: string, told: readonly RaidBossId[]) {
  try {
    localStorage.setItem(KEY(account), JSON.stringify(told));
  } catch {
    /* Private mode: a boss may be told once more. */
  }
}

/**
 * What to tell now, and what to remember. The first look only remembers: an
 * account that had its bosses already gets no sheet for them.
 */
export function bossesDue(
  told: readonly RaidBossId[] | null,
  open: readonly RaidBossId[],
) {
  const show = told ? open.filter((id) => !told.includes(id)) : [];
  return { show, told: [...(told ?? []), ...(told ? show : open)] };
}
