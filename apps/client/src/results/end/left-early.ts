/**
 * Who was already gone when the match ended, read once from its first
 * finished snapshot: someone who leaves the results afterwards didn't leave
 * the match. (While somebody is away the match waits, paused, so one that
 * ends with them away was given up.)
 */
import type { Snapshot } from "@arena/shared";

let kept: { key: string; gone: ReadonlySet<string> } | undefined;

/** Those gone when `s`'s match ended; `key` names that match. */
export function goneAtTheEnd(s: Snapshot, key: string) {
  if (kept?.key !== key)
    kept = {
      key,
      gone: new Set(
        s.players.filter((p) => p.out || !p.connected).map((p) => p.id),
      ),
    };
  return kept.gone;
}
