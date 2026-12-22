import type { Fighter, Snapshot } from "../../../../packages/shared/src/index";
import { maxHealth } from "../../../../packages/shared/src/index";

// A fighter's full health (docs/code-health-plan.md, step D1), moved out of main.ts as it was.

/**
 * A fighter's full health for its bar. A PvP round always starts everyone
 * full (the server's resetRound), so the health in the Reveal and the
 * countdown is the server's own full health: the bar trusts it over this
 * client's table, which an out-of-date app gets wrong. On the owner's
 * phone (22 Nov 2026) Voltkit's bar started a round at 86%: the app still
 * had its old 157 health, the server 135. Raids, the Spire and Solo test
 * keep the table: their fighters don't all start full.
 */
const fullSeen = new Map<string, number>();
export function fullHealth(s: Snapshot, p: Fighter) {
  // A story's escort is no champion: the room says how much it has.
  const escort = s.story?.escort;
  if (escort && escort.id === p.id) return escort.health;
  const key = `${s.code}:${p.id}:${p.character}`;
  if (
    !s.raid &&
    !s.practice &&
    !p.out &&
    p.hp > 0 &&
    (s.phase === "briefing" || s.phase === "countdown")
  ) {
    if (fullSeen.size > 64) fullSeen.clear();
    fullSeen.set(key, p.hp);
  }
  return fullSeen.get(key) ?? maxHealth(p.character, s.mode, s.players.length);
}
