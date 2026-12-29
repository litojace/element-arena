/**
 * The Spire's gate (owner's plan for 2.0, 29 Dec 2026): its first floors are
 * open to every player; above them a climber needs one clear of Cragmuff's
 * raid. The server holds a party to it (spireStartFrom), the Spire page and
 * the results say it. Boss floors keep needing their own raid as well.
 */
import type { RaidBossId } from "./raid-roster.js";

/** The highest floor open to everyone. */
export const SPIRE_FREE_TOP = 4;
/** The raid whose clear opens the floors above. */
export const SPIRE_GATE_BOSS: RaidBossId = "grumblecrag";

type Clears = Partial<Record<RaidBossId, number>>;

/** Has this climber cleared the raid that opens the floors above the gate? */
export const pastSpireGate = (clears: Clears | undefined) =>
  (clears?.[SPIRE_GATE_BOSS] ?? 0) > 0;

/** How high the gate lets this party climb: every climber needs the clear. */
export const spireGateCeiling = (members: readonly { clears: Clears }[]) =>
  members.every((m) => pastSpireGate(m.clears)) ? Infinity : SPIRE_FREE_TOP;

/** Did a climb end because the gate let it no higher? */
export const stoppedAtSpireGate = (climb: { best: number; ceiling: number }) =>
  climb.ceiling === SPIRE_FREE_TOP && climb.best === SPIRE_FREE_TOP;
