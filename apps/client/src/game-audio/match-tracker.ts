import type { Snapshot } from "@arena/shared";
import type { RaidState } from "../../../../packages/shared/src/raid";
import type { SpireState } from "../../../../packages/shared/src/spire";
import type { MatchSoundId } from "./match-sounds";

/**
 * What a match says that is no event of the server's: a rite taken, a raid's
 * pings and horn, the Spire's Echoes and floors. Read from two snapshots, one
 * after the other; plays nothing (match-audio.ts).
 */
export interface MatchCue {
  part: Extract<
    MatchSoundId,
    | "chosen"
    | "ping"
    | "enrage"
    | "echo-soon"
    | "echo-beaten"
    | "wave-cleared"
    | "floor-cleared"
    | "escorts"
  >;
  /** Where; without it, it is heard everywhere alike. */
  at?: { x: number; y: number };
}

/** Snapshots further apart than this are not one moment after another (s). */
const JUMP = 1;

export class MatchTracker {
  private last?: Snapshot;
  /** The captain whose escorts were heard called. */
  private called?: string;

  reset() {
    this.last = undefined;
    this.called = undefined;
  }
  observe(next: Snapshot, me: string | null | undefined): MatchCue[] {
    const last = this.last;
    this.last = next;
    const apart = last ? next.time - last.time : -1;
    if (!last || last.code !== next.code || apart < 0 || apart > JUMP)
      return [];
    const cues: MatchCue[] = [];
    if (me && choices(next, me) > choices(last, me))
      cues.push({ part: "chosen" });
    if (last.raid && next.raid)
      cues.push(...raidMoments(last.raid, next.raid, me));
    if (last.raid?.spire && next.raid?.spire)
      cues.push(...this.spire(last, next, last.raid.spire, next.raid.spire));
    return cues;
  }

  private spire(
    last: Snapshot,
    next: Snapshot,
    was: SpireState,
    now: SpireState,
  ): MatchCue[] {
    if (was.floor !== now.floor) return [];
    const cues = beaten(last, next, now);
    const coming = now.spawns.find(
      (s) => !was.spawns.some((w) => w.id === s.id),
    );
    // Whoever comes once the captain stands was called by it.
    if (coming && now.eliteId && this.called !== now.eliteId) {
      this.called = now.eliteId;
      cues.push({ part: "escorts" });
    } else if (coming) cues.push({ part: "echo-soon", at: coming });
    if (now.clearedAt !== undefined && was.clearedAt === undefined) {
      // A boss's own fall says it (raid-tracker.ts).
      if (now.kind !== "boss") cues.push({ part: "floor-cleared" });
    } else if (was.echoesLeft && !now.echoesLeft && now.wave < now.waves)
      cues.push({ part: "wave-cleared" });
    return cues;
  }
}

/** Every rite and blessing this player has taken. */
const choices = (snapshot: Snapshot, me: string) => {
  const { raid, players } = snapshot;
  const blessings = Object.values(raid?.spire?.blessings[me] ?? {});
  return (
    (players.find((p) => p.id === me)?.rites?.length ?? 0) +
    (raid?.rites[me]?.length ?? 0) +
    blessings.reduce<number>((sum, stacks) => sum + (stacks ?? 0), 0)
  );
};

function raidMoments(
  last: RaidState,
  raid: RaidState,
  me: string | null | undefined,
): MatchCue[] {
  const cues: MatchCue[] = [];
  if ((raid.enrage ?? 0) > (last.enrage ?? 0)) cues.push({ part: "enrage" });
  const old = new Set(last.pings?.map((p) => p.id));
  if (raid.pings?.some((p) => !old.has(p.id) && p.playerId !== me))
    cues.push({ part: "ping" });
  return cues;
}

/** Echoes that fell: each puffs away where it stood. */
const beaten = (
  last: Snapshot,
  next: Snapshot,
  spire: SpireState,
): MatchCue[] =>
  next.players.flatMap((p) => {
    if (!p.echo || p.hp > 0 || p.id === spire.eliteId) return [];
    const was = last.players.find((q) => q.id === p.id);
    return was && was.hp > 0 ? [{ part: "echo-beaten", at: p } as const] : [];
  });
