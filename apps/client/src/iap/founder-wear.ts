/**
 * Equip all, for the Founder pack (founder-celebration.ts): the frame and
 * the aura through the appearance route the reward reveal uses
 * (/api/raids/equip), then the title through the profile's
 * (/api/account/title). One at a time, stopping at the first refusal, so
 * the player can tap again.
 */
import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import type { RaidSlot } from "../../../../packages/shared/src/raid";

export interface FounderWearDeps {
  /** Wear an owned appearance piece (accounts.ts wearLook). */
  wearLook(slot: RaidSlot, item: string): Promise<void>;
  /** Wear an owned title, by its name. */
  wearTitle(name: string): Promise<void>;
}

export async function wearFounder(deps: FounderWearDeps) {
  await deps.wearLook("frame", FOUNDER_PACK.frameId);
  await deps.wearLook("aura", FOUNDER_PACK.auraId);
  await deps.wearTitle(FOUNDER_PACK.title);
}
