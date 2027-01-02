import { afterEach, beforeEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { rankingsSchema } from "../../packages/shared/src/rankings/api";
import type { RankingStore } from "../../apps/server/src/rankings/store";
import { fakeAccounts } from "../helpers/accounts";

// GET /api/rankings: needs a login, and counts for that login only.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  asked: string[];
async function start(rankingStore: RankingStore | null) {
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    rankingStore,
  });
  await new Promise<void>((done) => server.http.listen(0, "127.0.0.1", done));
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  return `http://127.0.0.1:${address.port}/api/rankings`;
}
const store: RankingStore = {
  async of(accountId) {
    asked.push(accountId);
    const counts = { spire: 24, fishing: 2, together: 8, wins: { voltkit: 3 } };
    return {
      me: { ...counts, kindness: 4, mastery: { voltkit: 9 } },
      friends: [{ id: "f", name: "Aria", avatar: null, ...counts }],
    };
  },
};
beforeEach(() => {
  accounts = fakeAccounts();
  asked = [];
});
afterEach(() => server.close());

it("needs a login", async () => {
  expect((await fetch(await start(store))).status).toBe(401);
  expect(asked).toEqual([]);
});

it("counts for the signed-in player, whoever the request names", async () => {
  const { token, account } = accounts.add(false);
  const url = await start(store);
  const res = await fetch(`${url}?player=somebody-else`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.status).toBe(200);
  expect(res.headers.get("cache-control")).toBe("no-store");
  expect(rankingsSchema.parse(await res.json()).me.spire).toBe(24);
  expect(asked).toEqual([account.id]);
});

it("says so when the server has no database", async () => {
  const { token } = accounts.add(false);
  const res = await fetch(await start(null), {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.status).toBe(503);
});
