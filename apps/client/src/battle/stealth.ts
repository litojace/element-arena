import { TEAMUP, type Fighter, type GameEvent, type Vec } from "@arena/shared";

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

/** Events shown where their owner stands, and nowhere else. */
const AT_ITS_OWNER: ReadonlySet<GameEvent["kind"]> = new Set([
  "dash",
  "jump",
  "land",
  "heal",
  "pet",
]);

/**
 * An event that would show where a hidden fighter is: the ring and dust of
 * its dash, jump and landing, its healing numbers and its pet's word.
 */
export const showsHidden = (
  viewer: Viewer,
  event: Pick<GameEvent, "kind">,
  owner: Fighter | undefined,
) => !!owner && AT_ITS_OWNER.has(event.kind) && hiddenFrom(viewer, owner);

/**
 * Where to draw an effect that stays with a fighter: where that one is drawn
 * now, or where this screen last saw it once it is hidden, so a strike still
 * playing when its caster goes into stealth stays behind. Nowhere until this
 * screen has seen it.
 */
export function whereSeen(
  viewer: () => Viewer,
  fighter: () => Fighter | undefined,
  drawnAt: () => Vec | undefined,
): () => Vec | undefined {
  let seen: Vec | undefined;
  return () => {
    const p = fighter();
    if (p && hiddenFrom(viewer(), p)) return seen;
    const at = drawnAt();
    // Copied: the scene keeps moving the fighter's own place while it hides.
    seen = at && { x: at.x, y: at.y };
    return seen;
  };
}

/**
 * Where a healing ray ends: at the ally it is tied to, or at `from` when its
 * caster heals itself. Nowhere when this screen does not show that ally.
 */
export function rayEnd(
  viewer: Viewer,
  caster: Fighter,
  from: Vec,
  target: Fighter | undefined,
  drawnAt: ReadonlyMap<string, Vec>,
): Vec | undefined {
  if (!target || hiddenFrom(viewer, target)) return;
  return target.id === caster.id ? from : drawnAt.get(target.id);
}

/**
 * The two partners of a 2v2 side a team-up link is drawn between: standing
 * close together, and both of them on this screen.
 */
export function linkedPair(
  viewer: Viewer,
  side: readonly Fighter[],
): [Fighter, Fighter] | undefined {
  const [a, b, ...more] = side.filter((p) => p.hp > 0 && !p.out);
  if (!a || !b || more.length) return;
  if (hiddenFrom(viewer, a) || hiddenFrom(viewer, b)) return;
  return Math.hypot(a.x - b.x, a.y - b.y) <= TEAMUP.range ? [a, b] : undefined;
}
