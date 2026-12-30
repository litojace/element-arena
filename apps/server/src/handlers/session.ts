import type { Server, Socket } from "socket.io";
import {
  blankInput,
  resumeSchema,
  type Reply,
} from "../../../../packages/shared/src/index.js";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import type { ChatMode } from "../../../../packages/shared/src/chat.js";
import { authorize, type AccountProvider } from "../accounts.js";
import type { ChatHub } from "../chat.js";
import type { QueueLeave } from "../matchmaking.js";
import type { Parties, Party } from "../party.js";
import type { PlazaWorld } from "../plaza.js";
import type { PresenceHistory } from "../presence-history.js";
import { RaidArena } from "../raid.js";
import { isSpireArena } from "../spire.js";
import { resume } from "../room-phases.js";
import type { Session } from "../server.js";
import type { Arena } from "../simulation.js";

/*
 * A connection's own life: a refreshed login token, picking a match back
 * up after a reconnect ("resume"), leaving a room, and the disconnect.
 * The connection's handlers, moved out of server.ts as they were
 * (docs/code-health-plan.md, step S7d).
 */
export interface SessionContext {
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  stopWatching: () => void;
  leaveQuick: (why: QueueLeave) => boolean;
  rejoinParty: () => void;
  leaveParty: (accountId: string) => void;
  emitParty: (party: Party, ended?: boolean) => void;
  loadChatBlocks: (socket: Socket) => Promise<void>;
  claimAccount: (socket: Socket) => void;
  ownsConnection: (socket: Socket) => boolean;
  joinChannel: (socket: Socket, arena: Arena) => void;
  detach: (session: Session, permanent?: boolean) => void;
  broadcast: (arena: Arena) => void;
  /** A story stage that ended while its player was away: its result again. */
  tellStoryResult: (arena: Arena) => void;
  accountSockets: (accountId: string) => Socket[];
  connectionLog: (event: string, details: Record<string, unknown>) => void;
  io: Server;
  chat: ChatHub;
  parties: Parties;
  plaza: PlazaWorld;
  presenceHistory: PresenceHistory;
  accounts: AccountProvider;
  rooms: Map<string, Arena>;
  sessions: Map<string, Session>;
  socketSessions: Map<string, Session>;
  activeAccounts: Map<string, string>;
  laggingSockets: Map<string, { code: string; from: number }>;
  chatStops: Map<string, number>;
  chatModes: Map<string, ChatMode>;
  chatFriends: Map<string, Map<string, string>>;
  partyAwayMs: number;
  partyAwayTimers: Set<ReturnType<typeof setTimeout>>;
}

export function registerSessionHandlers(
  socket: Socket,
  {
    requirePlayer,
    allowed,
    account,
    reply,
    fail,
    getSession,
    stopWatching,
    leaveQuick,
    rejoinParty,
    leaveParty,
    emitParty,
    loadChatBlocks,
    claimAccount,
    ownsConnection,
    joinChannel,
    detach,
    broadcast,
    tellStoryResult,
    accountSockets,
    connectionLog,
    io,
    chat,
    parties,
    plaza,
    presenceHistory,
    accounts,
    rooms,
    sessions,
    socketSessions,
    activeAccounts,
    laggingSockets,
    chatStops,
    chatModes,
    chatFriends,
    partyAwayMs,
    partyAwayTimers,
  }: SessionContext,
) {
  // The client hands over each refreshed login token (they expire hourly).
  socket.on("token", async (data: unknown, cb: unknown) => {
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const token =
      data && typeof data === "object"
        ? (data as { token?: unknown }).token
        : undefined;
    try {
      const next = await authorize(accounts, token);
      if (!ownsConnection(socket))
        return fail(cb, "This connection is no longer active.");
      const current = account();
      if (current && current.id !== next.id)
        return fail(cb, "This connection belongs to a different account.");
      socket.data.accessToken = token;
      socket.data.account = next;
      claimAccount(socket);
      if (!current) {
        void loadChatBlocks(socket);
        rejoinParty();
      }
      if (!next.guest) void presenceHistory.touch(next.id, token as string);
      socket.data.expiredChecks = 0;
      reply(cb, { ok: true });
    } catch (error) {
      fail(cb, error instanceof Error ? error.message : "Login required.");
    }
  });
  socket.on("resume", async (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(15)) return fail(cb, "Too many requests.");
    const result = resumeSchema.safeParse(data);
    if (!result.success) return fail(cb, "Invalid session.");
    if (getSession(socket.id))
      return fail(cb, "You already have an active session.");
    const s = sessions.get(result.data.token);
    if (s && s.accountId !== account()!.id)
      return fail(cb, "This room session belongs to a different account.");
    if (!s || s.expires < Date.now())
      return fail(cb, "Your session expired. Create or join a room again.");
    if (s.socketId) return fail(cb, "This player is already connected.");
    const arena = rooms.get(s.code);
    const p = arena?.players.find((p) => p.id === s.id);
    if (!arena || !p) return fail(cb, "Room expired.");
    if (arena.practice) {
      try {
        socket.data.account = await authorize(
          accounts,
          socket.data.accessToken,
          false,
        );
      } catch (error) {
        return fail(
          cb,
          error instanceof Error ? error.message : "Sign in required.",
        );
      }
      if (s.socketId) return fail(cb, "This player is already connected.");
    }
    if (!requirePlayer(cb)) return;
    s.socketId = socket.id;
    socketSessions.set(socket.id, s);
    s.expires = Infinity;
    p.connected = true;
    p.lastInput = blankInput();
    arena.clearInputQueue(p.id);
    if (arena instanceof RaidArena) arena.release(p.id);
    // Back on an older build with rare blessings on offer: ordinary ones.
    if (isSpireArena(arena)) arena.dealAgain(p.id);
    joinChannel(socket, arena);
    resume(arena);
    reply(cb, { ok: true, id: s.id, code: s.code, token: s.token });
    broadcast(arena);
    // After the state: the game keeps a result for the room it is in.
    tellStoryResult(arena);
  });
  socket.on("leave", (data: unknown, cb: unknown) => {
    let s = getSession(socket.id);
    const token =
      data && typeof data === "object"
        ? (data as { token?: unknown }).token
        : undefined;
    if (!s && typeof token === "string") {
      const reserved = sessions.get(token);
      if (reserved && reserved.accountId !== account()?.id)
        return fail(cb, "This room session belongs to a different account.");
      if (reserved?.socketId && reserved.socketId !== socket.id)
        return fail(cb, "This room is active in another tab.");
      s = reserved;
    }
    if (s) {
      void socket.leave(s.code);
      detach(s, true);
    }
    reply(cb, { ok: true });
  });
  socket.on("disconnect", (reason: string) => {
    leaveQuick("disconnect");
    // Record why a player in a room dropped: the opponent only sees
    // "Opponent disconnected", and Socket.IO's reason says whether the
    // connection closed, errored, went quiet (ping timeout) or was kicked.
    const dropped = getSession(socket.id);
    if (dropped) {
      const arena = rooms.get(dropped.code);
      const conn = socket.conn as unknown as {
        transport?: { name?: string };
      };
      connectionLog("arena-disconnect", {
        reason,
        transport: conn.transport?.name ?? "unknown",
        ...(socket.data.sessionReplaced ? { replaced: true } : {}),
        room: dropped.code,
        mode: arena?.mode,
        phase: arena?.phase,
        account: dropped.accountId,
        connectedFor: Math.round((Date.now() - socket.handshake.issued) / 1000),
      });
    }
    const who = account();
    if (who && activeAccounts.get(who.id) === socket.id)
      activeAccounts.delete(who.id);
    const stillOnline =
      who &&
      [...io.sockets.sockets.values()].some(
        (other) =>
          other.id !== socket.id &&
          other.connected &&
          other.data.account?.id === who.id,
      );
    if (who && !who.guest && !stillOnline)
      void presenceHistory.touch(who.id, socket.data.accessToken, true);
    if (who && !stillOnline) {
      // The party keeps your place for a while (a locked phone, a network
      // change); still gone by then, it lets you go.
      const party = parties.setAway(who.id, Date.now() + partyAwayMs);
      if (party) {
        emitParty(party);
        const check = setTimeout(() => {
          partyAwayTimers.delete(check);
          if (
            parties.lapsed(Date.now()).includes(who.id) &&
            !accountSockets(who.id).some((s) => s.connected)
          )
            leaveParty(who.id);
        }, partyAwayMs + 50);
        check.unref?.();
        partyAwayTimers.add(check);
      }
      chat.forget(who.id);
      chatStops.delete(who.id);
      chatModes.delete(who.id);
      chatFriends.delete(who.id);
    }
    plaza.leave(socket.id);
    laggingSockets.delete(socket.id);
    stopWatching();
    const s = getSession(socket.id);
    if (s) detach(s);
  });
}
