/** Who stands on the court once a match is over, and how each one feels. */
import type { Fighter, Snapshot } from "@arena/shared";
import { isRaider } from "../../../../../packages/shared/src/raid";
import { seatTeam } from "../../room/pick-room-data";
import type { Cast, CastMember, Mood } from "./view";

const member = (p: Fighter, myId: string, mood: Mood): CastMember => ({
  id: p.id,
  name: p.name,
  champion: p.character,
  fighter: p,
  you: p.id === myId,
  mood,
});
const youFirst = (myId: string) => (a: Fighter, b: Fighter) =>
  Number(b.id === myId) - Number(a.id === myId);

/** A free-for-all's order: round wins, the match's winner before a tie. */
export const standings = (s: Snapshot) =>
  [...s.players].sort(
    (a, b) =>
      (s.scores[b.id] ?? 0) - (s.scores[a.id] ?? 0) ||
      Number(b.id === s.winner) - Number(a.id === s.winner),
  );

/** One side of a match (a duel's is one fighter), you first. */
export const sideCast = (
  s: Snapshot,
  team: number,
  myId: string,
  mood: Mood,
): Cast => ({
  kind: "side",
  members: s.players
    .filter((p) => seatTeam(s, p) === team)
    .sort(youFirst(myId))
    .map((p) => member(p, myId, mood)),
});
/** Everyone in a free-for-all, on the podium's steps. */
export const podiumCast = (s: Snapshot, myId: string): Cast => ({
  kind: "podium",
  places: standings(s).map((p, i) =>
    member(p, myId, i === 0 ? "win" : i === 3 ? "loss" : "fine"),
  ),
});
/** The raiders still in it, and the boss they fought (none in a climb). */
export function raidCast(s: Snapshot, myId: string): Cast {
  const raid = s.raid!,
    beaten = raid.result === "victory";
  return {
    kind: "side",
    members: s.players
      .filter((p) => isRaider(p) && !p.out)
      .sort(youFirst(myId))
      .map((p) => member(p, myId, beaten ? "win" : "loss")),
    boss: raid.spire ? undefined : { id: raid.boss, beaten },
  };
}
