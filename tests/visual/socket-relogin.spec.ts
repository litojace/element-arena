import { expect, test, type Page } from "@playwright/test";
import { openLobby } from "./helpers";

// A phone waking up after an hour reconnects with its old token; the server
// refuses it (or closes the connection when no fresh token comes in time),
// and Socket.IO never retries such a connection by itself. The player then
// sat in the game offline to their friends. Now the client renews the login
// and connects again with the fresh token.
type Harness = {
  __sock: {
    connected: boolean;
    active: boolean;
    auth: { accessToken?: string };
    fire(ev: string, payload: unknown): void;
  };
  __connects?: number;
  __refreshes?: number;
};
const read = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as Harness;
    return {
      connects: w.__connects ?? 0,
      refreshes: w.__refreshes ?? 0,
      token: w.__sock.auth.accessToken,
    };
  });
/** The server refused or closed the connection: Socket.IO is idle. */
const dropped = (page: Page) =>
  page.evaluate(() => {
    const s = (window as unknown as Harness).__sock;
    s.connected = false;
    s.active = false;
  });
const expired = {
  message: "Your login expired. Please sign in again.",
  data: { code: "ACCOUNT_ERROR", status: 401 },
};

test("a refused expired login is renewed and the socket connects again", async ({
  page,
}) => {
  const errors = await openLobby(page);
  await page.waitForTimeout(500);
  const before = await read(page);
  await dropped(page);
  await page.evaluate(
    (e) => (window as unknown as Harness).__sock.fire("connect_error", e),
    expired,
  );
  await expect
    .poll(async () => (await read(page)).connects)
    .toBe(before.connects + 1);
  const after = await read(page);
  expect(after.refreshes).toBe(before.refreshes + 1);
  expect(after.token).toBe(`fresh-${after.refreshes}`);
  // No "login expired" scare when the renewal fixes it.
  await expect(page.locator("#toast")).not.toContainText("expired");
  // Refused again right away: that one is reported, not retried forever.
  await page.evaluate(
    (e) => (window as unknown as Harness).__sock.fire("connect_error", e),
    expired,
  );
  await expect(page.locator("#toast")).toContainText("expired");
  expect((await read(page)).refreshes).toBe(after.refreshes);
  expect(errors).toEqual([]);
});

test("a connection the server closed for an expired login comes back", async ({
  page,
}) => {
  const errors = await openLobby(page);
  await page.waitForTimeout(500);
  const before = await read(page);
  await dropped(page);
  await page.evaluate(() =>
    (window as unknown as Harness).__sock.fire("access-revoked", {
      error: "Your login expired. Please sign in again.",
    }),
  );
  // It connects again with the token it has…
  await expect
    .poll(async () => (await read(page)).connects)
    .toBeGreaterThan(before.connects);
  const again = await read(page);
  // …which the server refuses as expired: renewed, and connected again.
  await dropped(page);
  await page.evaluate(
    (e) => (window as unknown as Harness).__sock.fire("connect_error", e),
    expired,
  );
  await expect
    .poll(async () => (await read(page)).connects)
    .toBeGreaterThan(again.connects);
  const after = await read(page);
  expect(after.refreshes).toBe(before.refreshes + 1);
  expect(after.token).toBe(`fresh-${after.refreshes}`);
  expect(errors).toEqual([]);
});

test("a fresh token doesn't reconnect a socket that is connected, retrying, or replaced", async ({
  page,
}) => {
  const errors = await openLobby(page);
  await page.waitForTimeout(500);
  const refresh = () =>
    page.evaluate(() =>
      (
        window as unknown as {
          __authChange: (e: string, s: unknown) => void;
        }
      ).__authChange("TOKEN_REFRESHED", {
        access_token: "later",
        refresh_token: "r",
        user: { id: "11111111-1111-4111-8111-111111111111" },
      }),
    );
  const start = (await read(page)).connects;
  // Connected: the token goes over the live connection instead.
  await refresh();
  await page.waitForTimeout(300);
  expect((await read(page)).connects).toBe(start);
  // Socket.IO is still retrying on its own (a network drop).
  await page.evaluate(() => {
    (window as unknown as Harness).__sock.connected = false;
  });
  await refresh();
  await page.waitForTimeout(300);
  expect((await read(page)).connects).toBe(start);
  // Another device took over this login: stay paused.
  await page.evaluate(() => {
    const s = (window as unknown as Harness).__sock;
    s.fire("session-replaced", undefined);
    s.active = false;
  });
  await refresh();
  await page.waitForTimeout(300);
  expect((await read(page)).connects).toBe(start);
  expect(errors).toEqual([]);
});

// Every start announces the login twice (the kept session, then Supabase's
// own event) while the server is still being asked if it is awake. Each
// announcement connected, and two CONNECTs on one connection can close it:
// "Connection lost" for a second as the game opened (24 Dec 2026).
test("a login announced twice while waiting for the server connects once", async ({
  page,
}) => {
  const errors = await openLobby(page);
  await page.waitForTimeout(500);
  const connects = await page.evaluate(async () => {
    const w = window as unknown as Harness & {
      __authChange: (e: string, s: unknown) => void;
    };
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
    // As Socket.IO's own: connecting from connect() until disconnect().
    const s = w.__sock as Harness["__sock"] & {
      connect(): unknown;
      disconnect(): unknown;
    };
    let count = 0;
    s.connect = () => (count++, (s.active = true), s);
    s.disconnect = () => ((s.active = s.connected = false), s);
    // The server was last seen awake too long ago, and answers late.
    const now = Date.now.bind(Date);
    Date.now = () => now() + 120_000;
    let awake = () => {};
    const answered = new Promise<void>((done) => (awake = done));
    const asked = window.fetch;
    window.fetch = async (input, init) => {
      if (String(input).includes("/api/health")) await answered;
      return asked(input, init);
    };
    const login = {
      access_token: "another-login",
      refresh_token: "r",
      user: { id: "22222222-2222-4222-8222-222222222222" },
    };
    w.__authChange("SIGNED_IN", login);
    w.__authChange("INITIAL_SESSION", login);
    await pause(200);
    awake();
    await pause(500);
    return count;
  });
  expect(connects).toBe(1);
  expect(errors).toEqual([]);
});
