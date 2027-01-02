import { afterEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import {
  StoryArcadeArena,
  StoryArena,
  storyRunOf,
} from "../../apps/server/src/story/story-arena";
import type { StoryStore } from "../../apps/server/src/story/store";
import { fakeAccounts } from "../helpers/accounts";
import { ARCADE_EVENTS } from "../../packages/shared/src/arcade";
import {
  CHARACTERS,
  OBSTACLES,
  RULES,
  blocked,
  blankInput,
  maxHealth,
  type Fighter,
  type Reply,
} from "../../packages/shared/src/index";
import { STORY_ALLY } from "../../packages/shared/src/story/allies";
import { foeDamageOf } from "../../packages/shared/src/story/foe-damage";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { storyResultMessageSchema } from "../../packages/shared/src/story/result";
import type { StoryProgress } from "../../packages/shared/src/story/progress";
import type { StoryStageReceipt } from "../../packages/shared/src/story/rewards";
import type { Arena } from "../../apps/server/src/simulation";
import { cloneArena } from "../../apps/server/src/bot-lookahead";
import { isSpireArena, type SpireRoom } from "../../apps/server/src/spire";
import type { RaidArena } from "../../apps/server/src/raid";
import { HOLD_THE_MOUNTAIN } from "../../apps/server/src/story/keepers/cragmuff";

// A story stage's room on the game server (apps/server/src/story/,
// handlers/story.ts), through real sockets: only behind the switch, only a
// stage the player's saved progress has open, one room per account, and a
// result the room decides from its own fight. The client sends a stage, a
// fighter and a name, never a result or stars. That each reward is paid
// once is the database's (story-storage.test.ts).
let server: ReturnType<typeof createArenaServer> | undefined;
const clients: Socket[] = [];
afterEach(async () => {
  for (const c of clients.splice(0)) c.disconnect();
  await server?.close();
  server = undefined;
});

const cleared = (...ids: string[]): StoryProgress => ({
  stages: ids.map((id) => ({
    id,
    stars: 1,
    bestSeconds: 60,
    clears: 1,
    encore: false,
  })),
  claims: [],
});

async function start(
  progress: StoryProgress = cleared(),
  enabled = true,
  record: StoryStore["recordStage"] | undefined = undefined,
  releases = [{ chapter: "c1", released: true }],
) {
  const accounts = fakeAccounts();
  const receipts: StoryStageReceipt[] = [];
  const activity: unknown[] = [];
  accounts.provider.recordActivity = async (r) => void activity.push(r);
  const spireSaves: unknown[] = [];
  accounts.provider.recordSpireFloor = async (r) => {
    spireSaves.push(r);
    throw new Error("a story stage is not a Spire floor");
  };
  const store: StoryStore = {
    async progressOf() {
      return progress;
    },
    async claimed() {
      return [];
    },
    recordStage:
      record ??
      (async (receipt) => {
        receipts.push(receipt);
        return {
          stars: receipt.stars,
          added: receipt.stars,
          encore: false,
          paid: [receipt.firstClear],
        };
      }),
  };
  const logs: [string, Record<string, unknown>][] = [];
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: (event, details) => logs.push([event, details]),
    story: {
      enabled,
      releases,
      store,
    },
  });
  await new Promise<void>((resolve) =>
    server!.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  const url = `http://127.0.0.1:${address.port}`;
  const connect = async (as: { admin?: boolean; guest?: boolean } = {}) => {
    const { token, account } = accounts.add(as.admin === true);
    if (as.guest) account.guest = true;
    const socket = io(url, {
      auth: { accessToken: token },
      transports: ["websocket"],
      reconnection: false,
    });
    clients.push(socket);
    await new Promise<void>((resolve, reject) => {
      socket.once("connect", resolve);
      socket.once("connect_error", reject);
    });
    return socket;
  };
  return { server, connect, receipts, activity, spireSaves, logs };
}

const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(4000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
const play = (socket: Socket, stageId: string, extra: object = {}) =>
  emit(socket, "story-stage", {
    stageId,
    character: "terradon",
    name: "Ana",
    content: 1,
    ...extra,
  });

/** Start a stage and read its briefing, as the game does: the fight's countdown begins. */
async function begin(socket: Socket, stageId: string) {
  const reply = await play(socket, stageId);
  expect(reply).toMatchObject({ ok: true });
  expect(await emit(socket, "instructions-ready")).toMatchObject({ ok: true });
  return server!.rooms.get(reply.code!)!;
}
/** Step the server until `done`, at most `seconds` of game time. */
function until(done: () => boolean, seconds = 120) {
  for (let i = 0; i < seconds * RULES.tick && !done(); i++) server!.step();
  expect(done()).toBe(true);
}
const me = (a: Arena) => a.players.find((p) => !a.bots.has(p.id))!;
const foes = (a: Arena) =>
  a.players.filter((p) => a.bots.has(p.id) && a.teamOf(p) !== a.teamOf(me(a)));
/** Win each round by knocking every foe out as soon as it starts. */
function winOut(a: Arena) {
  until(() => {
    if (a.phase === "playing")
      for (const f of foes(a)) if (f.hp > 0) a.damage(f, 99999, me(a).id);
    return a.phase === "finished";
  });
}

it("answers nothing while story mode is off", async () => {
  const s = await start(cleared(), false);
  const socket = await s.connect();
  expect(await play(socket, "c1-t1")).toMatchObject({
    ok: false,
    error: "Story mode isn't open yet.",
  });
  expect(s.server.rooms.size).toBe(0);
});

it("plays and saves an admin's stage before the story opens, and nobody else's", async () => {
  // As production is: the switch off and nothing released.
  const s = await start(cleared(), false, undefined, []);
  for (const as of [{}, { guest: true }]) {
    const socket = await s.connect(as);
    expect(await play(socket, "c1-t1")).toEqual({
      ok: false,
      error: "Story mode isn't open yet.",
    });
  }
  expect(s.server.rooms.size).toBe(0);
  const socket = await s.connect({ admin: true });
  const a = await begin(socket, "c1-t1");
  winOut(a);
  await expect.poll(() => storyRunOf(a)!.status).toBe("saved");
  expect(s.receipts.map((r) => r.stageId)).toEqual(["c1-t1"]);
});

it("plays and saves a guest's stage once the story is open to everybody", async () => {
  const s = await start();
  const socket = await s.connect({ guest: true });
  const a = await begin(socket, "c1-t1");
  winOut(a);
  await expect.poll(() => storyRunOf(a)!.status).toBe("saved");
  expect(s.receipts.map((r) => r.stageId)).toEqual(["c1-t1"]);
});

it("starts the first stage in its own room: its court, rounds, foe and level", async () => {
  const s = await start();
  const socket = await s.connect();
  const reply = await play(socket, "c1-t1");
  expect(reply.ok).toBe(true);
  const a = s.server.rooms.get(reply.code!)!;
  expect(a).toBeInstanceOf(StoryArena);
  expect(a.mode).toBe("duel");
  expect(a.arenaId).toBe("sandstorm-canyon");
  expect(a.roundsToWin).toBe(2);
  expect([...a.mutators]).toEqual([]);
  expect(me(a).character).toBe("terradon");
  expect(foes(a).map((f) => f.character)).toEqual(["wombolder"]);
  expect([...a.bots.values()].map((b) => b.difficulty)).toEqual(["easy"]);
});

it("names its stage in every snapshot it sends: its Encore and the rules shown", async () => {
  const s = await start(cleared("c1-t1", "c1-t2"));
  const socket = await s.connect();
  const states: { story?: unknown }[] = [];
  socket.on("state", (w: { story?: unknown }) => states.push(w));
  const a = await begin(socket, "c1-t2");
  s.server.step();
  await expect.poll(() => states.length).toBeGreaterThan(0);
  // On the wire, as the client reads it (T2 is played without ultimates).
  expect(states.at(-1)!.story).toEqual({
    stageId: "c1-t2",
    encore: false,
    noUltimate: true,
  });
  expect(a.snapshot().story).toEqual(states.at(-1)!.story);
});

it("refuses a stage the player hasn't opened, and an app too old", async () => {
  const s = await start(cleared("c1-t1", "c1-t2"));
  const socket = await s.connect();
  expect(await play(socket, "c1-t4")).toMatchObject({
    ok: false,
    error: "Clear the stages before this one first.",
  });
  expect(await play(socket, "c1-t1", { content: 0 })).toMatchObject({
    ok: false,
    error: "Update the app to play this story stage.",
  });
  expect(await play(socket, "c1-t1", { encore: true })).toMatchObject({
    ok: false,
    error: "Win all three stars first to play the Encore.",
  });
  expect(s.server.rooms.size).toBe(0);
});

it("takes no result or stars from the client", async () => {
  const s = await start();
  const socket = await s.connect();
  expect(await play(socket, "c1-t1", { stars: 7 })).toMatchObject({
    ok: false,
  });
  expect(await play(socket, "c1-t1", { won: true })).toMatchObject({
    ok: false,
  });
  expect(s.server.rooms.size).toBe(0);
  expect(s.receipts).toEqual([]);
});

it("runs one stage at a time per account", async () => {
  const s = await start();
  const socket = await s.connect();
  // Both sent before either is answered: only one room opens.
  const [one, two] = await Promise.all([
    play(socket, "c1-t1"),
    play(socket, "c1-t1"),
  ]);
  expect([one.ok, two.ok].sort()).toEqual([false, true]);
  expect(s.server.rooms.size).toBe(1);
  expect(await play(socket, "c1-t1")).toMatchObject({
    ok: false,
    error: "Leave your current room first.",
  });
});

it("saves a win with the stars its fight earned, and files no match", async () => {
  const s = await start();
  const socket = await s.connect();
  const results: unknown[] = [];
  socket.on("story-result", (r) => results.push(r));
  const a = await begin(socket, "c1-t1");
  winOut(a);
  await expect.poll(() => s.receipts.length).toBe(1);
  // Full health every round (★2), no ultimate landed (no ★3).
  expect(s.receipts[0]).toMatchObject({
    accountId: expect.any(String),
    stageId: "c1-t1",
    chapterId: "c1",
    stars: 0b011,
    champion: "terradon",
    encore: false,
    firstClear: { ref: "stage:c1-t1" },
  });
  expect(s.receipts[0].seconds).toBeGreaterThan(0);
  // The fight's stars at once, while it saves; then what was saved.
  await expect.poll(() => results.length).toBe(2);
  expect(results[0]).toMatchObject({
    stageId: "c1-t1",
    status: "saving",
    stars: 0b011,
  });
  expect(results[0]).not.toHaveProperty("recorded");
  expect(results[1]).toMatchObject({
    stageId: "c1-t1",
    status: "saved",
    stars: 0b011,
    recorded: { paid: [{ ref: "stage:c1-t1" }] },
  });
  // What the player's results check them against (results/end/story-end.ts).
  for (const r of results)
    expect(storyResultMessageSchema.safeParse(r).success).toBe(true);
  // Saved once, however many ticks follow; never filed as a bot match.
  for (let i = 0; i < 60; i++) s.server.step();
  await new Promise((r) => setTimeout(r, 50));
  expect(s.receipts.length).toBe(1);
  expect(s.activity).toEqual([]);
  expect(await emit(socket, "rematch")).toMatchObject({
    ok: false,
    error: "Play the stage again from the story.",
  });
});

it("saves nothing for a loss, and says so", async () => {
  const s = await start();
  const socket = await s.connect();
  const results: { status: string }[] = [];
  socket.on("story-result", (r) => results.push(r));
  const a = await begin(socket, "c1-t1");
  until(() => {
    if (a.phase === "playing" && me(a).hp > 0)
      a.damage(me(a), 99999, foes(a)[0].id);
    return a.phase === "finished";
  });
  await expect.poll(() => results.length).toBe(1);
  expect(results[0]).toMatchObject({ status: "lost", stars: 0 });
  expect(storyResultMessageSchema.safeParse(results[0]).success).toBe(true);
  expect(s.receipts).toEqual([]);
});

it("makes the next go of a lost stage a little gentler, until it is won", async () => {
  const s = await start();
  // A guest's goes count as anybody's.
  const socket = await s.connect({ guest: true });
  const shares: number[] = [];
  const go = async (won: boolean) => {
    const a = await begin(socket, "c1-t1");
    const run = storyRunOf(a)!;
    shares.push(run.start.plan.foeDamage);
    if (won) {
      winOut(a);
      await expect.poll(() => run.status).toBe("saved");
    } else {
      until(() => {
        if (a.phase === "playing" && me(a).hp > 0)
          a.damage(me(a), 99999, foes(a)[0].id);
        return a.phase === "finished";
      });
      expect(run.status).toBe("lost");
    }
    expect(await emit(socket, "leave")).toMatchObject({ ok: true });
  };
  await go(false);
  await go(false);
  await go(true);
  await go(true);
  const share = (lost: number) => foeDamageOf("c1-t1", false, lost);
  expect(shares).toEqual([share(0), share(1), share(2), share(0)]);
  expect(share(1)).toBeLessThan(share(0));
  // How often in a row is logged, for tuning, and never whose.
  const lost = s.logs.filter(([e]) => e === "arena-story-lost");
  expect(lost.map(([, d]) => d)).toMatchObject([
    { stage: "c1-t1", goes: 1 },
    { stage: "c1-t1", goes: 2 },
  ]);
  expect(JSON.stringify(lost)).not.toContain("00000000-0000-4000");
});

it("tells the player when a win couldn't be saved, and logs the stage", async () => {
  const s = await start(cleared(), true, async () => {
    throw new Error("database away");
  });
  const socket = await s.connect();
  const results: { status: string }[] = [];
  socket.on("story-result", (r) => results.push(r));
  const a = await begin(socket, "c1-t1");
  winOut(a);
  await expect.poll(() => results.length).toBe(2);
  expect(results.map((r) => r.status)).toEqual(["saving", "unavailable"]);
  for (const r of results)
    expect(storyResultMessageSchema.safeParse(r).success).toBe(true);
  const line = s.logs.find(([e]) => e === "arena-story-unsaved")!;
  expect(line[1]).toMatchObject({ stage: "c1-t1", error: "database away" });
  expect(JSON.stringify(line[1])).not.toContain("00000000-0000-4000");
});

/** The app goes to the background: its connection closes, its seat is kept. */
async function goAway(socket: Socket, a: Arena) {
  socket.disconnect();
  await expect.poll(() => me(a).connected).toBe(false);
}
/** Back in the app: the same login, and the room it was in. */
async function comeBack(socket: Socket, token: string) {
  const connected = new Promise<void>((r) => socket.once("connect", r));
  socket.connect();
  await connected;
  expect(await emit(socket, "resume", { token })).toMatchObject({ ok: true });
}
const KEEPER_OPEN = ["c1-t1", "c1-t2", "c1-t3", "c1-t4", "c1-t5", "c1-t7"];

// The Keeper's allies counted as a party, so a bot fought on as the player
// (and could win or lose the stage) while they answered a call.
for (const [kind, stageId, open] of [
  ["match", "c1-t1", []],
  ["wave", "c1-t3", ["c1-t1", "c1-t2"]],
  ["Keeper", "c1-t8", KEEPER_OPEN],
] as const)
  it(`waits for the player of a ${kind} stage who leaves the app, and goes on when they are back`, async () => {
    const s = await start(cleared(...open));
    const socket = await s.connect();
    const reply = await play(socket, stageId);
    await emit(socket, "instructions-ready");
    const a = s.server.rooms.get(reply.code!)!;
    until(() => a.phase === "playing");
    await goAway(socket, a);
    expect(a.phase).toBe("paused");
    expect(a.bots.has(me(a).id)).toBe(false);
    const then = a.players.map((p) => p.hp);
    for (let i = 0; i < 10 * RULES.tick; i++) s.server.step();
    expect(a.players.map((p) => p.hp)).toEqual(then);
    await comeBack(socket, reply.token!);
    expect(a.phase).toBe("playing");
  });

it("tells a player who was away as their win was saved what it saved", async () => {
  const s = await start();
  const socket = await s.connect();
  const results: unknown[] = [];
  const wallet: string[] = [];
  socket.on("story-result", (r) => results.push(r));
  socket.on("economy-changed", () => wallet.push("economy"));
  const reply = await play(socket, "c1-t1");
  await emit(socket, "instructions-ready");
  const a = s.server.rooms.get(reply.code!)!;
  winOut(a);
  await goAway(socket, a);
  await expect.poll(() => storyRunOf(a)!.status).toBe("saved");
  // Whatever still reached the game before it left was lost with it.
  results.length = wallet.length = 0;
  await comeBack(socket, reply.token!);
  await expect.poll(() => results.length).toBe(1);
  expect(storyResultMessageSchema.parse(results[0])).toMatchObject({
    stageId: "c1-t1",
    status: "saved",
  });
  expect(wallet).toEqual(["economy"]);
  expect(s.receipts).toHaveLength(1);
});

it("seats the ally beside the player at the ally rule", async () => {
  const s = await start(cleared("c1-t1", "c1-t2", "c1-t3"));
  const socket = await s.connect();
  const a = await begin(socket, "c1-t4");
  expect(a.mode).toBe("teams");
  const ally = a.players.find(
    (p) => p.character === "terradon" && a.bots.has(p.id),
  )!;
  expect(a.teamOf(ally)).toBe(a.teamOf(me(a)));
  // Role Echoes (the trim), never an Echo of the ally beside you.
  expect(
    foes(a)
      .map((f) => f.character)
      .sort(),
  ).toEqual(["pangrove", "wombolder"]);
  expect(foes(a).every((f) => f.echo)).toBe(true);
  // Picked less by the foes; deals half.
  expect(a.botTargetWeight(ally)).toBe(STORY_ALLY.targetWeight);
  expect(a.botTargetWeight(me(a))).toBe(1);
  until(() => a.phase === "playing");
  const foe = foes(a)[0];
  const before = foe.hp;
  a.damage(foe, 100, ally.id);
  const fromAlly = before - foe.hp;
  foe.hp = before;
  a.damage(foe, 100, me(a).id);
  expect(fromAlly).toBeCloseTo((before - foe.hp) * STORY_ALLY.damage, 5);
  // Down: dizzy for its spell, then up at half health; a down for the stars.
  // The foes stand still meanwhile: two Echoes left to fight could knock the
  // player out within the spell and end the round (about 1 run in 25 did).
  foe.hp = before;
  for (const f of foes(a)) a.bots.delete(f.id);
  // (`me` and `foes` read the bots: from here the test holds its fighters.)
  a.damage(ally, 99999, foe.id);
  expect(ally.hp).toBe(0);
  server!.step();
  const downAt = a.time;
  until(() => ally.hp > 0, STORY_ALLY.dizzySeconds + 1);
  expect(a.time - downAt).toBeGreaterThanOrEqual(
    STORY_ALLY.dizzySeconds - 0.05,
  );
  expect(a.phase).toBe("playing");
  expect(ally.hp).toBeCloseTo(
    maxHealth(ally.character, a.mode, a.players.length) * STORY_ALLY.standsAt,
  );
  expect((a as StoryArena).story.facts.allyDowns).toEqual({ terradon: 1 });
});

it("brings a dizzy ally back with the next round when the round ends first", async () => {
  const s = await start(cleared("c1-t1", "c1-t2", "c1-t3"));
  const socket = await s.connect();
  const a = await begin(socket, "c1-t4");
  const ally = a.players.find(
    (p) => p.character === "terradon" && a.bots.has(p.id),
  )!;
  until(() => a.phase === "playing");
  // The foes stand still (no brains): only these two hits land.
  const player = me(a),
    [foe] = foes(a);
  for (const f of foes(a)) a.bots.delete(f.id);
  a.damage(ally, 99999, foe.id);
  server!.step();
  // The player falls too: the round is lost while the ally is dizzy.
  a.damage(player, 99999, foe.id);
  until(() => a.phase !== "playing", 2);
  expect(a.roundWinnerTeam).not.toBe(a.teamOf(player));
  // The next round: everyone at full health, and the spell counted once.
  until(() => a.phase === "playing", 30);
  expect(ally.hp).toBe(maxHealth(ally.character, a.mode, a.players.length));
  for (let i = 0; i < STORY_ALLY.dizzySeconds * RULES.tick; i++) server!.step();
  expect((a as StoryArena).story.facts.allyDowns).toEqual({ terradon: 1 });
});

it("keeps the ultimate meter empty on a no-ultimate stage", async () => {
  const s = await start(cleared("c1-t1"));
  const socket = await s.connect();
  const a = await begin(socket, "c1-t2");
  expect(a.mode).toBe("ffa");
  expect(a.players.length).toBe(4);
  until(() => a.phase === "playing");
  a.chargeUlt(me(a), 1000);
  a.damage(foes(a)[0], 300, me(a).id);
  expect(me(a).ult ?? 0).toBe(0);
  // Three Echoes knocked out by the player: the round counts them (★3).
  for (const f of foes(a)) a.damage(f, 99999, me(a).id);
  until(() => a.phase !== "playing", 2);
  expect((a as StoryArena).story.facts.rounds[0]).toMatchObject({
    won: true,
    foes: 3,
    kosByPlayer: 3,
  });
});

it("plays rockfall on the stage's court with only the stage's rules, and counts the rocks", async () => {
  const s = await start(cleared("c1-t1", "c1-t2", "c1-t3", "c1-t4"));
  const socket = await s.connect();
  const a = await begin(socket, "c1-t5");
  expect(a).toBeInstanceOf(StoryArcadeArena);
  expect(a.arenaId).toBe("sandstorm-canyon");
  // Not the weekly event's Quick match and Orb rain: first to the row's two.
  expect(ARCADE_EVENTS["meteor-mayhem"].mutators).toContain("quick");
  expect([...a.mutators]).toEqual([]);
  expect(a.roundsToWin).toBe(2);
  // The canyon's own court is sent, as in a PvP match.
  expect(a.snapshot().court).toBeDefined();
  const run = (a as StoryArcadeArena).story;
  until(() => a.phase === "playing");
  (a as StoryArcadeArena).meteorStrike(me(a));
  (a as StoryArcadeArena).meteorStrike(foes(a)[0]);
  (a as StoryArcadeArena).meteorStrike(foes(a)[1]);
  expect(run.facts.hazardHits).toBe(1);
  expect(run.facts.hazardOnFoes).toBe(2);
  // Meteors fall inside the court's box.
  until(() => (a.arcade?.meteors?.length ?? 0) > 0, 10);
  for (const m of a.arcade!.meteors!)
    if (m.x !== me(a).x)
      expect(m.x >= 250 && m.x <= 1350 && m.y >= 180 && m.y <= 720).toBe(true);
});

it("sends Crown Hill's bots into a free circle, and lets them fight when it is taken", async () => {
  const s = await start(cleared("c1-t1", "c1-t2", "c1-t3", "c1-t4", "c1-t5"));
  const socket = await s.connect();
  const a = await begin(socket, "c1-t7");
  expect([...a.mutators]).toEqual(["crown"]);
  until(() => a.phase === "playing");
  const hill = a.crownZone;
  const [bot, other] = foes(a);
  for (const p of a.players) Object.assign(p, { x: hill.x + 500, y: hill.y });
  Object.assign(bot, { x: hill.x - 400, y: hill.y });
  const still = { ...blankInput(), dx: 0, dy: 0 };
  // Free: it walks in (to the right, where the circle is).
  expect(a.botInput(bot, { ...still }).dx).toBeGreaterThan(0.9);
  // The player stands in it: the bot keeps its own moves.
  Object.assign(me(a), { x: hill.x, y: hill.y });
  expect(a.botInput(bot, { ...still })).toMatchObject({ dx: 0, dy: 0 });
  // Its own side alone in it: it stays put.
  Object.assign(me(a), { x: hill.x + 500, y: hill.y });
  Object.assign(other, { x: hill.x + 500, y: hill.y + 200 });
  Object.assign(bot, { x: hill.x, y: hill.y });
  expect(a.botInput(bot, { ...still, dx: 1 })).toMatchObject({ dx: 0, dy: 0 });
});

it("lets a bot's look-ahead play a copy of the room without counting it", async () => {
  const s = await start();
  const socket = await s.connect();
  const a = (await begin(socket, "c1-t1")) as StoryArena;
  until(() => a.phase === "playing");
  const copy = cloneArena(a, 5) as StoryArena;
  const foeId = foes(a)[0].id;
  copy.damage(
    copy.players.find((p) => p.id === foeId)!,
    99999,
    me(a).id,
  );
  for (let i = 0; i < 30; i++) copy.tick();
  expect(copy.roundWinnerTeam).toBe(a.teamOf(me(a)));
  // The room's own run saw none of it.
  expect(a.story.facts.rounds).toEqual([]);
  expect(a.phase).toBe("playing");
});

/** Knock out every Echo on the court as it appears, until the room ends. */
function clearWaves(a: Arena) {
  until(() => {
    if (a.phase === "playing")
      for (const p of a.players)
        if (p.echo && p.hp > 0) a.damage(p, 99999, me(a).id);
    return a.phase === "finished";
  }, 300);
}

it("plays a wave stage as the one floor of a Spire room, and saves no Spire floor", async () => {
  const s = await start(cleared("c1-t1", "c1-t2"));
  const socket = await s.connect();
  const a = await begin(socket, "c1-t3");
  expect(isSpireArena(a)).toBe(true);
  const spire = (a as SpireRoom).spire.state;
  expect(spire).toMatchObject({ floor: 1, kind: "wave", waves: 3, ceiling: 1 });
  clearWaves(a);
  const run = storyRunOf(a)!;
  expect(run.facts.won).toBe(true);
  // Three waves (1, 2 and 3 Echoes), each beaten as it came.
  expect(run.facts.waves).toHaveLength(3);
  expect(run.facts.rounds).toEqual([]);
  await expect.poll(() => s.receipts.length).toBe(1);
  // Nobody went down (★2); the last wave in under 25 s (★3).
  expect(s.receipts[0]).toMatchObject({ stageId: "c1-t3", stars: 0b111 });
  expect(s.spireSaves).toEqual([]);
  expect(s.activity).toEqual([]);
});

it("names a wave stage's Echoes while its briefing shows, and then no more", async () => {
  const s = await start(cleared("c1-t1", "c1-t2"));
  const socket = await s.connect();
  const reply = await play(socket, "c1-t3");
  const a = s.server.rooms.get(reply.code!)!;
  const named = a.snapshot().story!.foes;
  expect(a.phase).toBe("briefing");
  // In the row's order, and the very ones the room sends.
  const waves = (a as SpireRoom).waveList.flat().map((e) => e.character);
  expect(waves.length).toBe(6);
  expect(named).toEqual(waves);
  expect(await emit(socket, "instructions-ready")).toMatchObject({ ok: true });
  s.server.step();
  expect(a.phase).not.toBe("briefing");
  expect(a.snapshot().story).toEqual({ stageId: "c1-t3", encore: false });
});

it("plays an elite stage: its captain borrows the Keeper's move, at its level", async () => {
  const s = await start(cleared("c1-t1", "c1-t2", "c1-t3", "c1-t4"));
  const socket = await s.connect();
  const a = (await begin(socket, "c1-s2")) as SpireRoom;
  expect(a.spire.state).toMatchObject({ floor: 5, kind: "elite" });
  until(() => !!a.spire.state.eliteId, 20);
  const captain = a.players.find((p) => p.id === a.spire.state.eliteId)!;
  expect(captain).toMatchObject({ character: "wombolder", elite: true });
  expect(a.bots.get(captain.id)?.difficulty).toBe("normal");
  expect(a.eliteAttack()).toBe("eruption");
  // A hit from its borrowed move (a raid attack, as the raid resolves one)
  // is counted; its own champion's skills are not.
  const raid = a as unknown as { hitBy?: string };
  raid.hitBy = "eruption";
  a.damage(me(a), 5, captain.id);
  raid.hitBy = undefined;
  a.damage(me(a), 5, captain.id, CHARACTERS.wombolder.basic);
  expect(a.attackHits[me(a).id]).toBe(1);
  // The room's end reads it: the win misses ★2 ("never hit by an eruption").
  clearWaves(a);
  const run = storyRunOf(a)!;
  expect(run.facts).toMatchObject({ won: true, borrowedHits: 1 });
  await expect.poll(() => s.receipts.length).toBe(1);
  expect(s.receipts[0]).toMatchObject({ stageId: "c1-s2" });
  expect(s.receipts[0].stars & 0b010).toBe(0);
});

const TO_T8 = cleared("c1-t1", "c1-t2", "c1-t3", "c1-t4", "c1-t5", "c1-t7");
/** Into the Keeper's fight: the room, its boss and the player's allies. */
async function keeper(s: Awaited<ReturnType<typeof start>>, encore = false) {
  const socket = await s.connect();
  const reply = await play(socket, "c1-t8", { encore });
  expect(reply).toMatchObject({ ok: true });
  expect(await emit(socket, "instructions-ready")).toMatchObject({ ok: true });
  const a = s.server.rooms.get(reply.code!)! as RaidArena;
  until(() => a.phase === "playing", 10);
  const allies = a.heroes().filter((p) => a.bots.has(p.id));
  return { a, socket, boss: a.boss()!, allies };
}

it("fights the Keeper for one person, with two allies who are company", async () => {
  const s = await start(TO_T8);
  const { a, allies } = await keeper(s);
  expect(allies.map((p) => p.character).sort()).toEqual([
    "terradon",
    "wombolder",
  ]);
  expect(a.heroes()).toHaveLength(3);
  // People, not bodies: a party of one, no rites, its self-revive the player's.
  expect(a.raid.partySize).toBe(1);
  expect(a.raid.offers).toEqual({});
  a.damage(allies[0], 99999, a.raid.bossId);
  expect(a.raid.downed[allies[0].id]?.self).toBe(false);
  a.damage(me(a), 99999, a.raid.bossId);
  expect(a.raid.downed[me(a).id]?.self).toBe(true);
  // The ally stands up after its spell, with no revive owed.
  until(() => allies[0].hp > 0, 8);
  expect(a.raid.downed[allies[0].id]).toBeUndefined();
});

it("picks an ally as a target less often than the player", async () => {
  const s = await start(TO_T8);
  const { a } = await keeper(s);
  const choose = (
    a as unknown as {
      chooseTarget: (kind: string, alive: Fighter[]) => Fighter;
    }
  ).chooseTarget.bind(a);
  const raid = a as unknown as { attacks: number };
  const picks = { player: 0, ally: 0 };
  for (let i = 0; i < 300; i++) {
    raid.attacks = i;
    const p = choose("charge", a.heroes());
    if (p === me(a)) picks.player++;
    else picks.ally++;
  }
  // Two allies, each about a third as likely: the player is picked most.
  expect(picks.player).toBeGreaterThan(picks.ally);
});

it("plays Hold the Mountain: the Keeper holds, the allies walk in, the player's walk-in wins it", async () => {
  const s = await start(TO_T8);
  const { a, boss, allies } = await keeper(s);
  // Three charges the player baited into pillars (★3 is the player's own).
  a.raid.contributions![me(a).id].pillars = 3;
  // Down to its line in its last chapter (its core open): the phase
  // begins, and it can't be hit any more.
  a.raid.phase = 3;
  boss.hp = a.raid.maxHp * 0.06;
  a.damage(boss, 99999, me(a).id);
  expect(boss.hp).toBeCloseTo(a.raid.maxHp * 0.05, 0);
  s.server.step();
  expect(a.raid.story).toMatchObject({ holding: true, tries: 0 });
  const held = boss.hp;
  a.damage(boss, 500, me(a).id);
  expect(boss.hp).toBe(held);
  // It walks to the wall and the circle forms on it.
  until(() => a.raid.warnings.some((w) => w.kind === "share"), 15);
  const circle = a.raid.warnings.find((w) => w.kind === "share")!;
  expect(circle.targetId).toBe(boss.id);
  // The allies walk in on their beats; the player stays out: it lands on
  // them, nobody falls, and it forms again. The phase can't be lost.
  Object.assign(me(a), { x: 1400, y: 800 });
  const myHp = me(a).hp;
  until(() => (a.raid.story?.tries ?? 0) >= 1, 12);
  for (const ally of allies)
    expect(Math.hypot(ally.x - circle.x, ally.y - circle.y)).toBeLessThan(
      circle.radius,
    );
  expect(a.heroes().every((p) => p.hp > 0)).toBe(true);
  expect(me(a).hp).toBe(myHp);
  expect(a.phase).toBe("playing");
  // Now the player walks in (to open floor beside the allies, clear of the
  // pillars): it is split, and the stage is won.
  until(() => a.raid.warnings.some((w) => w.kind === "share"), 6);
  Object.assign(me(a), HOLD_THE_MOUNTAIN.walkIn);
  expect(blocked(me(a).x, me(a).y)).toBe(false);
  until(() => a.phase === "finished", 12);
  expect(a.raid).toMatchObject({
    result: "victory",
    message: "Cragmuff sits down.",
  });
  await expect.poll(() => s.receipts.length).toBe(1);
  // Three pillars baited (★3); nobody went down (★2).
  expect(s.receipts[0]).toMatchObject({ stageId: "c1-t8", stars: 0b111 });
  // Played as Terradon, who also fights beside you here: all three hearts.
  expect(s.receipts[0].friends).toContainEqual(
    expect.objectContaining({ ref: "friend:terradon:3", shards: 30 }),
  );
});

it("in Hold the Mountain, ends the closing ring and turns the allies to the player after a go without them", async () => {
  const s = await start(TO_T8);
  const { a, boss, allies } = await keeper(s);
  // Its last chapter at peril 3 closes a ring round the court.
  a.raid.phase = 3;
  s.server.step();
  until(() => a.raid.closingRadius !== undefined, 5);
  boss.hp = a.raid.maxHp * 0.06;
  a.damage(boss, 99999, me(a).id);
  s.server.step();
  expect(a.raid.story?.holding).toBe(true);
  // No warning but the circle: the ring is gone.
  expect(a.raid.closingRadius).toBeUndefined();
  // Cragmuff's spot and the allies' seats stand clear of every pillar.
  const { brace } = HOLD_THE_MOUNTAIN;
  a.walls();
  for (const at of [
    brace,
    HOLD_THE_MOUNTAIN.walkIn,
    { x: brace.x - 110, y: brace.y + 60 },
    { x: brace.x + 110, y: brace.y + 60 },
  ])
    expect(blocked(at.x, at.y), JSON.stringify(at)).toBe(false);
  Object.assign(me(a), { x: 1400, y: 800 });
  const facing = (ally: Fighter) => {
    const want = Math.atan2(me(a).y - ally.y, me(a).x - ally.x);
    return Math.abs(
      Math.atan2(Math.sin(ally.angle - want), Math.cos(ally.angle - want)),
    );
  };
  // The first go: they walk in and sit, not yet looking at the player.
  until(() => a.raid.warnings.some((w) => w.kind === "share"), 15);
  until(() => (a.raid.story?.tries ?? 0) >= 1, 12);
  // The next circle: seated again, they look at the player.
  until(
    () => (a.raid.warnings.find((w) => w.kind === "share")?.sharers ?? 0) >= 2,
    12,
  );
  s.server.step();
  for (const ally of allies) expect(facing(ally)).toBeLessThan(0.05);
});

it("has Wombolder say 'Scoot over.' as it first sits in the circle, once", async () => {
  const s = await start(TO_T8);
  const { a, boss } = await keeper(s);
  a.raid.phase = 3;
  boss.hp = a.raid.maxHp * 0.06;
  a.damage(boss, 99999, me(a).id);
  s.server.step();
  expect(a.raid.message).toBe(STORY_LINES.notLooking);
  Object.assign(me(a), { x: 1400, y: 150 });
  until(() => a.raid.message === STORY_LINES.scootOver, 20);
  // Said while its circle is up, before it lands.
  expect(a.raid.warnings.some((w) => w.kind === "share")).toBe(true);
  until(() => (a.raid.story?.tries ?? 0) >= 1, 12);
  // It sits again on the next circle, quietly: the landing's line stays.
  until(
    () => (a.raid.warnings.find((w) => w.kind === "share")?.sharers ?? 0) >= 2,
    12,
  );
  expect(a.raid.message).toBe(STORY_LINES.roomForOne);
});

it("has the allies nudge the player in their own words when the circle lands without them", async () => {
  // The story review "The Eighth Note", point 3 (issue #320): no narrator.
  const s = await start(TO_T8);
  const { a, boss } = await keeper(s);
  a.raid.phase = 3;
  boss.hp = a.raid.maxHp * 0.06;
  a.damage(boss, 99999, me(a).id);
  s.server.step();
  Object.assign(me(a), { x: 1400, y: 150 });
  until(() => (a.raid.story?.tries ?? 0) >= 1, 25);
  expect(a.raid.message).toBe(STORY_LINES.roomForOne);
  until(() => (a.raid.story?.tries ?? 0) >= 2, 25);
  expect(a.raid.message).toBe(STORY_LINES.comingOrWhat);
  until(() => (a.raid.story?.tries ?? 0) >= 3, 25);
  expect(a.raid.message).toBe(STORY_LINES.comingOrWhat);
  expect(Object.values(STORY_LINES)).not.toContain(
    "It lands on them. They stand, and it forms again.",
  );
});

/**
 * Every line the room says from here on, in order. Two can come in one step
 * (Wombolder's ram lands as the meteor is marked, 22 Dec), and then only the
 * last is still up to read after it.
 */
function linesSaid(raid: { message: string }) {
  const said: string[] = [];
  let message = raid.message;
  Object.defineProperty(raid, "message", {
    configurable: true,
    enumerable: true,
    get: () => message,
    set: (line: string) => {
      message = line;
      said.push(line);
    },
  });
  return said;
}

/**
 * Asks for a Shared Meteor that wasn't up yet when this was called, with
 * Cragmuff held at `share` of its health and the idle player at full health
 * while it waits: the test picks the chapter, the allies' hits never carry
 * the fight into the next one or the phase first, and the fight goes on.
 * `hold` keeps whatever else the case means, each step.
 *
 * The meteor is kept as the next card of Cragmuff's deck, so the wait is
 * not the shuffle's: the raid deals each chapter's six attacks in a new
 * order, with reactions between the cards, and one fight in about 150 came
 * to its next meteor only after 90 s (24 Dec: 600 fights, 4 of them at 90
 * to 100 s, none without it). The raid still casts it its own way: its
 * target, the story's cue and its line.
 */
function newMeteor(a: RaidArena, share: number, hold = () => {}) {
  const boss = a.boss()!;
  const full = CHARACTERS[me(a).character].health;
  const known = new Set(a.raid.warnings.map((w) => w.id));
  const fresh = () =>
    a.raid.warnings.find((w) => w.kind === "share" && !known.has(w.id));
  /** The raid's deck as it is now (it deals a new one when one runs out). */
  const deck = () => (a as unknown as { deck: string[] }).deck;
  boss.hp = a.raid.maxHp * share;
  return {
    fresh,
    came: () => {
      me(a).hp = full;
      boss.hp = a.raid.maxHp * share;
      hold();
      if (deck()[0] !== "share") deck().unshift("share");
      return !!fresh();
    },
  };
}

// Neither case below is left to the fight's luck (the issue #1673, 24 Dec:
// in one fight in many Terradon was down when the first meteor came, and it
// marked the player): each holds Terradon as it means it.
it("drops the stage's first Shared Meteor on Terradon, with its line", async () => {
  const s = await start(TO_T8);
  const { a, allies } = await keeper(s);
  const terradon = allies.find((p) => p.character === "terradon")!;
  const said = linesSaid(a.raid);
  const full = CHARACTERS.terradon.health;
  // Cragmuff's first chapter has no meteor: on to its second, Terradon up.
  const first = newMeteor(a, 0.6, () => (terradon.hp = full));
  until(first.came, 90);
  expect(first.fresh()!.targetId).toBe(terradon.id);
  expect(said).toContain(STORY_LINES.meteorShare);
});

it("keeps Terradon's line for a meteor on Terradon when the first comes with Terradon down", async () => {
  const s = await start(TO_T8);
  const { a, allies } = await keeper(s);
  const terradon = allies.find((p) => p.character === "terradon")!;
  const said = linesSaid(a.raid);
  // Terradon is down, and stays down, when the stage's first meteor comes.
  const down = () => {
    if (terradon.hp > 0) a.damage(terradon, 99999, a.raid.bossId);
  };
  const first = newMeteor(a, 0.6, down);
  until(first.came, 90);
  expect(terradon.hp).toBe(0);
  expect(first.fresh()!.targetId).not.toBe(terradon.id);
  expect(said).not.toContain(STORY_LINES.meteorShare);
  // Up again: the next meteor is Terradon's, with its line.
  const full = CHARACTERS.terradon.health;
  a.standUp(terradon, 1);
  const next = newMeteor(a, 0.6, () => (terradon.hp = full));
  until(next.came, 90);
  expect(next.fresh()!.targetId).toBe(terradon.id);
  expect(said).toContain(STORY_LINES.meteorShare);
});

it("hears a line another replaces in the same step", () => {
  const raid = { message: "before" };
  const said = linesSaid(raid);
  raid.message = "first";
  raid.message = "second";
  expect(said).toEqual(["first", "second"]);
  expect({ ...raid }).toEqual({ message: "second" });
});

it("says each raid chapter's line on its first Shared Meteor", async () => {
  const s = await start(TO_T8);
  const { a, allies, boss } = await keeper(s);
  const said = linesSaid(a.raid);
  // Each line is an ally's own, and one who is down says nothing: Terradon's,
  // of a meteor on Terradon, then Wombolder's. Both are kept up for them.
  const up = () => {
    for (const p of allies) p.hp = CHARACTERS[p.character].health;
  };
  // Cragmuff's first chapter has no meteor: its first is chapter 2's.
  until(newMeteor(a, 0.6, up).came, 90);
  expect(a.raid.phase).toBe(2);
  expect(said).toContain(STORY_LINES.meteorShare);
  expect(said).not.toContain(STORY_LINES.meteorSquish);
  // The next chapter's first one has the next line (a second meteor in the
  // same chapter is quiet: tests/unit/story-cues.test.ts).
  boss.hp = a.raid.maxHp * 0.3;
  until(() => a.raid.phase === 3, 5);
  // In some fights the allies' hits take Cragmuff to its phase
  // (HOLD_THE_MOUNTAIN.at) before the chapter's first meteor, and the
  // phase's line is up instead (main's verify, 21 Dec): here, at once. The
  // hold keeps it in the chapter.
  const wait = newMeteor(a, 0.3, up);
  boss.hp = a.raid.maxHp * HOLD_THE_MOUNTAIN.at;
  until(wait.came, 90);
  expect(a.raid.phase).toBe(3);
  expect(boss.hp / a.raid.maxHp).toBeGreaterThan(HOLD_THE_MOUNTAIN.at);
  expect(said).toContain(STORY_LINES.meteorSquish);
});

it("stands a downed player up when the phase begins", async () => {
  const s = await start(TO_T8);
  const { a, boss } = await keeper(s);
  a.damage(me(a), 99999, a.raid.bossId);
  expect(me(a).hp).toBe(0);
  a.raid.phase = 3;
  boss.hp = a.raid.maxHp * 0.051;
  a.damage(boss, 99999, me(a).id);
  s.server.step();
  expect(a.raid.story?.holding).toBe(true);
  expect(me(a).hp).toBeGreaterThan(0);
  expect(a.raid.downed[me(a).id]).toBeUndefined();
});

it("plays the Keeper's Encore at a party of two people, without the self-revive", async () => {
  const s = await start({
    ...TO_T8,
    stages: [
      ...TO_T8.stages,
      { id: "c1-t8", stars: 7, bestSeconds: 99, clears: 1, encore: false },
    ],
  });
  const { a } = await keeper(s, true);
  expect(a.raid.partySize).toBe(2);
  a.damage(me(a), 99999, a.raid.bossId);
  expect(a.raid.downed[me(a).id]?.self).toBe(false);
});

it("walks a player caught inside a pillar out of it in the phase", async () => {
  const s = await start(TO_T8);
  const { a, boss } = await keeper(s);
  a.raid.phase = 3;
  boss.hp = a.raid.maxHp * 0.051;
  a.damage(boss, 99999, me(a).id);
  s.server.step();
  expect(a.raid.story?.holding).toBe(true);
  // A pillar stood again where the player was standing (a chapter change).
  const pillar = OBSTACLES[1];
  Object.assign(me(a), { x: pillar.x + 6, y: pillar.y + 30 });
  s.server.step();
  a.walls();
  expect(blocked(me(a).x, me(a).y)).toBe(false);
});

it("has an ally the charge winds up at bait it into a pillar, then dodge as a stand-in", async () => {
  const s = await start(TO_T8);
  const { a, boss, allies } = await keeper(s);
  const ally = allies[0];
  Object.assign(boss, { x: 1230, y: 450 });
  Object.assign(ally, { x: 700, y: 700 });
  const w = {
    id: 9999,
    kind: "charge" as const,
    x: boss.x,
    y: boss.y,
    tx: ally.x,
    ty: ally.y,
    radius: 60,
    at: a.time + 3,
    targetId: ally.id,
    lockAt: a.time + 2,
  };
  a.raid.warnings = [w];
  const still = { ...blankInput(), dx: 0, dy: 0 };
  const go = a.botInput(ally, { ...still });
  // It heads for the far side of the nearest standing pillar from Cragmuff.
  const pillar = a.raid.pillars
    .filter((p) => !p.broken)
    .sort(
      (p, q) =>
        Math.hypot(p.x - ally.x, p.y - ally.y) -
        Math.hypot(q.x - ally.x, q.y - ally.y),
    )[0];
  const away = { x: pillar.x - boss.x, y: pillar.y - boss.y };
  const toward = {
    x: pillar.x + away.x - ally.x,
    y: pillar.y + away.y - ally.y,
  };
  expect(go.dx * toward.x + go.dy * toward.y).toBeGreaterThan(0);
  // The player is never steered by it.
  expect(a.botInput(me(a), { ...still })).toMatchObject({ dx: 0, dy: 0 });
  // Once the lane locks, the hint gives way (the stand-in's own dodge).
  w.lockAt = a.time - 0.1;
  const dodge = a.botInput(ally, { ...still });
  expect(dodge.dx !== go.dx || dodge.dy !== go.dy).toBe(true);
});

it("plays the allies' raid tricks on cue: Terradon meets a charge locked on the player, Wombolder rams Cragmuff into a pillar", async () => {
  const s = await start(TO_T8);
  const { a, boss, allies } = await keeper(s);
  const terradon = allies.find((p) => p.character === "terradon")!;
  const wombolder = allies.find((p) => p.character === "wombolder")!;
  const still = { ...blankInput(), dx: 0, dy: 0 };
  // A charge locked on the player: Terradon walks into its lane.
  Object.assign(boss, { x: 1230, y: 450 });
  Object.assign(me(a), { x: 300, y: 450 });
  Object.assign(terradon, { x: 800, y: 750 });
  Object.assign(wombolder, { x: 200, y: 150 });
  a.raid.warnings = [
    {
      id: 9001,
      kind: "charge",
      x: boss.x,
      y: boss.y,
      tx: 300,
      ty: 450,
      radius: 60,
      at: a.time + 1,
      targetId: me(a).id,
      lockAt: a.time - 0.1,
    },
  ];
  const block = a.botInput(terradon, { ...still });
  expect(block.dy).toBeLessThan(-0.5);
  expect(a.raid.message).toBe("Terradon: Mm. Got it.");
  // Cragmuff beside a standing pillar, nothing about to land: Wombolder,
  // on the far side, casts Burrow Rush at it.
  a.raid.warnings = [];
  const pillar = a.raid.pillars.find((p) => !p.broken)!;
  Object.assign(boss, { x: pillar.x + 150, y: pillar.y });
  Object.assign(wombolder, { x: boss.x + 190, y: boss.y });
  wombolder.cooldowns = wombolder.cooldowns.map(() => 0);
  const ram = a.botInput(wombolder, { ...still });
  expect(ram).toMatchObject({ skill: 0, aimX: boss.x, aimY: boss.y });
  // Its rush on cooldown: no trick, it moves as a stand-in.
  wombolder.cooldowns[0] = a.time + 5;
  expect(a.botInput(wombolder, { ...still }).skill).not.toBe(0);
});
