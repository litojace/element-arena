import { afterEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";

// Keepers in your den (apps/server/src/den-keepers.ts): the server works out
// who you befriended from your won stages, and only while story mode is on.
let server: ReturnType<typeof createArenaServer> | undefined;
afterEach(async () => {
  await server?.close();
  server = undefined;
});

async function start(enabled: boolean, won: string[]) {
  const accounts = fakeAccounts();
  const calls: [string, Record<string, unknown>][] = [];
  let choice: Record<string, unknown> = { home: [], met: [] };
  accounts.provider.rpc = async (_token, name, args) => {
    calls.push([name, args]);
    if (name === "arena_den_keepers_choose")
      choice = { home: args.p_home, met: args.p_met };
    if (name.startsWith("arena_den_keeper"))
      return {
        progress: {
          stages: won.map((id) => ({
            id,
            stars: 1,
            bestSeconds: 60,
            clears: 1,
            encore: false,
          })),
          claims: [],
        },
        ...choice,
      };
    throw new Error(`unexpected ${name}`);
  };
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    story: { enabled },
  });
  await new Promise<void>((resolve) =>
    server!.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  const { token } = accounts.add(false);
  const ask = (body?: unknown, as: string | null = token) =>
    fetch(`http://127.0.0.1:${address.port}/api/account/den-keepers`, {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        ...(as ? { Authorization: `Bearer ${as}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  return { ask, calls };
}

it("needs a login", async () => {
  const { ask, calls } = await start(true, ["c1-t8"]);
  expect((await ask(undefined, null)).status).toBe(401);
  expect((await ask({ keeper: "grumblecrag", home: false }, null)).status).toBe(
    401,
  );
  expect(calls).toEqual([]);
});

it("while story mode is off nobody has any, and the database isn't asked", async () => {
  const { ask, calls } = await start(false, ["c1-t8"]);
  expect(await (await ask()).json()).toEqual({
    friends: [],
    home: [],
    waiting: [],
  });
  expect((await ask({ keeper: "grumblecrag", home: false })).status).toBe(404);
  expect(calls).toEqual([]);
});

it("gives the Keeper of a won finale, and keeps who is in", async () => {
  const { ask, calls } = await start(true, ["c1-t1", "c1-t8"]);
  const got = await ask();
  expect(got.headers.get("cache-control")).toBe("no-store");
  expect(await got.json()).toEqual({
    friends: ["grumblecrag"],
    home: ["grumblecrag"],
    waiting: [],
  });
  const sent = await ask({ keeper: "grumblecrag", home: false });
  expect(await sent.json()).toEqual({
    friends: ["grumblecrag"],
    home: [],
    waiting: [],
  });
  expect(calls.at(-1)).toEqual([
    "arena_den_keepers_choose",
    { p_home: [], p_met: ["grumblecrag"] },
  ]);
});

it("refuses a Keeper you haven't befriended, and what is no Keeper", async () => {
  const { ask, calls } = await start(true, ["c1-t1"]);
  expect((await ask({ keeper: "grumblecrag", home: false })).status).toBe(409);
  for (const body of [
    {},
    { keeper: "attic", home: true },
    { keeper: "toString", home: true },
    { keeper: "grumblecrag" },
    { keeper: "grumblecrag", home: true, x: 1 },
  ])
    expect((await ask(body)).status).toBe(400);
  expect(calls.map(([name]) => name)).not.toContain("arena_den_keepers_choose");
});
