import { z } from "zod";
import type { StoreRevocation } from "./purchase.js";

/**
 * What the database answers when a store gave the money back (migration
 * 20261226140000), the same for the Founder pack and the coin packs.
 */
export const refundedSchema = z.object({
  found: z.boolean(),
  duplicate: z.boolean().optional(),
  takenBack: z.number().int().optional(),
  /** Bought coins already spent: on record, and nothing collects them. */
  clawbackDue: z.number().int().optional(),
  /**
   * The player's coin ledger didn't add up to the balance, so the balance
   * alone decided and earned coins may have gone too. Somebody has to look.
   */
  ledgerOff: z.literal(true).optional(),
});
export type Refunded = z.infer<typeof refundedSchema>;

/** A refund's log line. It names the store's transaction only when somebody
 * has to look the purchase up. */
export const refundDetails = (refund: Refunded, of: StoreRevocation) => ({
  duplicate: !!refund.duplicate,
  clawbackDue: refund.clawbackDue ?? 0,
  ...(refund.ledgerOff && {
    ledgerOff: true,
    transactionId: of.transactionId,
  }),
});
