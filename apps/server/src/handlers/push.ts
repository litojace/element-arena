import type { Socket } from "socket.io";
import type { Reply } from "../../../../packages/shared/src/index.js";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import type { AccountProvider } from "../accounts.js";
import { validDevice, type FriendPush } from "../push.js";

/*
 * Notifications of friends' messages and game news, per device (push.ts):
 * the connection's handlers, moved out of server.ts as they were
 * (docs/code-health-plan.md, step S7a).
 */
export interface PushContext {
  allowed: (limit?: number) => boolean;
  requirePlayer: (cb: unknown) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  friendPush: FriendPush | null;
  accounts: AccountProvider;
}

export function registerPushHandlers(
  socket: Socket,
  {
    allowed,
    requirePlayer,
    account,
    reply,
    fail,
    friendPush,
    accounts,
  }: PushContext,
) {
  // Notifications of friends' messages (push.ts): the key to subscribe
  // with (null: the server sends none), then this device on or off.
  socket.on("push-config", (_data: unknown, cb: unknown) => {
    if (!allowed(10) || typeof cb !== "function") return;
    cb({ ok: true, key: friendPush?.publicKey ?? null });
  });
  socket.on("push-subscribe", async (data: unknown, cb: unknown) => {
    if (!allowed(5) || !requirePlayer(cb)) return;
    const device = validDevice(data);
    if (!friendPush || !accounts.pushDevices)
      return fail(cb, "Notifications aren't available right now.");
    if (!device) return fail(cb, "This browser can't get notifications.");
    try {
      await accounts.pushDevices.save(account()!.id, device);
      reply(cb, { ok: true });
    } catch {
      fail(cb, "Couldn't turn notifications on. Try again.");
    }
  });
  // Game news (admins' announcements) on or off for this device
  // (migration 20261122140000); only the player's own device.
  socket.on("push-news", async (data: unknown, cb: unknown) => {
    if (!allowed(10) || !requirePlayer(cb)) return;
    const d = data as { endpoint?: unknown; on?: unknown } | null;
    if (
      typeof d?.endpoint !== "string" ||
      d.endpoint.length > 1000 ||
      typeof d.on !== "boolean"
    )
      return fail(cb, "Nothing to change.");
    if (!accounts.pushDevices?.setNews)
      return fail(cb, "Game news isn't available right now.");
    try {
      const done = await accounts.pushDevices.setNews(
        account()!.id,
        d.endpoint,
        d.on,
      );
      if (done) reply(cb, { ok: true });
      else fail(cb, "Turn notifications on for this device first.");
    } catch {
      fail(cb, "Couldn't change game news. Try again.");
    }
  });
  socket.on("push-unsubscribe", async (data: unknown, cb: unknown) => {
    if (!allowed(5) || !account()) return;
    const endpoint = (data as { endpoint?: unknown } | null)?.endpoint;
    if (typeof endpoint !== "string" || endpoint.length > 1000)
      return fail(cb, "Nothing to turn off.");
    try {
      await accounts.pushDevices?.remove(endpoint);
      reply(cb, { ok: true });
    } catch {
      fail(cb, "Couldn't turn notifications off. Try again.");
    }
  });
}
