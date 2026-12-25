import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { Reply } from "../../packages/shared/src/index";
import { fakeAccounts } from "../helpers/accounts";

// A suspended account may do one thing, delete itself, by the same steps as
// everybody else. Every other request that takes a login is refused: each
// API route the server has (read from the server itself, so a route added
// later is checked too), and the three ways a socket shows a login.
const DELETE = "/api/account/delete";
const ANY_ID = "00000000-0000-4000-8000-000000000099";
const SUSPENDED = "This game account is suspended.";

let server: ReturnType<typeof createArenaServer>;
let accounts: ReturnType<typeof fakeAccounts>;
let url: string;
let clients: Socket[];
/** What the routes asked the database to do. */
let calls: string[];

beforeEach(async () => {
  accounts = fakeAccounts();
  clients = [];
  calls = [];
  accounts.provider.rpc = async (_token, name) => {
    calls.push(name);
    return null;
  };
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    // Its routes answer only while story mode is on.
    story: { enabled: true, releases: [] },
  });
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

const ask = (method: string, path: string, token?: string, body?: unknown) =>
  fetch(`${url}${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      "Content-Type": "application/json",
    },
    body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
  });

/** Every /api route of the running server, with an id where it takes one. */
function routes() {
  const { stack } = (
    server.app as unknown as {
      _router: {
        stack: {
          route?: { path: string; methods: Record<string, boolean> };
        }[];
      };
    }
  )._router;
  return stack.flatMap(({ route }) =>
    route?.path.startsWith("/api/")
      ? Object.keys(route.methods).map((method) => ({
          method: method.toUpperCase(),
          path: route.path.replace(":id", ANY_ID),
        }))
      : [],
  );
}

it("refuses a suspended account at every route that takes a login, but one", async () => {
  const player = accounts.add();
  player.account.suspended = true;
  const open: string[] = [];
  let shut = 0;
  for (const { method, path } of routes()) {
    if (path === DELETE) continue;
    const said = await ask(method, path, player.token);
    if (said.status !== 403) {
      open.push(`${method} ${path}`);
      continue;
    }
    shut++;
    // Why: the words apps have always shown, and a code the game reads.
    expect(await said.json(), path).toEqual({
      error: SUSPENDED,
      code: "suspended",
    });
  }
  expect(calls).toEqual([]);
  expect(shut).toBeGreaterThan(60);
  // What is left takes no login: pictures, the store's own notices, health.
  expect(open).toEqual([
    `GET /api/avatar-photo/${ANY_ID}`,
    `GET /api/avatar/of/${ANY_ID}`,
    "POST /api/founder/apple/notifications",
    "GET /api/health",
  ]);
});

it("lets a suspended player delete their account, by everybody's steps", async () => {
  const player = accounts.add(false),
    admin = accounts.add();
  player.account.suspended = true;
  admin.account.suspended = true;
  accounts.provider.ownsPurchases = async () => true;
  const remove = async (token: string, body: unknown) =>
    (await ask("POST", DELETE, token, body)).status;
  expect(await remove(player.token, {})).toBe(400);
  expect(await remove(player.token, { confirm: true })).toBe(409);
  expect(await remove(admin.token, { confirm: true })).toBe(403);
  expect(await remove("stranger", { confirm: true })).toBe(401);
  expect(calls).toEqual([]);
  expect(
    await remove(player.token, { confirm: true, purchasesLost: true }),
  ).toBe(200);
  expect(calls).toEqual(["arena_delete_my_account"]);
});

const connect = async (accessToken?: string) => {
  const socket = io(url, {
    auth: { accessToken },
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
const emit = (socket: Socket, event: string, data: unknown): Promise<Reply> =>
  socket.timeout(2000).emitWithAck(event, data);

it("refuses a suspended account's socket", async () => {
  const player = accounts.add(false);
  player.account.suspended = true;
  await expect(connect(player.token)).rejects.toMatchObject({
    message: SUSPENDED,
    data: { code: "ACCOUNT_ERROR", status: 403 },
  });
});

it("refuses a suspended login handed to a socket already open", async () => {
  const player = accounts.add(false);
  player.account.suspended = true;
  const socket = await connect();
  expect(await emit(socket, "token", { token: player.token })).toMatchObject({
    ok: false,
    error: SUSPENDED,
  });
  expect((await emit(socket, "create", { name: "Ana" })).ok).toBe(false);
});

it("closes the socket and the room of a player suspended while playing", async () => {
  const player = accounts.add(false);
  const socket = await connect(player.token);
  expect((await emit(socket, "create", { name: "Ana" })).ok).toBe(true);
  const revoked = new Promise<{ error: string }>((resolve) =>
    socket.once("access-revoked", resolve),
  );
  player.account.suspended = true;
  await server.refreshAccounts();
  expect(await revoked).toEqual({ error: SUSPENDED });
  await expect.poll(() => socket.connected).toBe(false);
});
