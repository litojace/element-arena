import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { StoryStore } from "../../apps/server/src/story/store";
import type { Reply } from "../../packages/shared/src/index";
import type { PlazaNoteHeard } from "../../packages/shared/src/keeper-notes";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { fakeAccounts } from "./accounts";

/** Sends and waits for the server's answer. */
export const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply & { notes?: string[]; plaza?: number }>((resolve, reject) =>
    socket
      .timeout(2000)
      .emit(event, data, (error: Error | null, result: Reply) =>
        error ? reject(error) : resolve(result),
      ),
  );
/** Long enough for what the server sends the others to arrive. */
export const settle = () => new Promise((r) => setTimeout(r, 60));
/** The stage whose win gives the first note, DO. */
export const FIRST_NOTE_STAGE = STORY_CHAPTERS[0]!.finale;
export const BY_FOUNTAIN = { x: PLAZA_FOUNTAIN.x, y: PLAZA_FOUNTAIN.y + 130 };

/** A server whose players can hold the first Keeper's note, over real
 * sockets. Call `close` after each test. */
export async function plazaNotesServer(storyOn = true) {
  const accounts = fakeAccounts();
  /** Who each account blocked, and its friends: both read at connect. */
  const blocked = new Map<string, string[]>(),
    friends = new Map<string, string[]>();
  accounts.provider.rpc = async (token, name) => {
    const id = accounts.users.get(token)!.id;
    const list = (of: Map<string, string[]>) =>
      (of.get(id) ?? []).map((id) => ({ id, name: "x" }));
    if (name === "arena_blocked_players") return list(blocked);
    if (name === "arena_friends")
      return {
        code: "ABCDEF12",
        friends: list(friends),
        incoming: [],
        outgoing: [],
      };
    return {};
  };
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
  const server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    story: {
      enabled: storyOn,
      releases: [{ chapter: STORY_CHAPTERS[0]!.id, released: true }],
      store,
    },
  });
  await new Promise<void>((r) => server.http.listen(0, "127.0.0.1", r));
  const port = (server.http.address() as { port: number }).port;
  const sockets: Socket[] = [];
  const connect = async (user = accounts.add(false)) => {
    const socket = io(`http://127.0.0.1:${port}`, {
      auth: { accessToken: user.token },
      transports: ["websocket"],
      reconnection: false,
    });
    sockets.push(socket);
    /** Notes with their sound, and those only to be drawn. */
    const heard: PlazaNoteHeard[] = [],
      seen: PlazaNoteHeard[] = [];
    socket.on("plaza-note", (n: PlazaNoteHeard) => heard.push(n));
    socket.on("plaza-note-seen", (n: PlazaNoteHeard) => seen.push(n));
    await new Promise<void>((r, j) => {
      socket.once("connect", r);
      socket.once("connect_error", j);
    });
    return { socket, heard, seen, id: user.account.id, token: user.token };
  };
  const stand = (socket: Socket, at: { x: number; y: number }) =>
    Object.assign(server.plaza.bodyOf(socket.id!)!, { x: at.x, y: at.y });
  /** `token`'s player blocks someone from the game, as the app does it. */
  const block = async (token: string, playerId: string) => {
    const id = accounts.users.get(token)!.id;
    blocked.set(id, [...(blocked.get(id) ?? []), playerId]);
    const res = await fetch(`http://127.0.0.1:${port}/api/blocks`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ playerId, block: true }),
    });
    if (!res.ok) throw new Error(`block refused: ${res.status}`);
    await settle();
  };
  return {
    server,
    block,
    accounts,
    blocked,
    friends,
    won,
    connect,
    stand,
    asked: () => asked,
    async close() {
      sockets.forEach((s) => s.disconnect());
      await server.close();
    },
  };
}
