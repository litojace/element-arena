/**
 * The Spire's gate (owner's plan for 2.0, 29 Dec 2026): its first floors are
 * open to every player; above them a climber must have beaten Cragmuff once,
 * in its raid or in the story (owner, 1 Jan 2027). The server holds a party
 * to it (spireStartFrom), the Spire page and the results say it. Boss floors
 * keep needing their own RAID clear as well.
 */
import type { RaidBossId } from "./raid-roster.js";

/** The highest floor open to everyone. */
export const SPIRE_FREE_TOP = 4;
/** The boss that must be beaten for the floors above. */
export const SPIRE_GATE_BOSS: RaidBossId = "grumblecrag";

/** What the gate asks of a climber. */
export interface SpireGateFacts {
  /** Raid clears per boss. */
  clears?: Partial<Record<RaidBossId, number>>;
  /** Bosses beaten as the story's Keepers. */
  story?: readonly RaidBossId[];
}

/** Has this climber beaten the boss that opens the floors above the gate? */
export const pastSpireGate = ({ clears, story }: SpireGateFacts) =>
  (clears?.[SPIRE_GATE_BOSS] ?? 0) > 0 || !!story?.includes(SPIRE_GATE_BOSS);

/** How high the gate lets this party climb: every climber must be past it. */
export const spireGateCeiling = (members: readonly SpireGateFacts[]) =>
  members.every(pastSpireGate) ? Infinity : SPIRE_FREE_TOP;

/** Did a climb end because the gate let it no higher? */
export const stoppedAtSpireGate = (climb: { best: number; ceiling: number }) =>
  climb.ceiling === SPIRE_FREE_TOP && climb.best === SPIRE_FREE_TOP;
