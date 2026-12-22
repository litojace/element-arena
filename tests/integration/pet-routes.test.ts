import { afterEach, beforeEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";

// The pet routes (migration 20261203100000): signed-in players only, each
// body checked before the database is asked, and the database's answer
// passed on as `pets`.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  calls: [string, unknown][];
const STATE = { pets: {}, skins: [], active: null, wearing: {}, balance: 5 };
beforeEach(async () => {
  accounts = fakeAccounts();
  calls = [];
  accounts.provider.rpc = async (_token, name, args) => {
    calls.push([name, args]);
    return STATE;
  };
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
});
afterEach(async () => server.close());
const post = (path: string, body: unknown, token?: string) =>
  fetch(`${url}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

it("needs a signed-in player", async () => {
  expect((await fetch(`${url}/api/pets`)).status).toBe(401);
  expect((await post("/api/pets/try", { species: "quillpup" })).status).toBe(
    401,
  );
  expect(calls).toEqual([]);
});

it("reads your pets, never cached", async () => {
  const { token } = accounts.add(false);
  const res = await fetch(`${url}/api/pets`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.status).toBe(200);
  expect(res.headers.get("cache-control")).toBe("no-store");
  expect(await res.json()).toEqual(STATE);
  expect(calls).toEqual([["arena_pet_state", {}]]);
});

it("passes each change to its database call", async () => {
  const { token } = accounts.add(false);
  const cases: [string, unknown, string, unknown][] = [
    [
      "/api/pets/try",
      { species: "sproutling" },
      "arena_pet_try",
      { p_species: "sproutling" },
    ],
    [
      "/api/pets/rent",
      { species: "shellkin", plan: "month" },
      "arena_pet_rent",
      { p_species: "shellkin", p_plan: "month" },
    ],
    [
      "/api/pets/skin",
      { skin: "pet-quillpup-dj" },
      "arena_pet_buy_skin",
      { p_skin: "pet-quillpup-dj" },
    ],
    [
      "/api/pets/choose",
      { species: "quillpup", skin: "pet-quillpup-dj" },
      "arena_pet_choose",
      { p_species: "quillpup", p_skin: "pet-quillpup-dj" },
    ],
    [
      "/api/pets/choose",
      { species: null, skin: null },
      "arena_pet_choose",
      { p_species: null, p_skin: null },
    ],
  ];
  for (const [path, body, name, args] of cases) {
    calls = [];
    const res = await post(path, body, token);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, pets: STATE });
    expect(calls).toEqual([[name, args]]);
  }
});

it("refuses a body it doesn't know before asking the database", async () => {
  const { token } = accounts.add(false);
  const bad: [string, unknown][] = [
    ["/api/pets/try", { species: "dragon" }],
    ["/api/pets/try", { species: "quillpup", extra: 1 }],
    ["/api/pets/rent", { species: "quillpup", plan: "year" }],
    ["/api/pets/rent", { species: "quillpup" }],
    ["/api/pets/skin", { skin: "galaxy-aura" }],
    ["/api/pets/skin", { skin: "pet-x'; drop table" }],
    ["/api/pets/choose", { species: "quillpup" }],
  ];
  for (const [path, body] of bad) {
    const res = await post(path, body, token);
    expect(res.status, `${path} ${JSON.stringify(body)}`).toBe(400);
  }
  expect(calls).toEqual([]);
});
