import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  COIN_BASE_RATE,
  COIN_PACKS,
  SANDBOX_LIMIT_MESSAGE,
  SANDBOX_PACKS_A_DAY,
  coinCreditSchema,
  coinPacksStatusSchema,
} from "../../packages/shared/src/coin-packs";

// The bonus each tile shows must be true (docs/coin-packs.md, "The packs").
// The US prices live here only, for the sum: the game never writes one.
const US_CENTS = [199, 499, 999, 1999, 4999];

describe("the coin packs' base and bonus", () => {
  it("add up to what the pack pays; the smallest has no bonus", () => {
    for (const p of COIN_PACKS) expect(p.base + p.bonus).toBe(p.coins);
    expect(COIN_PACKS[0].bonus).toBe(0);
  });
  it("the store's names say the two together, as Apple's own sheet will", () => {
    // What the server credits is held to the same number, on the database
    // itself, in tests/integration/coin-packs.test.ts.
    const drafts = readFileSync("docs/coin-packs-store-drafts.md", "utf8");
    for (const p of COIN_PACKS) {
      const row = drafts
        .split("\n")
        .find((l) => l.startsWith(`| \`${p.productId}\``));
      const total = (p.base + p.bonus).toLocaleString("en-US");
      expect(row).toContain(`| ${total} Coins (`);
      expect(row).toContain(`| ${total} coins to spend `);
    }
  });
  it("the base is the smallest pack's rate, on whole dollars", () => {
    COIN_PACKS.forEach((p, i) =>
      expect(p.base).toBe(Math.ceil(US_CENTS[i] / 100) * COIN_BASE_RATE),
    );
  });
  it("each bigger pack gives more coins a dollar", () => {
    const rates = COIN_PACKS.map((p, i) => p.coins / US_CENTS[i]);
    expect([...rates].sort((a, b) => a - b)).toEqual(rates);
    expect(new Set(rates).size).toBe(rates.length);
  });
});

it("the test limit's words say the number the server holds", () => {
  expect(SANDBOX_LIMIT_MESSAGE).toContain(
    ` ${SANDBOX_PACKS_A_DAY} packs a day`,
  );
});

it("an app on a phone reads a later server's answers, with fields it doesn't know", () => {
  const credit = { outcome: "credited", coins: 1, first: true, balance: 1 };
  expect(coinCreditSchema.parse({ ...credit, later: 1 })).toEqual(credit);
  const status = { enabled: false, canBuy: false, accountToken: null };
  expect(
    coinPacksStatusSchema.parse({
      ...status,
      later: 1,
      packs: [{ ...COIN_PACKS[0], later: 1 }],
    }),
  ).toEqual({ ...status, packs: [COIN_PACKS[0]] });
});
