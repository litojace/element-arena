import { afterEach, beforeEach, expect, it, vi } from "vitest";
import express from "express";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createArenaServer } from "../../apps/server/src/server";
import type {
  AchievementStore,
  ClaimAnswer,
  Standing,
} from "../../apps/server/src/achievements/store";
import { installAchievementRoutes } from "../../apps/server/src/achievements/routes";
import type { AchievementCatalogue } from "../../apps/server/src/achievements/plan";
import { AccountError } from "../../apps/server/src/accounts";
import {
  achievementClaimedSchema,
  achievementStateSchema,
} from "../../packages/shared/src/index";
import { fakeAccounts } from "../helpers/accounts";

// The achievements' routes (apps/server/src/achievements/routes.ts): who may
// ask, what shape, what a player is never told, and who hears of a payment.
// What the database decides is in achievements-claims.test.ts.
const STANDING: Standing = {
  counts: { wins: 3, "night-owl": 1 },
  done: ["first:1"],
  claimed: [],
  medals: 1,
};
const words = { name: "Night Owl", goal: "Win at midnight." };
const CATALOGUE: AchievementCatalogue = {
  cards: [
    {
      id: "first",
      section: "battle",
      metric: "wins",
      steps: [{ at: 1, tier: "common", coins: 50 }],
    },
  ],
  milestones: [],
  sections: [],
  secrets: [
    {
      id: "owl",
      metric: "night-owl",
      steps: [{ at: 2, tier: "epic", coins: 300 }],
      hint: "h1",
      words: {
        en: words,
        vi: words,
        es: words,
        "zh-Hans": words,
        ja: words,
        ko: words,
      },
    },
  ],
};
let http: Server | undefined,
  accounts: ReturnType<typeof fakeAccounts>,
  standing: Standing,
  answer: Partial<ClaimAnswer>,
  asked: (string[] | null)[],
  told: string[],
  logged: [string, Record<string, unknown>][];
const store: AchievementStore = {
  standing: async () => standing,
  claim: async (_id, refs) => {
    asked.push(refs && [...refs]);
    return {
      claims: [],
      coins: 0,
      balance: 10,
      state: standing,
      ...answer,
    };
  },
  count: async () => {},
};
async function open(on: AchievementStore | null = store) {
  const app = express();
  app.use(express.json());
  installAchievementRoutes(
    app,
    accounts.provider,
    on ?? undefined,
    {
      onPlayerChanged: (id) => told.push(id),
      log: (event, details) => logged.push([event, details]),
    },
    CATALOGUE,
  );
  app.use(
    (
      error: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) =>
      void res
        .status(error instanceof AccountError ? error.status : 400)
        .json({ error: String(error) }),
  );
  await new Promise<void>((resolve) => {
    http = app.listen(0, "127.0.0.1", resolve);
  });
  const url = `http://127.0.0.1:${(http!.address() as AddressInfo).port}`;
  return (path: string, token?: string, body?: unknown) =>
    fetch(`${url}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
}
beforeEach(() => {
  accounts = fakeAccounts();
  standing = structuredClone(STANDING);
  answer = {};
  asked = [];
  told = [];
  logged = [];
});
afterEach(
  () =>
    new Promise<void>((resolve) => {
      if (!http) return resolve();
      http.close(() => resolve());
      http = undefined;
    }),
);

it("tells a player how far they are, and only how many secrets there are", async () => {
  const ask = await open();
  const r = await ask("/api/achievements", accounts.add().token);
  expect(r.status).toBe(200);
  expect(r.headers.get("cache-control")).toBe("no-store");
  const text = await r.text();
  expect(text).not.toMatch(/owl/i);
  expect(achievementStateSchema.parse(JSON.parse(text))).toEqual({
    counts: { wins: 3 },
    done: ["first:1"],
    claimed: [],
    medals: 1,
    secrets: { total: 1, found: [], hidden: ["h1"] },
  });
});

it("sends a secret whole once it is found", async () => {
  standing.done.push("owl:2");
  const ask = await open();
  const r = await ask("/api/achievements", accounts.add().token);
  const state = achievementStateSchema.parse(await r.json());
  expect(state.secrets.found).toMatchObject([
    { ref: "owl:2", tier: "epic", coins: 300, words: { en: words } },
  ]);
});

it("a secret not found yet answers a claim as if there were none", async () => {
  const none = { coins: 0, titles: [], items: [], owed: [] };
  answer.claims = [
    { ref: "owl:2", outcome: "not-yet", ...none },
    { ref: "first:1", outcome: "not-yet", ...none },
  ];
  const ask = await open();
  const r = await ask("/api/achievements/claim", accounts.add().token, {
    refs: ["owl:2", "first:1"],
  });
  const claimed = achievementClaimedSchema.parse(await r.json());
  expect(claimed.claims.map((c) => c.outcome)).toEqual(["unknown", "not-yet"]);
  expect(told).toEqual([]);
  expect(logged).toEqual([]);
});

it("tells the player's games after a payment, and logs no account", async () => {
  answer = {
    claims: [
      {
        ref: "first:1",
        outcome: "paid",
        coins: 50,
        titles: [],
        items: [],
        owed: [],
      },
    ],
    coins: 50,
  };
  const ask = await open();
  const { token, account } = accounts.add();
  const r = await ask("/api/achievements/claim", token, { refs: ["first:1"] });
  expect(r.status).toBe(200);
  expect(asked).toEqual([["first:1"]]);
  expect(told).toEqual([account.id]);
  expect(logged).toEqual([
    ["arena-achievement-claim", { paid: ["first:1"], coins: 50 }],
  ]);
});

it("asks the database for everything that waits, never the phone", async () => {
  const ask = await open();
  const r = await ask("/api/achievements/claim", accounts.add().token, {
    all: true,
  });
  expect(r.status).toBe(200);
  expect(asked).toEqual([null]);
});

it("refuses a missing login, and anything that isn't a list of refs", async () => {
  const ask = await open();
  expect((await ask("/api/achievements")).status).toBe(401);
  const { token } = accounts.add();
  for (const body of [
    {},
    { refs: [] },
    { refs: ["first"] },
    { all: false },
    { all: true, refs: ["first:1"] },
    { refs: ["first:1"], counts: { wins: 999 } },
    { refs: Array.from({ length: 401 }, (_, i) => `first:${i}`) },
  ])
    expect((await ask("/api/achievements/claim", token, body)).status).toBe(
      400,
    );
  expect(asked).toEqual([]);
});

it("says it isn't ready without a database", async () => {
  const ask = await open(null);
  const token = accounts.add().token;
  expect((await ask("/api/achievements", token)).status).toBe(503);
});

it("tells the Lobby how many wait, and the economy comes without it when it can't", async () => {
  const economy = { balance: 5 };
  accounts.provider.rpc = async () => economy;
  const quiet = vi.spyOn(console, "log").mockImplementation(() => {});
  for (const [standing, waiting] of [
    [async () => ({ ...STANDING, done: ["a:1", "b:1"], claimed: ["a:1"] }), 1],
    [async () => Promise.reject(new Error("down")), undefined],
  ] as const) {
    const server = createArenaServer({
      accounts: accounts.provider,
      autoTick: false,
      achievementStore: { ...store, standing },
    });
    await new Promise<void>((resolve) =>
      server.http.listen(0, "127.0.0.1", resolve),
    );
    try {
      const { port } = server.http.address() as AddressInfo;
      const r = await fetch(`http://127.0.0.1:${port}/api/economy`, {
        headers: { Authorization: `Bearer ${accounts.add().token}` },
      });
      expect(r.status).toBe(200);
      const body = (await r.json()) as Record<string, unknown>;
      expect(body).toMatchObject(economy);
      expect(body.achievementsWaiting).toBe(waiting);
    } finally {
      await server.close();
    }
  }
  quiet.mockRestore();
});

it("is there on the real server, with the game's own catalogue", async () => {
  const server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    achievementStore: {
      ...store,
      standing: async (_id, plan) => ({
        counts: Object.fromEntries(
          Object.keys(plan.metrics).map((m) => [m, 0]),
        ),
        done: [],
        claimed: [],
        medals: 0,
      }),
    },
  });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  try {
    const { port } = server.http.address() as AddressInfo;
    const r = await fetch(`http://127.0.0.1:${port}/api/achievements`, {
      headers: { Authorization: `Bearer ${accounts.add().token}` },
    });
    expect(r.status).toBe(200);
    const state = achievementStateSchema.parse(await r.json());
    expect(state.counts).toHaveProperty("pvpWins", 0);
  } finally {
    await server.close();
  }
});
