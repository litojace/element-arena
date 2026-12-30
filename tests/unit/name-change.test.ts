import { describe, expect, it } from "vitest";
import {
  nameBill,
  nameConfirm,
} from "../../apps/client/src/screens/name-change";
import { confirmModal } from "../../apps/client/src/ui/components";

// What a name change costs and the sheet that asks (screens/name-change.ts).
const at = "2026-12-01T00:00:00Z";
const bill = (
  changedAt: string | null,
  balance: number,
  unlimitedCoins = false,
) =>
  nameBill({
    nameStatus: { changedAt, nextAt: null, now: at, days: 14 },
    coins: { balance, unlimitedCoins },
  })!;
/** The sheet's words, one per element, and its confirm button. */
const sheet = (b: ReturnType<typeof bill>) => {
  const html = confirmModal(nameConfirm("Ana", "<Nova>", b));
  return {
    html,
    words: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "),
    confirm: /<button[^>]*data-ui-confirm-ok[^>]*>.*?<\/button>/.exec(html)![0],
  };
};

describe("the bill for a name change", () => {
  it("is free the first time and 1,000 coins after", () => {
    expect(bill(null, 200)).toMatchObject({ price: 0, after: 200, short: 0 });
    expect(bill(at, 2340)).toMatchObject({
      price: 1000,
      after: 1340,
      short: 0,
    });
  });
  it("says how many coins are missing, to the coin", () => {
    expect(bill(at, 1000).short).toBe(0);
    expect(bill(at, 999).short).toBe(1);
    expect(bill(at, 0, true).short).toBe(0);
  });
  it("is unknown until the price and the coins are both here", () => {
    const nameStatus = { changedAt: at, nextAt: null, now: at, days: 14 };
    expect(nameBill({ nameStatus, coins: undefined })).toBeNull();
    expect(nameBill({ nameStatus: null, coins: { balance: 5 } })).toBeNull();
  });
});

describe("the sheet that asks", () => {
  it("shows both names, the price, what is left and the next change", () => {
    const { words, confirm, html } = sheet(bill(at, 2340));
    expect(words).toMatch(/Now Ana New &lt;Nova&gt; Next change in 14 days/);
    expect(words).toMatch(/Price 1,000 coins After 1,340 coins/);
    expect(confirm).toContain("1,000");
    expect(confirm).not.toContain("disabled");
    expect(html).not.toContain("<Nova>");
  });
  it("says free, and what the next one will cost", () => {
    const { words, confirm } = sheet(bill(null, 200));
    expect(words).toMatch(/Next change in 14 days · 1,000 coins Price Free/);
    expect(confirm).toContain("Free");
    expect(confirm).not.toContain("1,000");
  });
  it("can't be pressed with too few coins, and sells none", () => {
    const { words, confirm, html } = sheet(bill(at, 660));
    expect(words).toContain("Your coins 660");
    expect(words).toContain("You need 340 more coins.");
    expect(confirm).toContain("disabled");
    expect(html.match(/<button/g)).toHaveLength(2);
  });
});
