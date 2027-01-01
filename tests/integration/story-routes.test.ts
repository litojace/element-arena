import { afterEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { storyConfig } from "../../apps/server/src/story/config";
import { STORY_RELEASES } from "../../apps/server/src/story/releases";
import { storyReleaseProblems } from "../../packages/shared/src/story/releases";
import type { StoryStore } from "../../apps/server/src/story/store";
import { AccountError } from "../../apps/server/src/accounts";
import { fakeAccounts } from "../helpers/accounts";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { CHAPTER_1 } from "../../packages/shared/src/story/chapters/c1";
import type {
  StoryProgress,
  StoryState,
} from "../../packages/shared/src/story/progress";
import type { StoryStageReceipt } from "../../packages/shared/src/story/rewards";
import type {
  StoryCatalog,
  StoryChapter,
} from "../../packages/shared/src/story/types";

// Story mode on the game server (apps/server/src/story/): behind its
// switch (off on production, so nothing shows), only released chapters,
// only what the asking app can draw, no route that saves a stage, and a
// stage saved only when the server says it was won and it was open. That
// each reward is paid once is the database's (story-storage.test.ts).
let server: ReturnType<typeof createArenaServer> | undefined;
afterEach(async () => {
  await server?.close();
  server = undefined;
});

/** The one account the fake database calls a friend. */
const FRIEND = "00000000-0000-4000-8000-0000000000f1";

/** What the database answers for a player card's other parts. */
const CARD_ROWS: Record<string, unknown> = {
  arena_my_progress: { wins: 20, matches: 31 },
  arena_my_rating: { rating: 1000 },
  arena_raid_progress: { clears: 4, totalClears: 4 },
  arena_name_status: { canChange: true, nextChangeAt: null },
  arena_match_history: { matches: [], players: [], more: false, totals: null },
  arena_friends: {
    code: "ABCDEF12",
    friends: [{ id: FRIEND, name: "Friend" }],
    incoming: [],
    outgoing: [],
  },
};

/** A server with story mode as given, its database answers in memory. */
async function start(
  story: { enabled?: boolean; released?: string[]; catalog?: StoryCatalog },
  progress: StoryProgress = { stages: [], claims: [] },
) {
  const accounts = fakeAccounts();
  const calls: string[] = [];
  const receipts: StoryStageReceipt[] = [];
  accounts.provider.rpc = async (_token, name) => {
    calls.push(name);
    if (name === "arena_story_state") return progress;
    if (name in CARD_ROWS) return structuredClone(CARD_ROWS[name]);
    throw new Error(`unexpected ${name}`);
  };
  const store: StoryStore = {
    async progressOf() {
      calls.push("progressOf");
      return progress;
    },
    async claimed(viewer, player, refs) {
      calls.push(`claimed ${viewer === player ? "own" : "other"}`);
      if (viewer !== player && player !== FRIEND)
        throw new AccountError(
          403,
          "Only friends can see each other's stamps.",
        );
      return progress.claims.filter((ref) => refs.includes(ref));
    },
    async recordStage(receipt) {
      receipts.push(receipt);
      return {
        stars: receipt.stars,
        added: receipt.encore ? 0 : receipt.stars,
        encore: receipt.encore,
        paid: receipt.encore ? [] : [receipt.firstClear],
      };
    },
  };
  const log: [string, Record<string, unknown>][] = [];
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: (event, details) => log.push([event, details]),
    story: {
      enabled: story.enabled,
      catalog: story.catalog,
      // The test names the chapters out; the release list's rows say so.
      releases: (story.released ?? []).map((chapter) => ({
        chapter,
        released: true,
      })),
      store,
    },
  });
  await new Promise<void>((resolve) =>
    server!.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  const url = `http://127.0.0.1:${address.port}`;
  const { token, account } = accounts.add(false);
  const get = (path: string, as = token) =>
    fetch(`${url}${path}`, { headers: { Authorization: `Bearer ${as}` } });
  return { url, get, token, account, calls, receipts, log, server };
}
const json = async (r: Response) => ({
  status: r.status,
  body: await r.json(),
});
const won = (accountId: string, stageId: string, stars = 0b001) => ({
  accountId,
  stageId,
  stars,
  seconds: 70,
  champion: "terradon" as const,
});

it("is off until the switch says on, whatever is released", () => {
  const before = process.env.STORY_ENABLED;
  delete process.env.STORY_ENABLED;
  try {
    expect(storyConfig()).toMatchObject({ enabled: false });
    process.env.STORY_ENABLED = "yes";
    expect(storyConfig().enabled).toBe(false);
    process.env.STORY_ENABLED = "on";
    expect(storyConfig().enabled).toBe(true);
  } finally {
    if (before === undefined) delete process.env.STORY_ENABLED;
    else process.env.STORY_ENABLED = before;
  }
});

// Owner, 1 Jan 2027: all of it at once, in the order of the story.
it("has every chapter and the finale out together, none waiting for a day", () => {
  expect(STORY_RELEASES).toEqual(
    STORY_CHAPTERS.map(({ id }) => ({ chapter: id, released: true })),
  );
  expect(storyReleaseProblems(STORY_RELEASES, STORY_CHAPTERS)).toEqual([]);
});

it("answers as if it weren't there while switched off", async () => {
  const s = await start({ enabled: false, released: ["c1"] });
  expect(await json(await s.get("/api/story?content=1"))).toEqual({
    status: 404,
    body: { error: "Unknown API endpoint." },
  });
  // Not even a login check or a database read.
  expect(await json(await s.get("/api/story", "nobody"))).toMatchObject({
    status: 404,
  });
  expect(s.calls).toEqual([]);
  await expect(
    s.server.story.recordStage(won(s.account.id, "c1-t1")),
  ).rejects.toThrow(/isn't open yet/);
  await expect(
    s.server.story.stageToStart(s.account, "c1-t1", 1),
  ).rejects.toThrow(/isn't open yet/);
  expect(s.receipts).toEqual([]);
});

it("has no route that saves a stage", async () => {
  const s = await start({ enabled: true, released: ["c1"] });
  for (const path of ["/api/story", "/api/story/stage", "/api/story/record"]) {
    const r = await fetch(`${s.url}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${s.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(won(s.account.id, "c1-t1", 0b111)),
    });
    expect(r.status, path).toBe(404);
  }
  expect(s.receipts).toEqual([]);
});

it("asks for a login, then shows the player's own state", async () => {
  const s = await start({ enabled: true, released: ["c1"] });
  expect((await s.get("/api/story?content=1", "nobody")).status).toBe(401);
  const { status, body } = await json(await s.get("/api/story?content=1"));
  expect(status).toBe(200);
  const state = body as StoryState;
  expect(state).toMatchObject({ content: 1, needsUpdate: [], upcoming: [] });
  expect(state.chapters.map((c) => [c.id, c.open, c.stars])).toEqual([
    ["c1", true, 0],
  ]);
  const open = state.chapters[0].stages.filter((x) => x.open).map((x) => x.id);
  expect(open).toEqual(["c1-t1"]);
  expect(state.chapters[0].chests).toEqual([
    { stars: 6, claimed: false },
    { stars: 12, claimed: false },
    { stars: 18, claimed: false },
    { stars: 24, claimed: false },
  ]);
  expect(s.calls).toEqual(["arena_story_state"]);
});

it("shows nothing released, and an old app nothing it can't draw", async () => {
  const none = await start({ enabled: true, released: [] });
  expect((await json(await none.get("/api/story?content=1"))).body).toEqual({
    content: 1,
    chapters: [],
    friends: [],
    needsUpdate: [],
    upcoming: [],
  });
  await none.server.close();
  // An app from before story mode sends no content version: it is told
  // only that something it can't show is out.
  const s = await start({ enabled: true, released: ["c1"] });
  for (const path of [
    "/api/story",
    "/api/story?content=0",
    "/api/story?content=x",
  ])
    expect((await json(await s.get(path))).body, path).toEqual({
      content: 0,
      chapters: [],
      friends: [],
      needsUpdate: [{ order: 1 }],
      upcoming: [],
    });
});

it("cuts a released chapter to the stages the app knows", async () => {
  const c2: StoryChapter = {
    ...CHAPTER_1,
    id: "c2",
    order: 2,
    after: "c1",
    since: 2,
    finale: "c2-t1",
    stages: [{ ...CHAPTER_1.stages[0], id: "c2-t1", since: 2 }],
  };
  const catalog: StoryCatalog = [
    {
      ...CHAPTER_1,
      stages: [
        ...CHAPTER_1.stages,
        { ...CHAPTER_1.stages[0], id: "c1-s3", after: [], since: 2 },
      ],
    },
    c2,
  ];
  const s = await start({ enabled: true, released: ["c1", "c2"], catalog });
  const old = (await json(await s.get("/api/story?content=1")))
    .body as StoryState;
  expect(old.needsUpdate).toEqual([{ order: 2 }]);
  expect(old.chapters.map((c) => c.id)).toEqual(["c1"]);
  expect(old.chapters[0].stages.map((x) => x.id)).not.toContain("c1-s3");
  const fresh = (await json(await s.get("/api/story?content=2")))
    .body as StoryState;
  expect(fresh.needsUpdate).toEqual([]);
  expect(fresh.chapters.map((c) => c.id)).toEqual(["c1", "c2"]);
  // Chapter 2 waits for chapter 1's Keeper.
  expect(fresh.chapters[1].open).toBe(false);
  // A stage start checks the app too.
  await expect(
    s.server.story.stageToStart(s.account, "c1-s3", 1),
  ).rejects.toThrow(/Update the app to play this story stage/);
  await expect(
    s.server.story.stageToStart(s.account, "c2-t1", 1),
  ).rejects.toThrow(/Update the app to play this story stage/);
  expect(
    (await s.server.story.stageToStart(s.account, "c1-s3", 2)).stage.id,
  ).toBe("c1-s3");
});

it("saves a stage only when it is released, open and won", async () => {
  const s = await start(
    { enabled: true, released: ["c1"] },
    {
      stages: [{ id: "c1-t1", stars: 1, bestSeconds: 80, clears: 1 }],
      claims: ["stage:c1-t1"],
    },
  );
  const story = s.server.story;
  // Not released, or not a stage at all.
  await expect(story.recordStage(won(s.account.id, "c2-t1"))).rejects.toThrow(
    /That story stage isn't out yet/,
  );
  // Not open: T3 waits for T2.
  await expect(story.recordStage(won(s.account.id, "c1-t3"))).rejects.toThrow(
    /Clear the stages before this one first/,
  );
  // Not a win.
  for (const stars of [0, 2, 8])
    await expect(
      story.recordStage({ ...won(s.account.id, "c1-t2"), stars }),
    ).rejects.toThrow(/not a win/);
  await expect(
    story.recordStage({ ...won(s.account.id, "c1-t2"), seconds: 0 }),
  ).rejects.toThrow(/not a win/);
  await expect(
    story.recordStage({
      ...won(s.account.id, "c1-t2"),
      champion: "nobody" as never,
    }),
  ).rejects.toThrow(/not a win/);
  expect(s.receipts).toEqual([]);
  // T2 is open: saved, with its first clear and the chapter's chests.
  const recorded = await story.recordStage(won(s.account.id, "c1-t2", 0b101));
  expect(recorded.paid.map((p) => p.ref)).toEqual(["stage:c1-t2"]);
  expect(s.receipts).toHaveLength(1);
  expect(s.receipts[0]).toMatchObject({
    accountId: s.account.id,
    stageId: "c1-t2",
    chapterId: "c1",
    stars: 0b101,
    champion: "terradon",
    encore: false,
    firstClear: { ref: "stage:c1-t2", coins: 50, xp: 100, shards: 2 },
  });
  expect(s.receipts[0].chests.map((c) => c.ref)).toEqual([
    "chest:c1:6",
    "chest:c1:12",
    "chest:c1:18",
    "chest:c1:24",
  ]);
  // The log names the stage, never the account.
  const line = s.log.find(([event]) => event === "arena-story-stage")!;
  expect(line[1]).toEqual({
    stage: "c1-t2",
    encore: false,
    stars: 0b101,
    added: 0b101,
    paid: ["stage:c1-t2"],
    coins: 50,
  });
  expect(JSON.stringify(line)).not.toContain(s.account.id);
});

it("refuses to start with a release list that can't open", () => {
  expect(() =>
    storyConfig({ releases: [{ chapter: "c9", released: true }] }),
  ).toThrow(/release list: release row 1 \(c9\): not a chapter of the catalog/);
});

it("announces a chapter not out yet by its number and day", async () => {
  const accounts = fakeAccounts();
  accounts.provider.rpc = async () => ({ stages: [], claims: [] });
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    story: {
      enabled: true,
      releases: [{ chapter: "c1", released: false, date: "2027-01-15" }],
      store: null,
    },
  });
  await new Promise<void>((resolve) =>
    server!.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  const { token, account } = accounts.add(false);
  const r = await fetch(
    `http://127.0.0.1:${address.port}/api/story?content=1`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  expect(await r.json()).toEqual({
    content: 1,
    chapters: [],
    friends: [],
    needsUpdate: [],
    upcoming: [{ order: 1, date: "2027-01-15" }],
  });
  await expect(server.story.stageToStart(account, "c1-t1", 1)).rejects.toThrow(
    /That story stage isn't out yet/,
  );
});

it("sends the friendship levels a win reaches, worked out from saved progress", async () => {
  const at = (id: string, wonAs: string[]) => ({
    id,
    stars: 1,
    bestSeconds: 60,
    clears: 1,
    encore: false,
    wonAs,
  });
  const before = CHAPTER_1.stages
    .filter((s) => s.id !== "c1-t8")
    .map((s) => at(s.id, ["tidefin"]));
  const keeperWin = { ...won("", "c1-t8"), champion: "terradon" as const };
  const s = await start(
    { enabled: true, released: ["c1"] },
    { stages: before, claims: ["friend:wombolder:1"] },
  );
  // Told to the app as hearts.
  const { friends } = (await json(await s.get("/api/story?content=1")))
    .body as StoryState;
  expect(friends).toEqual([
    { champion: "wombolder", hearts: 0b010 },
    { champion: "terradon", hearts: 0b010 },
    { champion: "pangrove", hearts: 0b001 },
  ]);
  // The Keeper won: what it reaches, and what was reached and never paid.
  await s.server.story.recordStage({ ...keeperWin, accountId: s.account.id });
  const due = s.receipts[0].friends;
  expect(due.map((f) => f.ref)).toEqual([
    "friend:wombolder:2",
    "friend:terradon:1",
    "friend:terradon:2",
    "friend:terradon:3",
    "friend:pangrove:1",
  ]);
  expect(due.map((f) => [f.champion, f.shards])).toEqual([
    ["wombolder", 0],
    ["terradon", 0],
    ["terradon", 0],
    ["terradon", 30],
    ["pangrove", 0],
  ]);
});

it("opens a stage's Encore only after its three stars", async () => {
  const s = await start(
    { enabled: true, released: ["c1"] },
    {
      stages: [
        { id: "c1-t1", stars: 7, bestSeconds: 60, clears: 3, encore: false },
        { id: "c1-t2", stars: 3, bestSeconds: 60, clears: 1, encore: false },
      ],
      claims: ["stage:c1-t1", "stage:c1-t2"],
    },
  );
  const story = s.server.story;
  expect((await story.stageToStart(s.account, "c1-t1", 1, true)).stage.id).toBe(
    "c1-t1",
  );
  await expect(story.stageToStart(s.account, "c1-t2", 1, true)).rejects.toThrow(
    /Win all three stars first to play the Encore/,
  );
  await expect(
    story.recordStage({ ...won(s.account.id, "c1-t2"), encore: true }),
  ).rejects.toThrow(/Win all three stars first/);
  await story.recordStage({ ...won(s.account.id, "c1-t1"), encore: true });
  expect(s.receipts.map((r) => [r.stageId, r.encore])).toEqual([
    ["c1-t1", true],
  ]);
});

it("gives a card's chapter stamps to the player and their friends", async () => {
  const keeper = { stages: [], claims: ["stage:c1-t1", "stage:c1-t8"] };
  const s = await start({ enabled: true, released: ["c1"] }, keeper);
  const mine = { status: 200, body: { stamps: [{ order: 1, gold: false }] } };
  expect(await json(await s.get("/api/story/stamps"))).toEqual(mine);
  expect(await json(await s.get(`/api/story/stamps?player=${FRIEND}`))).toEqual(
    mine,
  );
  expect(
    (
      await s.get(
        "/api/story/stamps?player=00000000-0000-4000-8000-0000000000f2",
      )
    ).status,
  ).toBe(403);
  expect((await s.get("/api/story/stamps?player=kai")).status).toBe(400);
  expect((await s.get("/api/story/stamps", "nobody")).status).toBe(401);
});

it("has no stamps while switched off or before a chapter is out", async () => {
  const done = { stages: [], claims: ["stage:c1-t8", "chest:c1:24"] };
  const off = await start({ enabled: false, released: ["c1"] }, done);
  expect((await off.get("/api/story/stamps")).status).toBe(404);
  expect(off.calls).toEqual([]);
  await server?.close();
  const none = await start({ enabled: true }, done);
  expect(await json(await none.get("/api/story/stamps"))).toEqual({
    status: 200,
    body: { stamps: [] },
  });
  expect(none.calls).toEqual([]);
});

// The App Store's version 1.0 (built from 1957671) knows no stamps and asks
// no story route. Stamps have a route of their own, so everything its cards
// read stays as it was.
it("changes nothing an older app's player card reads", async () => {
  const PATHS = [
    "/api/progress",
    "/api/raids",
    "/api/account/name",
    "/api/friends",
    `/api/matches/history?player=${FRIEND}`,
  ];
  const cardOf = async (enabled: boolean) => {
    const s = await start(
      { enabled, released: ["c1"] },
      { stages: [], claims: ["stage:c1-t8", "chest:c1:24"] },
    );
    const answers = [];
    for (const path of PATHS) {
      const answer = await json(await s.get(path));
      expect(answer.status, path).toBe(200);
      answers.push(answer.body);
    }
    expect(
      s.calls.filter((c) => /^claimed|^arena_story|^progressOf/.test(c)),
    ).toEqual([]);
    await server?.close();
    return answers;
  };
  expect(await cardOf(true)).toEqual(await cardOf(false));
});

it("never opens an Encore of a stage that has none, three stars or not", async () => {
  const [c1] = STORY_CHAPTERS;
  const stages = c1.stages.map((stage) =>
    stage.id === "c1-t1" ? { ...stage, encore: null } : stage,
  );
  const s = await start(
    { enabled: true, released: ["c1"], catalog: [{ ...c1, stages }] },
    {
      stages: [
        { id: "c1-t1", stars: 7, bestSeconds: 60, clears: 3, encore: false },
      ],
      claims: ["stage:c1-t1"],
    },
  );
  const { story } = s.server;
  const { id } = s.account;
  await expect(story.stageToStart(s.account, "c1-t1", 1, true)).rejects.toThrow(
    /has no Encore/,
  );
  await expect(
    story.recordStage({ ...won(id, "c1-t1"), encore: true }),
  ).rejects.toThrow(/has no Encore/);
  expect(s.receipts).toEqual([]);
  expect((await story.stageToStart(s.account, "c1-t1", 1)).stage.id).toBe(
    "c1-t1",
  );
});
