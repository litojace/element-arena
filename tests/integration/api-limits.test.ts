import { afterEach, expect, it, vi } from "vitest";
import type { Request } from "express";
import { createArenaServer } from "../../apps/server/src/server";
import { API_LIMITS, ApiLimits } from "../../apps/server/src/limits/api-limits";
import { RefillLimits } from "../../apps/server/src/limits/refill";
import { fakeAccounts } from "../helpers/accounts";

/**
 * A player taps fast, a family shares one address, and neither may hear
 * "too many requests" (owner, 30 Dec); a flood still does.
 */
let server: ReturnType<typeof createArenaServer> | undefined;
afterEach(async () => {
  await server?.close();
  server = undefined;
  vi.useRealTimers();
});
async function setup() {
  // The server's clock stands still: a player's allowance gains a request
  // every 250 ms, and one that came between a flood and the next question
  // let that question through (#2127's run, 30 Dec).
  vi.useFakeTimers({ toFake: ["Date"] });
  const accounts = fakeAccounts();
  accounts.provider.rpc = async () => ({});
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((r) => server!.http.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(server.http.address() as { port: number }).port}`;
  const ask = (token: string, path = "/api/account", body?: unknown) =>
    fetch(url + path, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  /** How many of `count` requests were let through. */
  const through = async (count: number, ...rest: Parameters<typeof ask>) => {
    let ok = 0;
    for (let i = 0; i < count; i += 20)
      for (const r of await Promise.all(
        Array.from({ length: Math.min(20, count - i) }, () => ask(...rest)),
      ))
        if (r.status !== 429) ok++;
    return ok;
  };
  return { accounts, ask, through };
}

it("counts signed-in players by account: two at one address each have their own", async () => {
  const { accounts, ask, through } = await setup();
  const [one, two] = [accounts.add(false), accounts.add(false)];
  // Both together ask for more than the 120 an address had before.
  expect(await through(150, one.token)).toBe(150);
  expect(await through(150, two.token)).toBe(150);
  // One who floods is stopped, and told when to come back: soon.
  expect(await through(200, one.token)).toBeLessThan(120);
  const over = await ask(one.token);
  expect(over.status).toBe(429);
  expect(Number(over.headers.get("Retry-After"))).toBe(1);
  // The other one never notices.
  expect((await ask(two.token)).status).toBe(200);
});

it("holds made-up logins to the small allowance, and doesn't let them borrow a player's", async () => {
  const { accounts, through } = await setup();
  const player = accounts.add(false);
  expect(await through(5, player.token)).toBe(5);
  let n = 0;
  let ok = 0;
  for (let i = 0; i < 200; i++) ok += await through(1, `made-up-${n++}`);
  expect(ok).toBe(API_LIMITS.unverified);
  expect(await through(5, player.token)).toBe(5);
});

it("a login refused later counts as one not accepted again", async () => {
  const { accounts } = await setup();
  const limits = new ApiLimits();
  const watched = limits.watching(accounts.provider);
  const { token, account } = accounts.add(false);
  expect(limits.accountOf(token)).toBeNull();
  await watched.authenticate(token);
  expect(limits.accountOf(token)).toBe(account.id);
  accounts.users.delete(token);
  await watched.authenticate(token);
  expect(limits.accountOf(token)).toBeNull();
});

it("reports, codes and purchases have smaller limits of their own", async () => {
  const { accounts, ask, through } = await setup();
  const { token } = accounts.add(false);
  await ask(token);
  expect(await through(40, token, "/api/reports", { x: 1 })).toBe(10);
  expect(await through(40, token, "/api/friends/request", { x: 1 })).toBe(20);
  expect(await through(100, token, "/api/shop/buy", { x: 1 })).toBe(60);
  // Wearing things isn't held back by any of them.
  expect((await ask(token, "/api/economy")).status).toBe(200);
});

it("a whole address has a ceiling, however many players it holds", () => {
  const limits = new ApiLimits();
  const request = (token: string) =>
    ({
      method: "GET",
      path: "/account",
      get: () => `Bearer ${token}`,
    }) as unknown as Request;
  let through = 0;
  for (let player = 0; player < 10; player++) {
    limits.learn(`t${player}`, `account-${player}`, 0);
    for (let i = 0; i < 100; i++)
      if (!limits.take(request(`t${player}`), "one", 0).wait) through++;
  }
  expect(through).toBe(API_LIMITS.address);
  expect(limits.take(request("t1"), "another", 0).wait).toBe(0);
});

it("an allowance fills up again a little at a time", () => {
  const limits = new RefillLimits(2, 60);
  expect([limits.take("a", 0), limits.take("a", 0)]).toEqual([0, 0]);
  expect(limits.take("a", 0)).toBe(1000);
  expect(limits.take("a", 400)).toBe(600);
  expect(limits.take("a", 1000)).toBe(0);
  expect(limits.take("b", 1000)).toBe(0);
  // Work a request brought with it is paid back before the next one.
  limits.spend("b", 3, 1000);
  expect(limits.take("b", 1000)).toBe(3000);
  // Never more than the burst, however long the wait.
  for (const ok of [0, 0]) expect(limits.take("a", 1e9)).toBe(ok);
  expect(limits.take("a", 1e9)).toBeGreaterThan(0);
});
