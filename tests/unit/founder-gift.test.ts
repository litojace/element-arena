import { beforeEach, expect, it, vi } from "vitest";
import {
  FOUNDER_GIFT_API,
  FOUNDER_PACK,
  FOUNDER_TOP_UP,
} from "../../packages/shared/src/founder-pack";
import type { RewardPack } from "../../apps/client/src/results/reward-pack";

// The thank-you for the Founder pack's extra coins (iap/founder-gift.ts):
// asked once an account, shown once, and the server told it was seen.
const shown: RewardPack[] = [];
vi.mock("../../apps/client/src/results/reward-pack", () => ({
  showRewardPack: async (pack: RewardPack) => void shown.push(pack),
}));
const SEEN = `${FOUNDER_GIFT_API}/seen`;
const server = (coins: number = FOUNDER_TOP_UP.coins) =>
  vi.fn(async (path: string) => (path === SEEN ? { ok: true } : { coins }));

async function load() {
  vi.resetModules();
  return import("../../apps/client/src/iap/founder-gift");
}
beforeEach(() => void (shown.length = 0));

it("says what the pack gives now, what theirs gave, and the coins that came", async () => {
  const m = await load();
  const api = server();
  expect(await m.askFounderGift("ana", api)).toBe(true);
  await m.showFounderGift("ana", api, "voltkit");
  expect(shown).toHaveLength(1);
  expect(shown[0].line).toContain("10,000");
  expect(shown[0].line).toContain("6,000");
  expect(shown[0].items.map((i) => [i.slot, i.name])).toEqual([
    ["coins", "4,000 coins"],
  ]);
  expect(FOUNDER_TOP_UP.granted + FOUNDER_TOP_UP.coins).toBe(
    FOUNDER_PACK.coins,
  );
  expect(api).toHaveBeenCalledWith(SEEN, {});
});

it("shows once, and asks the server once an account", async () => {
  const m = await load();
  const api = server();
  await m.askFounderGift("ana", api);
  await m.showFounderGift("ana", api, "voltkit");
  await m.showFounderGift("ana", api, "voltkit");
  expect(await m.askFounderGift("ana", api)).toBe(false);
  expect(shown).toHaveLength(1);
  expect(api.mock.calls.map(([path]) => path)).toEqual([
    FOUNDER_GIFT_API,
    SEEN,
  ]);
});

it("nothing due, or a server that can't answer: no panel, nothing marked", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  for (const api of [
    server(0),
    vi.fn(async () => {
      throw new Error("404");
    }),
  ]) {
    const m = await load();
    expect(await m.askFounderGift("ana", api)).toBe(false);
    await m.showFounderGift("ana", api, "voltkit");
    expect(api).toHaveBeenCalledTimes(1);
  }
  expect(shown).toEqual([]);
  warn.mockRestore();
});

it("an answer for an account that signed out meanwhile is nobody else's", async () => {
  const m = await load();
  let answer!: (v: unknown) => void;
  const slow = m.askFounderGift("ana", () => new Promise((r) => (answer = r)));
  await m.askFounderGift("ben", server(0));
  answer({ coins: FOUNDER_TOP_UP.coins });
  expect(await slow).toBe(false);
  expect(m.founderGiftDue("ben")).toBe(0);
  expect(m.founderGiftDue("ana")).toBe(0);
});
