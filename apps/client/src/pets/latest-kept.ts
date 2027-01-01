/**
 * Keeps only what was used last. Pictures are cached for the whole session,
 * which is right for the few pets a match or the Plaza shows, but a player
 * who looks through the Shop asks for every pet at its finest: 67 of them
 * held 498 MB until the game was closed (docs/network-performance.md, "Fine
 * pictures of pets").
 *
 * `use(group, key)` says that `key` (one picture) of `group` (one pet, say)
 * is wanted now. When more than `most` groups are kept, the one unused for
 * longest is let go, each of its keys through `forget`. Whoever still shows
 * its pictures holds them itself: letting go only ends the cache's hold.
 */
export function latestKept(most: number, forget: (key: string) => void) {
  // (A Map goes round in the order things were put in.)
  const groups = new Map<string, Set<string>>();
  return function use(group: string, key: string) {
    const keys = groups.get(group) ?? new Set<string>();
    keys.add(key);
    groups.delete(group);
    groups.set(group, keys);
    for (const [oldest, gone] of groups) {
      if (groups.size <= most) break;
      groups.delete(oldest);
      gone.forEach(forget);
    }
  };
}
