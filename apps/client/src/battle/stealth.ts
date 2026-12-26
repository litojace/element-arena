import type { Fighter } from "@arena/shared";

/** Whose screen it is, and who is on their side. */
export interface Viewer {
  id: string | undefined;
  allied(p: Fighter): boolean;
}

/**
 * An enemy in stealth is not drawn at all, not its shadow, ring, status
 * markers nor nameplate (owner, 18 Nov 2026: a faint outline still gave it
 * away), nor anything that hangs from where it stands. You and your allies
 * see a ghost of it.
 */
export const hiddenFrom = (viewer: Viewer, p: Fighter) =>
  p.id !== viewer.id &&
  !viewer.allied(p) &&
  p.statuses.some((s) => s.kind === "stealth");

/**
 * The two partners of a 2v2 side, if this screen shows both of them: what a
 * team-up link (team-link.ts) may be drawn between.
 */
export function shownPair(
  viewer: Viewer,
  side: readonly Fighter[],
): [Fighter, Fighter] | undefined {
  const [a, b, ...more] = side.filter((p) => !p.out);
  if (!a || !b || more.length) return;
  if (hiddenFrom(viewer, a) || hiddenFrom(viewer, b)) return;
  return [a, b];
}
