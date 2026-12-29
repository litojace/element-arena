import { afterEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { StoryStore } from "../../apps/server/src/story/store";
import type { Reply } from "../../packages/shared/src/index";
import type { PlazaNoteHeard } from "../../packages/shared/src/keeper-notes";
import { PLAZA_FOUNTAIN, PLAZA_SPAWN } from "../../packages/shared/src/plaza";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { fakeAccounts } from "../helpers/accounts";

// The Keepers' notes over real sockets (docs/keeper-notes.md): only who won
// a chapter's last stage may sound its note, and only by the fountain.
let server: ReturnType<typeof createArenaServer> | undefined;
const clients: Socket[] = [];
afterEach(async () => {
  clients.splice(0).forEach((c) => c.disconnect());
  await server?.close();
  server = undefined;
});
const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply & { notes?: string[] }>((resolve, reject) =>
    socket
      .timeout(2000)
      .emit(event, data, (error: Error | null, result: Reply) =>
        error ? reject(error) : resolve(result),
      ),
  );
const settle = () => new Promise((r) => setTimeout(r, 60));
const last = STORY_CHAPTERS[0]!.finale;

async function setup(enabled = true) {
  const accounts = fakeAccounts();
  accounts.provider.rpc = async () => ({});
  /** Won stages by account, and how often the database was asked. */
  const won = new Map<string, { id: string; stars: number }[]>();
  let asked = 0;
  const store: StoryStore = {
    async progressOf(accountId) {
      asked++;
      return {
        stages: (won.get(accountId) ?? []).map((s) => ({
          ...s,
          bestSeconds: 60,
          clears: 1,
          encore: false,
        })),
        claims: [],
      };
    },
    async recordStage() {
      throw new Error("no stage is saved here");
    },
    async claimed() {
      throw new Error("nobody's card is opened here");
    },
  };
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    story: {
      enabled,
      releases: [{ chapter: STORY_CHAPTERS[0]!.id, released: true }],
      store,
    },
  });
  await new Promise<void>((r) => server!.http.listen(0, "127.0.0.1", r));
  const port = (server.http.address() as { port: number }).port;
  const connect = async () => {
    const user = accounts.add(false);
    const socket = io(`http://127.0.0.1:${port}`, {
      auth: { accessToken: user.token },
      transports: ["websocket"],
      reconnection: false,
    });
    clients.push(socket);
    await new Promise<void>((r, j) => {
      socket.once("connect", r);
      socket.once("connect_error", j);
    });
    const heard: PlazaNoteHeard[] = [];
    socket.on("plaza-note", (n: PlazaNoteHeard) => heard.push(n));
    return { socket, heard, id: user.account.id };
  };
  return { connect, won, asked: () => asked };
}
const stand = (socket: Socket, at: { x: number; y: number }) =>
  Object.assign(server!.plaza.bodyOf(socket.id!)!, { x: at.x, y: at.y });
const byFountain = { x: PLAZA_FOUNTAIN.x, y: PLAZA_FOUNTAIN.y + 130 };

it("a note sounds for everyone, only from who won it, only by the fountain", async () => {
  const f = await setup();
  const ann = await f.connect(),
    ben = await f.connect();
  f.won.set(ann.id, [{ id: last, stars: 1 }]);
  for (const p of [ann, ben])
    await emit(p.socket, "plaza-join", { character: "voltkit" });
  expect(await emit(ann.socket, "plaza-notes")).toEqual({
    ok: true,
    notes: ["do"],
  });
  expect(await emit(ben.socket, "plaza-notes")).toEqual({
    ok: true,
    notes: [],
  });

  stand(ann.socket, PLAZA_SPAWN);
  expect(await emit(ann.socket, "plaza-note", { note: "do" })).toEqual({
    ok: false,
    error: "Play your notes by the fountain.",
  });
  stand(ann.socket, byFountain);
  stand(ben.socket, byFountain);
  expect(await emit(ann.socket, "plaza-note", { note: "do" })).toEqual({
    ok: true,
  });
  // Not hers, not his, and not a note at all.
  for (const [who, note] of [
    [ann, "re"],
    [ben, "do"],
    [ben, "loud"],
    [ben, { id: "do" }],
  ] as const)
    expect(await emit(who.socket, "plaza-note", { note })).toEqual({
      ok: false,
      error: "You don't have that note yet.",
    });
  // Twice at once: the second waits.
  expect((await emit(ann.socket, "plaza-note", { note: "do" })).ok).toBe(false);
  await settle();
  const walker = server!.plaza.whereIs(ann.socket.id!)!.id;
  for (const p of [ann, ben])
    expect(p.heard).toEqual([
      { by: walker, note: "do", ringing: [["do", 20_000]] },
    ]);
  // Taps on what isn't theirs don't each reach the database.
  expect(f.asked()).toBeLessThanOrEqual(3);
});

it("with story mode off nobody has a note, and the database isn't asked", async () => {
  const f = await setup(false);
  const ann = await f.connect();
  f.won.set(ann.id, [{ id: last, stars: 7 }]);
  await emit(ann.socket, "plaza-join", { character: "voltkit" });
  stand(ann.socket, byFountain);
  expect((await emit(ann.socket, "plaza-notes")).notes).toEqual([]);
  expect((await emit(ann.socket, "plaza-note", { note: "do" })).ok).toBe(false);
  expect(f.asked()).toBe(0);
});
