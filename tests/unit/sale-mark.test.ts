import { describe, expect, it } from "vitest";
import {
  createSaleSeen,
  percentOff,
  saleToday,
} from "../../apps/client/src/new-marks/sale-mark";
import { CHAMPION_SKINS, COINS } from "../../packages/shared/src/shop";

const economy = (day: string, deal: string | null, owned: string[] = []) => ({
  picks: { day, items: deal ? [deal] : [], deal },
  owned,
});
const DEAL = "cindrake-blue-flame";
const storage = () => {
  const kept = new Map<string, string>();
  return {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
  };
};

describe("the Shop's sale mark", () => {
  it("says today's deal and its number, until it is theirs", () => {
    const sale = saleToday(economy("2027-01-02", DEAL));
    expect(sale?.percent).toBe(COINS.pickDiscount * 100);
    expect(percentOff(sale!.percent)).toBe("−20%");
    expect(saleToday(economy("2027-01-02", DEAL, [DEAL]))).toBeNull();
    expect(saleToday(economy("2027-01-02", null))).toBeNull();
    expect(saleToday(economy("2027-01-02", "not-in-this-build"))).toBeNull();
    expect(saleToday(null)).toBeNull();
  });
  it("never promises a discount on a Mythical: shards have none", () => {
    const mythical = CHAMPION_SKINS.find((s) => s.rarity === "mythical")!;
    expect(saleToday(economy("2027-01-02", mythical.id))).toBeNull();
  });
  it("goes once seen and is back with tomorrow's, even the same item", () => {
    const device = storage();
    const seen = createSaleSeen(() => device);
    const today = saleToday(economy("2027-01-02", DEAL));
    const tomorrow = saleToday(economy("2027-01-03", DEAL));
    expect(seen.waiting("a", "shop", today)).toBe(today);
    expect(seen.saw("a", "shop", today)).toBe(true);
    expect(seen.saw("a", "shop", today)).toBe(false);
    expect(seen.waiting("a", "shop", today)).toBeNull();
    // The tab is a step of its own, and so is another player.
    expect(seen.waiting("a", "tab", today)).toBe(today);
    expect(seen.waiting("b", "shop", today)).toBe(today);
    expect(seen.waiting("a", "shop", tomorrow)).toBe(tomorrow);
    // The app opened again on this device.
    expect(createSaleSeen(() => device).waiting("a", "shop", today)).toBeNull();
  });
  it("is seen for the visit where storage is blocked", () => {
    const seen = createSaleSeen(() => {
      throw new Error("blocked");
    });
    const today = saleToday(economy("2027-01-02", DEAL));
    expect(seen.waiting("a", "shop", today)).toBe(today);
    seen.saw("a", "shop", today);
    expect(seen.waiting("a", "shop", today)).toBeNull();
  });
});
