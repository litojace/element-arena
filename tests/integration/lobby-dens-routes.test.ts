import { afterEach, beforeEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";

// Dens (migration 20261205120000): the server checks the den id before the
// database sees it, and passes on what the database answers, cleaned.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  calls: [string, Record<string, unknown>][];
beforeEach(async () => {
  accounts = fakeAccounts();
  calls = [];
  accounts.provider.rpc = async (_token, name, args) => {
    calls.push([name, args]);
    if (name === "arena_dens") return { den: "tree", owned: ["roof", "attic"] };
    if (name === "arena_choose_den") return { den: args.p_den, owned: [] };
    if (name === "arena_buy_den")
      return { den: "club", owned: [args.p_den], balance: 120 };
    throw new Error(`unexpected ${name}`);
  };
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
});
afterEach(async () => {
  await server.close();
});
const get = (token: string | null) =>
  fetch(`${url}/api/account/dens`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
const post = (path: string, token: string | null, body: unknown) =>
  fetch(`${url}/api/account/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

it("needs a login", async () => {
  expect((await get(null)).status).toBe(401);
  expect((await post("den", null, { den: "club" })).status).toBe(401);
  expect((await post("den/buy", null, { den: "roof" })).status).toBe(401);
  expect(calls).toEqual([]);
});

it("gives your dens, never cached, without ids it doesn't know", async () => {
  const { token } = accounts.add(false);
  const res = await get(token);
  expect(res.headers.get("cache-control")).toBe("no-store");
  expect(await res.json()).toEqual({ den: "tree", owned: ["roof"] });
});

it("chooses and buys a den", async () => {
  const { token } = accounts.add(false);
  const chose = await post("den", token, { den: "dojo" });
  expect(await chose.json()).toEqual({ den: "dojo", owned: [] });
  expect(calls.at(-1)).toEqual(["arena_choose_den", { p_den: "dojo" }]);
  const bought = await post("den/buy", token, { den: "space" });
  expect(await bought.json()).toEqual({
    den: "club",
    owned: ["space"],
    balance: 120,
  });
  expect(calls.at(-1)).toEqual(["arena_buy_den", { p_den: "space" }]);
});

it("refuses an id that isn't a den before the database", async () => {
  const { token } = accounts.add(false);
  for (const path of ["den", "den/buy"])
    for (const body of [
      {},
      { den: "attic" },
      { den: 3 },
      { den: "club", x: 1 },
    ])
      expect((await post(path, token, body)).status).toBe(400);
  expect(calls).toEqual([]);
});
