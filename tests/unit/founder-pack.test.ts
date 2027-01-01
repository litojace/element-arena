import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import {
  FOUNDER_ITEM_IDS,
  FOUNDER_PACK,
  IAP_LEDGER,
  appleReceiptSchema,
  founderStatusSchema,
  googleReceiptSchema,
  isIapLedgerReason,
} from "../../packages/shared/src/founder-pack";
import {
  ALL_BUNDLES,
  CHAMPION_SKINS,
  LOOK_ITEMS,
} from "../../packages/shared/src/shop";
import { TITLE_TIER_ROWS } from "../../packages/shared/src/title-tier";

const migrations = join(__dirname, "../../supabase/migrations");
const founderSql = () => {
  const file = readdirSync(migrations).find((f) =>
    f.endsWith("_founder_pack.sql"),
  );
  if (!file)
    throw new Error("No *_founder_pack.sql migration in supabase/migrations");
  return readFileSync(join(migrations, file), "utf8");
};
/** The newest migration that (re)defines the grant: the one in production. */
const latestGrantSql = () => {
  const file = readdirSync(migrations)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .reverse()
    .find((f) =>
      readFileSync(join(migrations, f), "utf8").includes(
        "function public.arena_iap_founder_grant(",
      ),
    );
  if (!file) throw new Error("No migration defines arena_iap_founder_grant");
  return readFileSync(join(migrations, file), "utf8");
};

it("is one store product: 12,000 coins, a frame, an aura and a title", () => {
  // Apple and Google both allow letters, digits, dots and underscores; Apple
  // up to 100 characters. The id can never be changed or reused once made.
  expect(FOUNDER_PACK.productId).toMatch(/^[a-z0-9._]{1,100}$/);
  expect(FOUNDER_PACK.coins).toBe(12000); // owner, 1 Jan 2027 (was 6,000)
  expect(FOUNDER_ITEM_IDS).toEqual(["founder-frame", "founder-aura"]);
  expect(FOUNDER_PACK.title).toBe("Founder");
});

it("never sells its pieces for coins", () => {
  const sold = new Set(
    [...CHAMPION_SKINS, ...LOOK_ITEMS, ...ALL_BUNDLES].map((i) => i.id),
  );
  for (const id of FOUNDER_ITEM_IDS) expect(sold.has(id)).toBe(false);
});

it("matches the migration: its pieces are not for sale and its numbers are the shared ones", () => {
  const sql = founderSql();
  for (const id of FOUNDER_ITEM_IDS) expect(sql).toContain(`'${id}'`);
  expect(sql).toMatch(/0, false\)/); // price 0, active false: arena_buy_item refuses them
  expect(sql).toContain(`'${FOUNDER_PACK.title}'`);
  expect(sql).toContain(`'${FOUNDER_PACK.productId}'`);
  expect(sql).toContain(`'${IAP_LEDGER.grant}'`);
  expect(sql).toContain(`'${IAP_LEDGER.refund}'`);
});

it("grants the shared number of coins in the newest grant migration", () => {
  // A change of FOUNDER_PACK.coins needs a new migration that replaces
  // arena_iap_founder_grant; a migration that already ran is never edited.
  expect(latestGrantSql()).toContain(`coins integer = ${FOUNDER_PACK.coins};`);
});

it("keeps purchases out of the coins-earned reasons", () => {
  expect(isIapLedgerReason(IAP_LEDGER.grant)).toBe(true);
  expect(isIapLedgerReason(IAP_LEDGER.refund)).toBe(true);
  expect(isIapLedgerReason(IAP_LEDGER.topUp)).toBe(true);
  for (const earned of ["pvp", "raid", "golden", "bounty", "mission"])
    expect(isIapLedgerReason(earned)).toBe(false);
});

it("gives the title a tier, never Mythical (bought, not won)", () => {
  const row = TITLE_TIER_ROWS.find((r) => r.name === FOUNDER_PACK.title);
  expect(row?.tier).toBe("legendary");
});

it("checks what the stores send at the edge", () => {
  expect(appleReceiptSchema.safeParse({ jws: "x" }).success).toBe(false);
  expect(
    appleReceiptSchema.safeParse({ jws: "a".repeat(30), extra: 1 }).success,
  ).toBe(false);
  expect(
    googleReceiptSchema.safeParse({
      productId: FOUNDER_PACK.productId,
      purchaseToken: "t".repeat(40),
    }).success,
  ).toBe(true);
  expect(
    founderStatusSchema.safeParse({
      enabled: false,
      owned: false,
      canBuy: false,
      accountToken: null,
    }).success,
  ).toBe(true);
});
