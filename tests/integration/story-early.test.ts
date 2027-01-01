import { afterEach, describe, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { AccountError } from "../../apps/server/src/accounts";
import { storyDoor } from "../../apps/server/src/story/access";
import {
  logEarlyAccounts,
  readEarlyAccounts,
} from "../../apps/server/src/story/early-accounts";
import {
  storyConfig,
  type StoryConfig,
} from "../../apps/server/src/story/config";
import type { StoryStore } from "../../apps/server/src/story/store";
import type { Account } from "../../packages/shared/src/accounts";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  NO_STORY_PROGRESS,
  progressWith,
  type StoryProgress,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import type { StoryStageReceipt } from "../../packages/shared/src/story/rewards";
import { fakeAccounts } from "../helpers/accounts";

// The story before it opens to players (apps/server/src/story/access.ts):
// an admin account plays all of it, so does one the server's setting names,
// and nobody else can tell it is there.
// (Starting a stage over the game connection: story-stages.test.ts.)
let server: ReturnType<typeof createArenaServer> | undefined;
afterEach(async () => {
  await server?.close();
  server = undefined;
});

const PATHS = [`/api/story?content=${STORY_CONTENT}`, "/api/story/stamps"];
/** What a path the server doesn't have answers. */
const NOWHERE = { status: 404, body: { error: "Unknown API endpoint." } };

/** The server as production has it: no STORY_ENABLED, nothing released. */
async function start(
  story: Partial<StoryConfig> = {},
  progress: StoryProgress = NO_STORY_PROGRESS,
) {
  const accounts = fakeAccounts();
  const receipts: StoryStageReceipt[] = [];
  const reads: string[] = [];
  accounts.provider.rpc = async (_token, name) => {
    reads.push(name);
    if (name === "arena_story_state") return { stages: [], claims: [] };
    throw new Error(`unexpected ${name}`);
  };
  const store: StoryStore = {
    progressOf: async () => progress,
    claimed: async () => [],
    async recordStage(receipt) {
      receipts.push(receipt);
      return {
        stars: receipt.stars,
        added: receipt.stars,
        encore: false,
        paid: [receipt.firstClear],
      };
    },
  };
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    story: { enabled: false, ...story, store },
  });
  await new Promise<void>((done) => server!.http.listen(0, "127.0.0.1", done));
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  const url = `http://127.0.0.1:${address.port}`;
  const get = async (path: string, token?: string) => {
    const r = await fetch(`${url}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return { status: r.status, body: await r.json() };
  };
  return { accounts, get, reads, receipts, story: server.story };
}
const won = (accountId: string, early?: boolean) => ({
  accountId,
  stageId: "c1-t1",
  stars: 1,
  seconds: 70,
  champion: "terradon" as const,
  early,
});

describe("before the story opens to players", () => {
  it("shows an admin every chapter the server has", async () => {
    const s = await start();
    const { token } = s.accounts.add(true);
    const { status, body } = await s.get(PATHS[0], token);
    expect(status).toBe(200);
    expect(body.chapters.map((c: { id: string }) => c.id)).toEqual(
      STORY_CHAPTERS.map((c) => c.id),
    );
    expect(await s.get(PATHS[1], token)).toEqual({
      status: 200,
      body: { stamps: [] },
    });
  });

  it("answers everyone else as if it weren't there", async () => {
    const s = await start();
    const as = (admin: boolean, change: Partial<Account> = {}) => {
      const { token, account } = s.accounts.add(admin);
      Object.assign(account, change);
      return token;
    };
    const askers: Record<string, string | undefined> = {
      "nobody signed in": undefined,
      "a login that isn't one": "nobody",
      "a guest": as(false, { guest: true }),
      "a player": as(false),
      "a suspended player": as(false, { suspended: true }),
      "a suspended admin": as(true, { suspended: true }),
    };
    for (const [who, token] of Object.entries(askers))
      for (const path of PATHS)
        expect(await s.get(path, token), `${who}, ${path}`).toEqual(NOWHERE);
    expect(s.reads).toEqual([]);
  });

  it("is closed, not open, when the login can't be checked", async () => {
    const s = await start();
    const { token } = s.accounts.add(true);
    s.accounts.provider.authenticate = async () => {
      throw new AccountError(503, "The database can't be reached.");
    };
    for (const path of PATHS) expect(await s.get(path, token)).toEqual(NOWHERE);
  });

  it("starts and saves a stage for an admin, and for nobody else", async () => {
    const s = await start();
    const { account: admin } = s.accounts.add(true);
    const { account: player } = s.accounts.add(false);
    const begun = await s.story.stageToStart(admin, "c1-t1", STORY_CONTENT);
    expect(begun).toMatchObject({ stage: { id: "c1-t1" }, early: true });
    await s.story.recordStage(won(admin.id, begun.early));
    expect(s.receipts.map((r) => r.stageId)).toEqual(["c1-t1"]);
    await expect(
      s.story.stageToStart(player, "c1-t1", STORY_CONTENT),
    ).rejects.toThrow(/isn't open yet/);
    await expect(s.story.recordStage(won(player.id))).rejects.toThrow(
      /isn't open yet/,
    );
    expect(s.receipts).toHaveLength(1);
  });

  it("keeps an admin's Keepers' notes silent: the whole Plaza would hear them", async () => {
    const [chapter] = STORY_CHAPTERS;
    const progress = progressWith(NO_STORY_PROGRESS, {
      stageId: chapter.finale,
      stars: 1,
      champion: "terradon",
    });
    const releases = [{ chapter: chapter.id, released: true }];
    const notesOf = async (enabled: boolean) => {
      const s = await start({ enabled, releases }, progress);
      const notes = await s.story.notesOf(s.accounts.add(true).account.id);
      await server!.close();
      return notes;
    };
    expect(await notesOf(false)).toEqual([]);
    // Once the story is open to every player, they ring.
    expect(await notesOf(true)).toEqual(["do"]);
  });

  it("closes for an admin too once the constant is off", async () => {
    const s = await start({ openToAdmins: false });
    const { token, account } = s.accounts.add(true);
    for (const path of PATHS) expect(await s.get(path, token)).toEqual(NOWHERE);
    await expect(
      s.story.stageToStart(account, "c1-t1", STORY_CONTENT),
    ).rejects.toThrow(/isn't open yet/);
    await expect(s.story.recordStage(won(account.id, true))).rejects.toThrow(
      /isn't open yet/,
    );
  });
});

describe("an account the server's setting names", () => {
  // The first account the fake provider makes.
  const NAMED = "00000000-0000-4000-8000-000000000001";
  const named = { earlyAccounts: new Set([NAMED]) };

  it("gets every chapter early, and the player beside it nothing", async () => {
    const s = await start(named);
    const { token, account } = s.accounts.add(false);
    expect(account.id).toBe(NAMED);
    const other = s.accounts.add(false);
    const { status, body } = await s.get(PATHS[0], token);
    expect(status).toBe(200);
    expect(body.chapters.map((c: { id: string }) => c.id)).toEqual(
      STORY_CHAPTERS.map((c) => c.id),
    );
    for (const path of PATHS) {
      expect(await s.get(path, other.token)).toEqual(NOWHERE);
      expect(await s.get(path)).toEqual(NOWHERE);
    }
  });

  it("starts a stage and saves it, with admins let in or not", async () => {
    for (const openToAdmins of [true, false]) {
      const s = await start({ ...named, openToAdmins });
      const { account } = s.accounts.add(false);
      const begun = await s.story.stageToStart(account, "c1-t1", STORY_CONTENT);
      expect(begun.early).toBe(true);
      await s.story.recordStage(won(account.id, begun.early));
      expect(s.receipts.map((r) => r.stageId)).toEqual(["c1-t1"]);
      // The setting lets in whom it names, not the admins.
      const admin = s.accounts.add(true);
      expect((await s.get(PATHS[0], admin.token)).status).toBe(
        openToAdmins ? 200 : 404,
      );
      await server!.close();
    }
  });

  it("may begin at any chapter and level, and saves what it wins there", async () => {
    const s = await start(named);
    const { token, account } = s.accounts.add(false);
    const admin = s.accounts.add(true);
    type Chapter = { id: string; open: boolean; stages: { open: boolean }[] };
    const stateFor = async (who: string) => (await s.get(PATHS[0], who)).body;
    const mine = await stateFor(token);
    expect(mine.anyLevel).toBe(true);
    expect(mine.chapters.every((c: Chapter) => c.open)).toBe(true);
    // (Within a chapter the road is still walked in order.)
    for (const c of mine.chapters as Chapter[])
      expect([c.stages[0].open, c.stages[1].open]).toEqual([true, false]);
    const last = STORY_CHAPTERS.at(-1)!.stages[0].id;
    const begun = await s.story.stageToStart(account, last, STORY_CONTENT);
    await s.story.recordStage({
      ...won(account.id, begun.early),
      stageId: last,
    });
    expect(s.receipts.map((r) => r.stageId)).toEqual([last]);

    // An admin tries the story as players will: in order, from its level.
    const admins = await stateFor(admin.token);
    expect(admins).not.toHaveProperty("anyLevel");
    expect(admins.chapters.map((c: Chapter) => c.open)).toEqual(
      STORY_CHAPTERS.map((_, i) => i === 0),
    );
    await expect(
      s.story.stageToStart(admin.account, last, STORY_CONTENT),
    ).rejects.toThrow(/before this one/);
  });

  it("gets nothing else: the admin routes refuse it", async () => {
    const s = await start(named);
    const { token } = s.accounts.add(false);
    const admin = s.accounts.add(true);
    const path = "/api/admin/reports";
    expect(await s.get(path, token)).toEqual({
      status: 403,
      body: { error: "Admin access is required." },
    });
    // (The same path lets an admin past that check.)
    expect((await s.get(path, admin.token)).status).not.toBe(403);
  });

  it("gets nothing as a guest or while suspended", async () => {
    for (const change of [{ guest: true }, { suspended: true }]) {
      const s = await start(named);
      const { token, account } = s.accounts.add(false);
      Object.assign(account, change);
      for (const path of PATHS)
        expect(await s.get(path, token)).toEqual(NOWHERE);
      await server!.close();
    }
  });

  it("is nobody by default", () => {
    for (const setting of [undefined, "", " , "])
      expect(readEarlyAccounts(setting)).toEqual({ ids: new Set(), notIds: 0 });
  });

  it("is an account id, never an email, a name or a wildcard", () => {
    expect(
      readEarlyAccounts(`${NAMED}, someone@example.com *\n${NAMED}0 on`),
    ).toEqual({ ids: new Set([NAMED]), notIds: 4 });
  });

  it("is never written in the log: counts only", () => {
    const lines: unknown[] = [];
    const log = (...line: unknown[]) => void lines.push(line);
    logEarlyAccounts(log, {});
    expect(lines).toEqual([]);
    logEarlyAccounts(log, {
      STORY_EARLY_ACCOUNTS: `${NAMED} someone@example.com`,
    });
    expect(lines).toEqual([
      [
        "story-early-accounts",
        {
          accounts: 1,
          problem: "1 of STORY_EARLY_ACCOUNTS' entries are not account ids",
        },
      ],
    ]);
  });
});

describe("once the story is open to players", () => {
  const door = storyDoor(
    storyConfig({
      enabled: true,
      openToAdmins: true,
      releases: [{ chapter: "c1", released: true, minContent: 3 }],
    }),
  );
  const who = { id: "a", isAdmin: false, guest: false, suspended: false };
  it("gives a player the release list, and an admin the chapters to come", () => {
    expect(door.forPlayer(who)).toEqual({
      releases: [{ chapter: "c1", released: true, minContent: 3 }],
      early: false,
    });
    const admin = door.forPlayer({ ...who, isAdmin: true })!;
    expect(admin.early).toBe(true);
    expect(admin.releases).toHaveLength(STORY_CHAPTERS.length);
    // What holds a chapter back from an older app holds for them too.
    expect(admin.releases[0]).toMatchObject({ chapter: "c1", minContent: 3 });
  });
});
