// Which raid floors have the boss itself.
import type { RaidState } from "../../../../packages/shared/src/raid";

/**
 * Whether this fight is the boss's own, on its own court. The Spire's wave and
 * elite floors carry their zone's boss id, but it is not there: their captain
 * only borrows one of its attacks, on the Spire's court.
 */
export const isBossCourt = (raid: Pick<RaidState, "spire">) =>
  !raid.spire || raid.spire.kind === "boss";
