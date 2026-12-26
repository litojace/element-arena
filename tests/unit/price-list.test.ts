import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  logPriceStart,
  newPricesFrom,
  newPricesOn,
} from "../../apps/server/src/shop/price-start";
import {
  priceStartAlarm,
  pricesNow,
} from "../../apps/client/src/screens/price-list";
import {
  noteServerTime,
  resetServerClock,
} from "../../apps/client/src/server-clock";
import {
  SHOP_PRICES,
  SHOP_PRICES_1X,
  shopPricesAt,
} from "../../packages/shared/src/shop-prices";

// The day the new prices start (docs/coin-packs.md). The purchase itself:
// tests/integration/shop-price-start.test.ts.
const START = "2027-01-15T18:00:00.000Z";
const AT = Date.parse(START);
const DAY = 86_400_000;

beforeEach(() => {
  vi.useFakeTimers({ now: AT - DAY });
  resetServerClock();
});
afterEach(() => vi.useRealTimers());

describe("the server's setting", () => {
  const read = (SHOP_PRICES_FROM?: string) =>
    newPricesFrom({ SHOP_PRICES_FROM });
  it("reads a moment with its time zone", () => {
    expect(read("2027-01-15T10:00:00-08:00")).toBe(START);
    expect(read(" 2027-01-15T18:00Z ")).toBe(START);
  });
  it("reads on and off", () => {
    expect(newPricesOn({ SHOP_PRICES_FROM: "on" }, AT - DAY)).toBe(true);
    for (const off of [undefined, "", "off", "OFF", "0", "false"])
      expect(read(off), String(off)).toBeNull();
  });
  it("keeps the old prices on a typing mistake, and says so in the log", () => {
    // No time zone, a day alone, a day that doesn't exist, words.
    for (const typo of [
      "2027-01-15T10:00:00",
      "2027-01-15",
      "2027-13-45T10:00:00Z",
      "yes please",
    ]) {
      expect(read(typo), typo).toBeNull();
      const log = vi.fn();
      logPriceStart(log, { SHOP_PRICES_FROM: typo });
      expect(log.mock.calls[0][1]).toMatchObject({
        newPricesFrom: "not set",
        problem: expect.stringContaining("SHOP_PRICES_FROM"),
      });
    }
    const log = vi.fn();
    logPriceStart(log, { SHOP_PRICES_FROM: START });
    expect(log).toHaveBeenCalledWith("shop-prices", { newPricesFrom: START });
  });
  it("starts at the very moment", () => {
    const env = { SHOP_PRICES_FROM: START };
    expect(newPricesOn(env, AT - 1)).toBe(false);
    expect(newPricesOn(env, AT)).toBe(true);
  });
});

describe("the list the Shop shows", () => {
  it("is the old one until the moment, and without one", () => {
    expect(shopPricesAt(START, AT - 1)).toBe(SHOP_PRICES_1X);
    expect(shopPricesAt(START, AT)).toBe(SHOP_PRICES);
    for (const none of [null, undefined, "", "nonsense"])
      expect(shopPricesAt(none, AT + DAY)).toBe(SHOP_PRICES_1X);
    expect(pricesNow(null)).toBe(SHOP_PRICES_1X);
  });
  it("goes by the server's clock, not the phone's", () => {
    const e = { newPricesFrom: START };
    expect(pricesNow(e)).toBe(SHOP_PRICES_1X);
    // The phone is two days slow.
    noteServerTime(String(AT + DAY), Date.now(), Date.now());
    expect(pricesNow(e)).toBe(SHOP_PRICES);
  });
});

describe("an open Shop is redrawn when the new prices start", () => {
  it("rings once, at the moment", () => {
    const ring = vi.fn(() => expect(Date.now()).toBe(AT));
    const alarm = priceStartAlarm(ring);
    // Every redraw says it again.
    alarm.watch(START);
    alarm.watch(START);
    vi.advanceTimersByTime(DAY - 1);
    expect(ring).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(ring).toHaveBeenCalledTimes(1);
    alarm.watch(START);
    vi.advanceTimersByTime(60 * DAY);
    expect(ring).toHaveBeenCalledTimes(1);
  });
  it("waits months without ringing early (setTimeout holds 24.8 days)", () => {
    const ring = vi.fn();
    vi.setSystemTime(AT - 60 * DAY);
    priceStartAlarm(ring).watch(START);
    vi.advanceTimersByTime(60 * DAY - 1);
    expect(ring).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(ring).toHaveBeenCalledTimes(1);
  });
  it("follows a moment that moved, and is silent once closed", () => {
    const ring = vi.fn();
    const alarm = priceStartAlarm(ring);
    alarm.watch(START);
    alarm.watch(new Date(AT + DAY).toISOString());
    vi.advanceTimersByTime(DAY);
    expect(ring).not.toHaveBeenCalled();
    alarm.stop();
    vi.advanceTimersByTime(2 * DAY);
    alarm.watch(null);
    expect(ring).not.toHaveBeenCalled();
  });
});
