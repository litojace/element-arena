import { afterEach, beforeEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { WARDROBE_SEEN_MAX } from "../../packages/shared/src/wardrobe";
import { fakeAccounts } from "../helpers/accounts";

// The Wardrobe's NEW marks over the wire (docs/wardrobe-new-marks.md): a
// login is needed, what the client sends is checked before the database
// sees it, and the database's answer comes back as it is.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  calls: [string, Record<string, unknown>][];
beforeEach(async () => {
  accounts = fakeAccounts();
  calls = [];
  accounts.provider.rpc = async (_token, name, args) => {
    calls.push([name, args]);
    if (name === "arena_wardrobe_new") return ["galaxy-aura", "candy-frame"];
    if (name === "arena_wardrobe_seen") return ["candy-frame"];
    throw new Error(`unexpected ${name}`);
  };
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}/api/wardrobe`;
});
afterEach(async () => {
  await server.close();
});
const login = (token: string | null): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};
const list = (token: string | null) =>
  fetch(`${url}/new`, { headers: login(token) });
const seen = (token: string | null, body: unknown) =>
  fetch(`${url}/seen`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...login(token) },
    body: JSON.stringify(body),
  });

it("needs a login", async () => {
  expect((await list(null)).status).toBe(401);
  expect((await seen(null, { items: ["galaxy-aura"] })).status).toBe(401);
  expect(calls).toEqual([]);
});

it("lists the new items and takes the ones looked at", async () => {
  const { token } = accounts.add(false);
  const answer = await list(token);
  expect(answer.headers.get("cache-control")).toBe("no-store");
  expect(await answer.json()).toEqual(["galaxy-aura", "candy-frame"]);
  const left = await seen(token, { items: ["galaxy-aura"] });
  expect(await left.json()).toEqual(["candy-frame"]);
  expect(calls).toEqual([
    ["arena_wardrobe_new", {}],
    ["arena_wardrobe_seen", { p_items: ["galaxy-aura"] }],
  ]);
});

it("refuses what isn't a list of item ids before the database", async () => {
  const { token } = accounts.add(false);
  for (const body of [
    {},
    { items: [] },
    { items: "galaxy-aura" },
    { items: [7] },
    { items: ["Not an id!"] },
    { items: ["x".repeat(81)] },
    { items: Array.from({ length: WARDROBE_SEEN_MAX + 1 }, (_, i) => `i${i}`) },
    { items: ["galaxy-aura"], account: "x" },
  ])
    expect((await seen(token, body)).status).toBe(400);
  expect(calls).toEqual([]);
});
