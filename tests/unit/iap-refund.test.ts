import { expect, it } from "vitest";
import { takeBackVoided } from "../../apps/server/src/iap/google-voided";
import type { GoogleReceipts } from "../../apps/server/src/iap/google-receipts";
import { refundedSchema } from "../../apps/server/src/iap/refund";

// What the database answers a refund with, and what the log keeps of it.
const answer = {
  found: true,
  duplicate: false,
  takenBack: 6000,
  clawbackDue: 0,
  ledgerOff: true,
};

it("reads the whole answer, the ledger's warning included", () => {
  expect(refundedSchema.parse(answer)).toEqual(answer);
  expect(refundedSchema.parse({ found: false })).toEqual({ found: false });
});

it("logs Google's refunds with the warning, and which purchase", async () => {
  const lines: Record<string, unknown>[] = [];
  const google = {
    voided: async () => [{ store: "google", transactionId: "GPA.1" }],
  } as unknown as GoogleReceipts;
  await takeBackVoided(
    google,
    [{ revoke: async () => refundedSchema.parse(answer) }],
    (_event, details) => lines.push(details),
  );
  expect(lines).toEqual([
    {
      store: "google",
      step: "revoke",
      kind: "voided",
      duplicate: false,
      clawbackDue: 0,
      ledgerOff: true,
      transactionId: "GPA.1",
    },
  ]);
});
