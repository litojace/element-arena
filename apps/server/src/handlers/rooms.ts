import { randomUUID } from "node:crypto";
import type { Server, Socket } from "socket.io";
import type {
  PartyListing,
  Reply,
  RoomListing,
} from "../../../../packages/shared/src/index.js";
import {
  friendsSchema,
  partyPlanSeats,
  roomInviteRequestSchema,
  type Account,
} from "../../../../packages/shared/src/accounts.js";
import type { AccountProvider } from "../accounts.js";
import { FILL_BOT_LEVEL, type BotDifficulty } from "../bot.js";
import type { ChatHub } from "../chat.js";
import type { Parties } from "../party.js";
import type { RoomEvent } from "../room-phases.js";
import type { RoomListingState } from "../room-lock.js";
import type { Session } from "../server.js";
import type { Arena } from "../simulation.js";

/*
 * Rooms you're not playing in yet: watching a friend's room, inviting a
 * friend into yours (and turning an invite down), the public rooms list,
 * and a listed room's host tools (remove a player, fill with bots). The
 * connection's handlers, moved out of server.ts as they were
 * (docs/code-health-plan.md, step S7d).
 */
const MAX_WATCHERS = 6;

type RoomAction = (arena: Arena, id: string) => void;
export interface RoomsContext {
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  updating: (cb: unknown) => boolean;
  stopWatching: () => void;
  welcomeIn: (code: string) => boolean;
  withRoomIn: (
    event: RoomEvent,
    cb: unknown,
    action: RoomAction,
    rateLimited?: boolean,
  ) => void;
  joinChannel: (socket: Socket, arena: Arena) => void;
  watchersOf: (code: string) => string[];
  detach: (session: Session, permanent?: boolean) => void;
  broadcast: (arena: Arena) => void;
  canStart: (arena: Arena) => boolean;
  startArena: (arena: Arena) => void;
  seatBots: (arena: Arena) => void;
  accountSockets: (accountId: string) => Socket[];
  io: Server;
  chat: ChatHub;
  parties: Parties;
  accounts: AccountProvider;
  rooms: Map<string, Arena>;
  sessions: Map<string, Session>;
  watchers: Map<string, { code: string; name: string }>;
  listings: WeakMap<Arena, RoomListingState>;
  fighterAccounts: WeakMap<Arena, Map<string, string>>;
  fillLevels: WeakMap<Arena, BotDifficulty>;
  quickRooms: WeakMap<Arena, "human" | "bot">;
  roomInviteCooldowns: Map<string, number>;
  roomInvitesPending: Set<string>;
  roomInvitesOut: Map<string, { code: string; expiresAt: number }>;
}

export function registerRoomsHandlers(
  socket: Socket,
  {
    requirePlayer,
    allowed,
    account,
    reply,
    fail,
    getSession,
    updating,
    stopWatching,
    welcomeIn,
    withRoomIn,
    joinChannel,
    watchersOf,
    detach,
    broadcast,
    canStart,
    startArena,
    seatBots,
    accountSockets,
    io,
    chat,
    parties,
    accounts,
    rooms,
    sessions,
    watchers,
    listings,
    fighterAccounts,
    fillLevels,
    quickRooms,
    roomInviteCooldowns,
    roomInvitesPending,
    roomInvitesOut,
  }: RoomsContext,
) {
  // Watch a friend's room: live view only, no seat and no inputs.
  socket.on("watch", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(15)) return fail(cb, "Too many requests.");
    const code =
      data && typeof data === "object"
        ? String((data as { code?: unknown }).code ?? "")
            .trim()
            .toUpperCase()
        : "";
    if (!/^[A-Z0-9]{6}$/.test(code))
      return fail(cb, "Enter the six-character room code.");
    if (getSession(socket.id))
      return fail(cb, "Leave your current room first.");
    const arena = rooms.get(code);
    if (!arena || arena.practice || arena.bots.size)
      return fail(cb, "Room not found. Check the code with your friend.");
    if (listings.get(arena)?.lock && !welcomeIn(code))
      return fail(cb, "This room is locked.");
    // Check the seat before leaving any room already being watched, so a
    // full room doesn't also end the current watch.
    const already = watchers.get(socket.id)?.code === code;
    if (!already && watchersOf(code).length >= MAX_WATCHERS)
      return fail(cb, "This room already has the most watchers it allows.");
    stopWatching();
    watchers.set(socket.id, { code, name: account()!.displayName });
    joinChannel(socket, arena);
    reply(cb, { ok: true, code });
    broadcast(arena);
  });
  socket.on("unwatch", (_data: unknown, cb: unknown) => {
    stopWatching();
    reply(cb, { ok: true });
  });
  socket.on("room-invite", async (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const parsed = roomInviteRequestSchema.safeParse(data);
    if (!parsed.success) return fail(cb, "Choose a friend to invite.");
    const sender = account()!,
      targetId = parsed.data.playerId;
    const seat = getSession(socket.id),
      arena = seat && rooms.get(seat.code);
    const lobbyAvailable = () =>
      !!arena &&
      arena.phase === "lobby" &&
      !arena.practice &&
      !arena.bots.size &&
      arena.players.length < arena.size &&
      getSession(socket.id) === seat &&
      socket.connected;
    if (!lobbyAvailable())
      return fail(cb, "Open a room with an available seat first.");
    const key = `${sender.id}:${targetId}`;
    for (const [id, until] of roomInviteCooldowns)
      if (until <= Date.now()) roomInviteCooldowns.delete(id);
    if (roomInvitesPending.has(key) || roomInviteCooldowns.has(key))
      return fail(cb, "Invite already sent. Give your friend a moment.");
    if (roomInviteCooldowns.size >= 1000)
      return fail(cb, "Try inviting again in a moment.");
    roomInvitesPending.add(key);
    try {
      const list = friendsSchema.parse(
        await accounts.rpc(socket.data.accessToken, "arena_friends", {}),
      );
      if (
        targetId === sender.id ||
        !list.friends.some((f) => f.id === targetId)
      )
        return fail(cb, "You can only invite someone on your friends list.");
      // Recheck after the database call: the room may have filled or started.
      if (!lobbyAvailable()) return fail(cb, "This room is no longer open.");
      const targets = [...io.sockets.sockets.values()].filter(
        (s) => s.data.account?.id === targetId && !s.data.account?.suspended,
      );
      if (!targets.length) return fail(cb, "Your friend is offline.");
      if ([...sessions.values()].some((s) => s.accountId === targetId))
        return fail(cb, "Your friend is already in a room.");
      if (targets.some((s) => watchers.has(s.id)))
        return fail(cb, "Your friend is watching a match.");
      const expiresAt = Date.now() + 90000;
      roomInviteCooldowns.set(key, Date.now() + 30000);
      const invite = {
        id: randomUUID(),
        fromId: sender.id,
        name: sender.displayName,
        code: arena!.code,
        mode: arena!.mode,
        expiresAt,
      };
      for (const [id, out] of roomInvitesOut)
        if (out.expiresAt <= Date.now()) roomInvitesOut.delete(id);
      roomInvitesOut.set(key, { code: arena!.code, expiresAt });
      for (const target of targets) target.emit("room-invite", invite);
      reply(cb, { ok: true });
    } catch {
      fail(cb, "Couldn't check your friends. Try again.");
    } finally {
      roomInvitesPending.delete(key);
    }
  });
  // A room invitation turned down: the sender may invite again at once.
  socket.on("room-invite-decline", (data: unknown, cb: unknown) => {
    if (!account()) return fail(cb, "Please log in to play.");
    const fromId = (data as { fromId?: unknown } | null)?.fromId;
    const key = typeof fromId === "string" && `${fromId}:${account()!.id}`;
    if (key && roomInvitesOut.delete(key)) {
      roomInviteCooldowns.delete(key);
      for (const s of accountSockets(fromId as string))
        s.emit("invite-declined", {
          playerId: account()!.id,
          name: account()!.displayName,
        });
    }
    reply(cb, { ok: true });
  });
  /**
   * The public list of rooms (Rooms): rooms waiting for players, and
   * matches on in them that can be watched. Never a room of someone you
   * blocked or who blocked you, nor one whose host removed you.
   */
  socket.on("rooms-list", (_data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const me = account()!.id;
    const list: RoomListing[] = [];
    for (const arena of rooms.values()) {
      const listing = listings.get(arena);
      if (!listing || listing.removed.has(me)) continue;
      if (arena.mode === "raid") continue;
      const accountsIn = fighterAccounts.get(arena);
      const humans = arena.players.filter((p) => !arena.bots.has(p.id));
      const host = humans.find((p) => p.connected) ?? humans[0];
      if (!host) continue;
      if (
        humans.some((p) => {
          const id = accountsIn?.get(p.id);
          return !!id && (chat.blocks(id, me) || chat.blocks(me, id));
        })
      )
        continue;
      const playing = arena.phase !== "lobby";
      // A finished match, or one with bots in it, has nothing to offer.
      if (playing && (arena.phase === "finished" || arena.bots.size)) continue;
      list.push({
        code: arena.code,
        host: host.name,
        mode: arena.mode,
        ...(arena.rule("random") ? { random: true } : {}),
        players: humans.length,
        size: arena.size,
        locked: !!listing.lock,
        playing,
      });
    }
    // Rooms you can join first, the fullest first (closest to starting).
    const rank = (r: RoomListing) =>
      r.playing ? 2 : r.players >= r.size ? 1 : 0;
    list.sort(
      (a, b) =>
        rank(a) - rank(b) ||
        b.players - a.players ||
        a.host.localeCompare(b.host),
    );
    // Parties open to everyone, with a seat, not in a room right now,
    // never with someone you blocked or who blocked you, nor one whose
    // leader removed you; never your own.
    const open: PartyListing[] = [];
    for (const party of parties.listed()) {
      const seats = partyPlanSeats(party.listing!.plan);
      if (party.room || party.members.length >= seats) continue;
      if (party.listing!.removed.has(me)) continue;
      if (party.members.some((m) => m.id === me)) continue;
      if (
        party.members.some(
          (m) => chat.blocks(m.id, me) || chat.blocks(me, m.id),
        )
      )
        continue;
      const lead = party.members.find((m) => m.id === party.leader);
      open.push({
        code: party.code,
        host: lead?.name ?? party.members[0].name,
        plan: party.listing!.plan,
        players: party.members.length,
        size: seats,
      });
    }
    open.sort((a, b) => b.players - a.players || a.host.localeCompare(b.host));
    reply(cb, {
      ok: true,
      rooms: list.slice(0, 50),
      parties: open.slice(0, 50),
    });
  });
  /** The host of a listed room removes a player from it (lobby only). */
  socket.on("room-kick", (data: unknown, cb: unknown) =>
    withRoomIn("room-kick", cb, (a, id) => {
      const target =
        data && typeof data === "object"
          ? (data as { playerId?: unknown }).playerId
          : undefined;
      const listing = listings.get(a);
      if (!listing)
        return fail(cb, "Players can only be removed before the match.");
      if (a.players[0]?.id !== id)
        return fail(cb, "Only the room host can remove players.");
      if (typeof target !== "string" || target === id)
        return fail(cb, "Invalid request.");
      const seat = [...sessions.values()].find(
        (s) => s.code === a.code && s.id === target,
      );
      if (!seat) return fail(cb, "That player has already left.");
      listing.removed.add(seat.accountId);
      for (const s of accountSockets(seat.accountId)) {
        if (seat.socketId === s.id) void s.leave(a.code);
        s.emit("room-kicked", { code: a.code });
      }
      detach(seat, true);
      reply(cb, { ok: true });
    }),
  );
  /**
   * The host of a listed 2v2 or Free-for-all room, everyone in it ready:
   * bots (Hard) take the empty seats and the match starts. A bot match
   * from then on, as when a search fills with bots.
   */
  socket.on("room-bots", (_data: unknown, cb: unknown) =>
    withRoomIn("room-bots", cb, (a, id) => {
      if (!listings.has(a) || a.mode === "duel")
        return fail(cb, "Bots can fill a listed 2v2 or Free-for-all room.");
      if (a.players[0]?.id !== id)
        return fail(cb, "Only the room host can add bots.");
      if (a.players.length >= a.size) return fail(cb, "This room is full.");
      if (!a.players.every((p) => p.ready && p.connected))
        return fail(cb, "Everyone in the room must be ready first.");
      if (updating(cb)) return;
      fillLevels.set(a, FILL_BOT_LEVEL);
      seatBots(a);
      if (a.bots.size) quickRooms.set(a, "bot");
      if (canStart(a)) startArena(a);
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
}
