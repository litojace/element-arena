import { afterEach, describe, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { AccountError } from "../../apps/server/src/accounts";
import { storyDoor } from "../../apps/server/src/story/access";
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
// an admin account plays all of it, and nobody else can tell it is there.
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
