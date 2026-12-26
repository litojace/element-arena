/**
 * The room handlers' phase table (apps/server/src/room-phases.ts,
 * HANDLER_PHASES; code-health plan step S5): a real server refuses each
 * handler in every phase outside its list, with the handler's own words,
 * before the handler runs.
 */
import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import {
  HANDLER_PHASES,
  PHASES,
  type RoomEvent,
} from "../../apps/server/src/room-phases";
import { fakeAccounts } from "../helpers/accounts";
import type { Reply } from "../../packages/shared/src/index";

let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  clients: Socket[];
const emit = (socket: Socket, event: string, data: unknown): Promise<Reply> =>
  new Promise((resolve, reject) =>
    socket
      .timeout(2000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
const connect = async () => {
  const socket = io(url, {
    auth: { accessToken: accounts.add(false).token },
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

beforeEach(async () => {
  accounts = fakeAccounts();
  clients = [];
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
});
afterEach(async () => {
  for (const client of clients) client.disconnect();
  await server.close();
});

/** What each handler is sent: valid, so only the phase can refuse it. */
const PAYLOAD: Record<RoomEvent, (other: string) => unknown> = {
  "room-kick": (other) => ({ playerId: other }),
  "room-bots": () => ({}),
  select: () => "voltkit",
  browse: () => "pyranda",
  ready: () => ({}),
  team: () => ({ team: 1 }),
  shuffle: () => ({}),
  lobby: () => ({}),
  "practice-character": () => "voltkit",
  "practice-reset": () => ({}),
};

it("refuses every room handler outside its phases, in its own words", async () => {
  const [host, guest] = [await connect(), await connect()];
  const created = await emit(host, "create", { name: "Host", mode: "teams" });
  expect(created.ok).toBe(true);
  const joined = await emit(guest, "join", { name: "P", code: created.code });
  expect(joined.ok).toBe(true);
  const arena = server.rooms.get(created.code!)!;
  const seats = arena.players.map((p) => p.id);
  const refusals: string[] = [];
  for (const [event, rule] of Object.entries(HANDLER_PHASES) as [
    RoomEvent,
    (typeof HANDLER_PHASES)[RoomEvent],
  ][]) {
    for (const phase of PHASES.filter((p) => !rule.in.includes(p as never))) {
      arena.phase = phase;
      const before = JSON.stringify(arena.players);
      const r = await emit(host, event, PAYLOAD[event](seats[1]));
      if (r.ok || r.error !== rule.message)
        refusals.push(`${event} in ${phase}: ${JSON.stringify(r)}`);
      // Refused before the handler ran: no seat changed.
      if (JSON.stringify(arena.players) !== before)
        refusals.push(`${event} in ${phase} changed a seat`);
    }
  }
  expect(refusals).toEqual([]);
});

it("lets a handler through in its own phase", async () => {
  const host = await connect();
  const created = await emit(host, "create", { name: "Host", mode: "teams" });
  const arena = server.rooms.get(created.code!)!;
  arena.phase = "lobby";
  expect(await emit(host, "select", "pyranda")).toEqual({ ok: true });
  expect(arena.players[0].character).toBe("pyranda");
  arena.phase = "playing";
  expect(await emit(host, "select", "voltkit")).toEqual({
    ok: false,
    error: "Character selection is unavailable.",
  });
  expect(arena.players[0].character).toBe("pyranda");
});
