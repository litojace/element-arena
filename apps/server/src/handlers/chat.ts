import type { Socket } from "socket.io";
import type { Reply } from "../../../../packages/shared/src/index.js";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import {
  CHAT_LIMITS,
  CHAT_MODES,
  type ChatLine,
  type ChatMode,
} from "../../../../packages/shared/src/chat.js";
import {
  keptQuick,
  saidQuick,
  stickerById,
} from "../../../../packages/shared/src/stickers.js";
import type { AccountProvider } from "../accounts.js";
import { plazaEmoteFor, type ChatHub, type ChatRoute } from "../chat.js";
import { reportContext, type ChatReports } from "../chat-moderation.js";
import type { PlazaWorld } from "../plaza.js";
import type { StickerOwners } from "../sticker-owners.js";
import type { FriendPush } from "../push.js";

/*
 * Chat: sending, friends' messages, reading, the chat setting, reports and
 * history. The connection's handlers, moved out of server.ts as they were
 * (docs/code-health-plan.md, step S7a). Who hears a line (chatRoute) and
 * GG's honors (honorRoom) read the rooms, so they stay in server.ts and
 * come in here.
 */
export interface ChatContext {
  allowed: (limit?: number) => boolean;
  requirePlayer: (cb: unknown) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => { id: string } | undefined;
  chatRoute: (channel: unknown, to?: unknown) => ChatRoute | null;
  honorRoom: (socket: Socket, from: string) => Promise<void>;
  loadChatFriends: (socket: Socket) => Promise<unknown>;
  accountSockets: (accountId: string) => Socket[];
  connectionLog: (event: string, details: Record<string, unknown>) => void;
  chat: ChatHub;
  chatReports: ChatReports;
  chatFriends: Map<string, Map<string, string>>;
  chatModes: Map<string, ChatMode>;
  stickers: StickerOwners;
  plaza: PlazaWorld;
  friendPush: FriendPush | null;
  accounts: AccountProvider;
}

export function registerChatHandlers(
  socket: Socket,
  {
    allowed,
    requirePlayer,
    account,
    reply,
    fail,
    getSession,
    chatRoute,
    honorRoom,
    loadChatFriends,
    accountSockets,
    connectionLog,
    chat,
    chatReports,
    chatFriends,
    chatModes,
    stickers,
    plaza,
    friendPush,
    accounts,
  }: ChatContext,
) {
  socket.on("chat-send", async (data: unknown, cb: unknown) => {
    if (!allowed(10) || !requirePlayer(cb)) return;
    const input = (data ?? {}) as {
      channel?: unknown;
      to?: unknown;
      text?: unknown;
      quick?: unknown;
      sticker?: unknown;
    };
    // A sticker is said as its own stand-in, whatever emote came with it.
    const sticker = stickerById(input.sticker)?.sticker;
    if (input.sticker !== undefined && !sticker)
      return fail(cb, "Unknown sticker.");
    if (sticker && !(await stickers.owns(account()!.id, sticker.id)))
      return fail(cb, "You don't have that sticker yet.");
    // The player may have signed out while the server looked.
    if (sticker && !requirePlayer(cb)) return;
    const route = chatRoute(input.channel, input.to);
    if (!route) return fail(cb, "There's no one to chat with here.");
    const sent = chat.send(
      account()!.id,
      route,
      sticker
        ? { quick: sticker.standIn, sticker: sticker.id }
        : input.quick !== undefined
          ? { quick: input.quick }
          : { text: input.text },
    );
    if (!sent.ok) return fail(cb, sent.error);
    // In a room the line names the speaker's fighter (a bubble over them).
    if (route.channel === "room" || route.channel === "team") {
      const session = getSession(socket.id);
      if (session) sent.line.fighter = session.id;
    }
    // GG after a match against people honors everyone else who played it
    // (migration 20261202130000): once a match each, by the server.
    if (route.channel === "room" && sent.line.quick === "gg")
      void honorRoom(socket, account()!.id);
    // On the Plaza an emote also pops over your head for everyone, the
    // way the Plaza's own emotes always have (older apps see it too).
    const pop = sent.line.quick && plazaEmoteFor(sent.line.quick);
    if (route.channel === "place" && pop)
      plaza.emote(socket.id, pop, Date.now());
    // Between friends the line is kept (the last 200 a pair), so a friend
    // reads it later; its id is then the stored one, negated, so a page
    // that loads it again knows it. Not kept until the migration runs.
    let kept: boolean | undefined;
    if (route.channel === "friend") {
      kept = false;
      const to = route.members.find((m) => m.accountId !== account()!.id)!;
      sent.line.to = to.accountId;
      try {
        const id = await accounts.friendMessages?.save(
          account()!.id,
          to.accountId,
          sent.line.quick
            ? {
                quick: keptQuick({
                  quick: sent.line.quick,
                  sticker: sent.line.sticker,
                }),
              }
            : { text: sent.line.text },
        );
        if (id) {
          sent.line.id = -id;
          kept = true;
        }
      } catch {
        // Kept in memory only.
      }
    }
    for (const id of sent.deliver)
      for (const s of accountSockets(id)) s.emit("chat", sent.line);
    // A friend who is away (no device connected) gets a notification, if
    // they turned them on: who it's from, never the words.
    if (route.channel === "friend" && sent.line.to) {
      const to = sent.line.to;
      if (!accountSockets(to).length)
        void friendPush
          ?.notify(to, { id: account()!.id, name: account()!.displayName })
          .catch(() => {});
    }
    // A friend's line says whether it was kept (read later) or only shown.
    reply(cb, kept === undefined ? { ok: true } : { ok: true, kept });
  });
  /** A friend's kept messages, as chat lines. */
  const friendHistory = async (route: ChatRoute, me: string) => {
    const friend = route.members.find((m) => m.accountId !== me)!;
    const names = new Map(route.members.map((m) => [m.accountId, m.name]));
    try {
      const rows = await accounts.friendMessages!.history(
        me,
        friend.accountId,
        CHAT_LIMITS.history,
      );
      return rows.map((r): ChatLine => ({
        id: -r.id,
        channel: "friend",
        from: { id: r.from, name: names.get(r.from) ?? "" },
        at: r.at,
        to: r.from === me ? friend.accountId : me,
        ...(r.quick ? saidQuick(r.quick) : { text: r.text ?? "" }),
      }));
    } catch {
      return chat.history(route.key, me);
    }
  };
  // Unread friends' messages (a dot on the chat); reading a friend clears it.
  // The chat's Friends tab: your friends (read afresh), who is online, and
  // how many messages each sent that you haven't read.
  socket.on("chat-friends", async (_data: unknown, cb: unknown) => {
    if (!allowed(10) || typeof cb !== "function") return;
    if (!account()) return cb({ ok: true, friends: [] });
    const me = account()!;
    await loadChatFriends(socket);
    let unread: Record<string, number> = {};
    try {
      unread = (await accounts.friendMessages?.unread(me.id)) ?? {};
    } catch {
      // Nothing kept yet (the database update hasn't run).
    }
    cb({
      ok: true,
      friends: [...(chatFriends.get(me.id) ?? new Map<string, string>())]
        .map(([id, name]) => ({
          id,
          name,
          online: accountSockets(id).length > 0,
          unread: Math.max(0, Number(unread[id]) || 0),
        }))
        .sort(
          (a, b) =>
            b.unread - a.unread ||
            Number(b.online) - Number(a.online) ||
            a.name.localeCompare(b.name),
        ),
    });
  });
  socket.on("chat-unread", async (_data: unknown, cb: unknown) => {
    if (!allowed(10) || typeof cb !== "function") return;
    if (!account()) return cb({ ok: true, unread: {} });
    try {
      cb({
        ok: true,
        unread: (await accounts.friendMessages?.unread(account()!.id)) ?? {},
      });
    } catch {
      cb({ ok: true, unread: {} });
    }
  });
  socket.on("chat-read", (data: unknown) => {
    if (!allowed(10) || !account()) return;
    const to = (data as { to?: unknown } | null)?.to;
    if (typeof to !== "string" || !chatFriends.get(account()!.id)?.has(to))
      return;
    void accounts.friendMessages?.read(account()!.id, to).catch(() => {});
    friendPush?.read(account()!.id, to);
  });
  // The player's chat setting (Settings): free, quick chat only, or off.
  socket.on("chat-mode", (data: unknown, cb: unknown) => {
    if (!allowed(10) || !account()) return;
    const mode = (data as { mode?: unknown } | null)?.mode;
    if (!CHAT_MODES.includes(mode as ChatMode))
      return fail(cb, "Choose free, quick or off.");
    chatModes.set(account()!.id, mode as ChatMode);
    reply(cb, { ok: true });
  });
  // Report a line (App Store Review Guideline 1.2): the server attaches the
  // lines it kept itself, so a report can't be made up.
  socket.on("chat-report", async (data: unknown, cb: unknown) => {
    if (!allowed(5) || !requirePlayer(cb)) return;
    const input = (data ?? {}) as {
      channel?: unknown;
      to?: unknown;
      id?: unknown;
      reason?: unknown;
    };
    const me = account()!;
    const route = chatRoute(input.channel, input.to);
    const kept = route ? chat.history(route.key, me.id) : [];
    const at = kept.findIndex((l) => l.id === input.id);
    const line = kept[at];
    if (!route || !line) return fail(cb, "That message is gone.");
    if (line.from.id === me.id) return fail(cb, "That's your own message.");
    const reason =
      typeof input.reason === "string" ? input.reason.trim().slice(0, 900) : "";
    try {
      await accounts.rpc(socket.data.accessToken, "arena_submit_report", {
        p_category: "player",
        p_message: `Chat: ${line.from.name}${reason ? `: ${reason}` : " (reported from chat)"}`,
        p_context: reportContext(route.key, line.from, kept.slice(0, at + 1)),
      });
    } catch (error) {
      return fail(
        cb,
        error instanceof Error ? error.message : "Couldn't send the report.",
      );
    }
    const { pausedNow } = chatReports.record(me.id, line.from.id);
    if (pausedNow) connectionLog("chat-paused", { account: line.from.id });
    reply(cb, { ok: true });
  });
  socket.on("chat-history", async (data: unknown, cb: unknown) => {
    if (!allowed(10) || !account()) return;
    const input = (data ?? {}) as { channel?: unknown; to?: unknown };
    const route = chatRoute(input.channel, input.to);
    if (typeof cb !== "function") return;
    const me = account()!.id;
    cb({
      ok: true,
      lines: !route
        ? []
        : route.channel === "friend" && accounts.friendMessages
          ? await friendHistory(route, me)
          : chat.history(route.key, me),
    });
  });
}
