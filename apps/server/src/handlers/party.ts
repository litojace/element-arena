import { randomUUID } from "node:crypto";
import type { Socket } from "socket.io";
import {
  FIGHTER_IDS,
  type Reply,
} from "../../../../packages/shared/src/index.js";
import {
  friendsSchema,
  partyAcceptSchema,
  partyInviteRequestSchema,
  partyListSchema,
  type Account,
} from "../../../../packages/shared/src/accounts.js";
import type { AccountProvider } from "../accounts.js";
import type { ChatHub } from "../chat.js";
import {
  PARTY_PRIVACY,
  type Parties,
  type Party,
  type PartyPrivacy,
} from "../party.js";
import type { Session } from "../server.js";
import type { Arena } from "../simulation.js";

/*
 * Parties before a room: invites, joining, leaving, the leader's tools,
 * the ready check, asking to join, the members' fighters and looks, and
 * following the leader into a room. The connection's handlers, moved out
 * of server.ts as they were (docs/code-health-plan.md, step S7c). Leaving
 * a party (leaveParty) and being shown it again on reconnecting
 * (rejoinParty) stay in server.ts: the disconnect and the login token use
 * them too.
 */
export interface PartyContext {
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  inRoom: (accountId: string) => boolean;
  accountSockets: (accountId: string) => Socket[];
  emitParty: (party: Party, ended?: boolean) => void;
  loadPartyAppearance: (account: Account, token: string) => Promise<unknown>;
  clearCheckLater: (party: Party) => void;
  watchCheck: (party: Party) => void;
  leaveParty: (accountId: string) => void;
  parties: Parties;
  chat: ChatHub;
  accounts: AccountProvider;
  rooms: Map<string, Arena>;
  sessions: Map<string, Session>;
  watchers: Map<string, { code: string; name: string }>;
  roomInvitesPending: Set<string>;
  readyCheckMs: number;
}

export function registerPartyHandlers(
  socket: Socket,
  {
    requirePlayer,
    allowed,
    account,
    reply,
    fail,
    getSession,
    inRoom,
    accountSockets,
    emitParty,
    loadPartyAppearance,
    clearCheckLater,
    watchCheck,
    leaveParty,
    parties,
    chat,
    accounts,
    rooms,
    sessions,
    watchers,
    roomInvitesPending,
    readyCheckMs,
  }: PartyContext,
) {
  // Parties before a room: friends gather on the Lobby, then follow the
  // leader into the room their PLAY opens.
  const knownCharacter = (id: string) =>
    (FIGHTER_IDS as readonly string[]).includes(id);
  const memberOf = (character: string) => ({
    id: account()!.id,
    name: account()!.displayName,
    character,
  });
  socket.on("party-invite", async (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const parsed = partyInviteRequestSchema.safeParse(data);
    if (!parsed.success || !knownCharacter(parsed.data.character))
      return fail(cb, "Choose a friend to invite.");
    const sender = account()!,
      targetId = parsed.data.playerId;
    if (getSession(socket.id) || inRoom(sender.id))
      return fail(cb, "Leave your room to start a party.");
    const key = `party:${sender.id}:${targetId}`;
    if (roomInvitesPending.has(key))
      return fail(cb, "Invite already sent. Give your friend a moment.");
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
      const targets = accountSockets(targetId);
      if (!targets.length) return fail(cb, "Your friend is offline.");
      if (inRoom(targetId))
        return fail(cb, "Your friend is already in a room.");
      if (targets.some((s) => watchers.has(s.id)))
        return fail(cb, "Your friend is watching a match.");
      if (!socket.connected || getSession(socket.id))
        return fail(cb, "Try again.");
      // Nobody joins a party with someone either of them blocked (the
      // reason isn't told: a block stays private).
      const current = parties.of(sender.id);
      if (
        (current?.members ?? [{ id: sender.id }]).some((m) =>
          chat.blocks(m.id, targetId),
        )
      )
        return fail(cb, "Your friend can't join this party.");
      const result = parties.invite(
        memberOf(parsed.data.character),
        targetId,
        Date.now(),
      );
      if (!result.ok) return fail(cb, result.error);
      const lead = result.party.members.find(
        (m) => m.id === result.party.leader,
      );
      const invite = {
        id: randomUUID(),
        fromId: sender.id,
        name: sender.displayName,
        code: result.party.code,
        mode: "party" as const,
        expiresAt: result.expiresAt,
        // A member invited you: whose party it is.
        ...(lead && lead.id !== sender.id ? { leader: lead.name } : {}),
      };
      for (const target of targets) target.emit("room-invite", invite);
      emitParty(result.party);
      if (!parties.appearanceOf(sender.id))
        void loadPartyAppearance(sender, socket.data.accessToken);
      reply(cb, { ok: true });
    } catch {
      fail(cb, "Couldn't check your friends. Try again.");
    } finally {
      roomInvitesPending.delete(key);
    }
  });
  socket.on("party-accept", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const parsed = partyAcceptSchema.safeParse(data);
    if (!parsed.success || !knownCharacter(parsed.data.character))
      return fail(cb, "This invitation has expired.");
    if (getSession(socket.id) || inRoom(account()!.id))
      return fail(cb, "Leave your current room before joining a party.");
    const result = parties.accept(
      memberOf(parsed.data.character),
      parsed.data.code,
      Date.now(),
    );
    if (!result.ok) return fail(cb, result.error);
    if (result.disbanded) emitParty(result.disbanded, true);
    else if (result.left) emitParty(result.left);
    emitParty(result.party);
    void loadPartyAppearance(account()!, socket.data.accessToken);
    reply(cb, { ok: true });
  });
  socket.on("party-decline", (data: unknown, cb: unknown) => {
    if (!account()) return fail(cb, "Please log in to play.");
    const code = partyAcceptSchema.shape.code.safeParse(
      (data as { code?: unknown } | null)?.code,
    );
    const invite = code.success
      ? parties.decline(account()!.id, code.data)
      : undefined;
    if (invite) {
      for (const s of accountSockets(invite.fromId))
        s.emit("invite-declined", {
          playerId: account()!.id,
          name: account()!.displayName,
        });
      const party = parties.of(invite.fromId);
      if (party) emitParty(party);
    }
    reply(cb, { ok: true });
  });
  socket.on("party-leave", (_data: unknown, cb: unknown) => {
    if (!account()) return fail(cb, "Please log in to play.");
    leaveParty(account()!.id);
    reply(cb, { ok: true });
  });
  // The leader removes a member: they leave the party (not a room they
  // sit in) and are told so.
  socket.on("party-kick", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const playerId = (data as { playerId?: unknown } | null)?.playerId;
    if (typeof playerId !== "string") return fail(cb, "Choose a player.");
    const result = parties.kick(account()!.id, playerId);
    if (!result.ok) return fail(cb, result.error);
    for (const s of accountSockets(playerId)) {
      s.emit("party", null);
      s.emit("party-kicked", { by: account()!.displayName });
    }
    if (result.disbanded) {
      emitParty(result.disbanded, true);
      chat.drop(`party:${result.disbanded.code}`);
    } else {
      emitParty(result.party);
      clearCheckLater(result.party);
    }
    reply(cb, { ok: true });
  });
  // The leader hands the lead to another member ("Promote").
  socket.on("party-promote", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const playerId = (data as { playerId?: unknown } | null)?.playerId;
    if (typeof playerId !== "string") return fail(cb, "Choose a player.");
    const result = parties.promote(account()!.id, playerId, (id, code) =>
      [...sessions.values()].some((s) => s.accountId === id && s.code === code),
    );
    if (!result.ok) return fail(cb, result.error);
    emitParty(result.party);
    reply(cb, { ok: true });
  });
  // The leader sets who can join: open, ask (the default) or invite-only.
  socket.on("party-privacy", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const privacy = (data as { privacy?: unknown } | null)?.privacy;
    if (!PARTY_PRIVACY.includes(privacy as PartyPrivacy))
      return fail(cb, "Choose who can join.");
    const result = parties.setPrivacy(account()!.id, privacy as PartyPrivacy);
    if (!result.ok) return fail(cb, result.error);
    emitParty(result.party);
    reply(cb, { ok: true });
  });
  /**
   * Open your party to everyone (owner, 6 Dec 2026): Rooms lists it with
   * what you plan to play, and anyone may join. Alone, a party of one is
   * made for it. Only the leader may; the joins are checked below.
   */
  socket.on("party-list", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const parsed = partyListSchema.safeParse(data);
    if (!parsed.success) return fail(cb, "Choose what you'll play.");
    const character = parsed.data.character;
    const result = parties.list(
      memberOf(character && knownCharacter(character) ? character : "voltkit"),
      parsed.data.plan,
    );
    if (!result.ok) return fail(cb, result.error);
    emitParty(result.party);
    if (result.created)
      void loadPartyAppearance(account()!, socket.data.accessToken);
    reply(cb, { ok: true });
  });
  socket.on("party-unlist", (_data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const result = parties.unlist(account()!.id);
    if (!result.ok) return fail(cb, result.error);
    if (result.disbanded) emitParty(result.disbanded, true);
    else emitParty(result.party);
    reply(cb, { ok: true });
  });
  /**
   * Join a party open to everyone (Rooms). The server decides who may:
   * it must still be listed, have a seat, and not hold anyone you
   * blocked or who blocked you, nor have removed you; and you can't be
   * in a room.
   */
  socket.on("party-join", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const parsed = partyAcceptSchema.safeParse(data);
    if (!parsed.success || !knownCharacter(parsed.data.character))
      return fail(cb, "This party isn't open any more.");
    if (getSession(socket.id) || inRoom(account()!.id))
      return fail(cb, "Leave your current room before joining a party.");
    const me = account()!.id;
    const party = parties.listed().find((p) => p.code === parsed.data.code);
    // Someone you blocked, or who blocked you: as if it weren't there.
    if (
      !party ||
      party.members.some(
        (m) => m.id !== me && (chat.blocks(m.id, me) || chat.blocks(me, m.id)),
      )
    )
      return fail(cb, "This party isn't open any more.");
    const result = parties.joinListed(
      memberOf(parsed.data.character),
      parsed.data.code,
    );
    if (!result.ok) return fail(cb, result.error);
    if (result.disbanded) emitParty(result.disbanded, true);
    else if (result.left) emitParty(result.left);
    emitParty(result.party);
    void loadPartyAppearance(account()!, socket.data.accessToken);
    reply(cb, { ok: true });
  });
  // A ready check: the leader asks, each member answers Ready / Not ready.
  socket.on("party-ready-check", (_data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const result = parties.startCheck(account()!.id, Date.now(), readyCheckMs);
    if (!result.ok) return fail(cb, result.error);
    emitParty(result.party);
    watchCheck(result.party);
    reply(cb, { ok: true });
  });
  socket.on("party-ready", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(20)) return fail(cb, "Too many requests.");
    const ready = (data as { ready?: unknown } | null)?.ready;
    if (typeof ready !== "boolean") return fail(cb, "Ready or not?");
    const result = parties.answerCheck(account()!.id, ready, Date.now());
    if (!result.ok) return fail(cb, result.error);
    emitParty(result.party);
    clearCheckLater(result.party);
    reply(cb, { ok: true });
  });
  // Ask to join a friend's party: the friend answers (Accept / Decline).
  socket.on("party-ask", async (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const parsed = partyInviteRequestSchema.safeParse(data);
    if (!parsed.success || !knownCharacter(parsed.data.character))
      return fail(cb, "Choose a friend.");
    const me = account()!,
      targetId = parsed.data.playerId;
    if (getSession(socket.id) || inRoom(me.id))
      return fail(cb, "Leave your room first.");
    const key = `ask:${me.id}:${targetId}`;
    if (roomInvitesPending.has(key))
      return fail(cb, "Already asked. Give your friend a moment.");
    roomInvitesPending.add(key);
    try {
      const list = friendsSchema.parse(
        await accounts.rpc(socket.data.accessToken, "arena_friends", {}),
      );
      if (targetId === me.id || !list.friends.some((f) => f.id === targetId))
        return fail(cb, "You can only ask someone on your friends list.");
      const targets = accountSockets(targetId);
      if (!targets.length) return fail(cb, "Your friend is offline.");
      if (inRoom(targetId))
        return fail(cb, "Your friend is in a room. Join it from Friends.");
      if (!socket.connected || getSession(socket.id))
        return fail(cb, "Try again.");
      const theirs = parties.of(targetId);
      if (
        (theirs?.members ?? [{ id: targetId }]).some((m) =>
          chat.blocks(m.id, me.id),
        )
      )
        return fail(cb, "You can't join this party.");
      if (theirs && (theirs.privacy ?? "ask") === "closed")
        return fail(cb, "That party is invite-only.");
      // An open party: friends join at once, nobody needs to answer.
      if (theirs && theirs.privacy === "open") {
        const joined = parties.link(
          theirs.members.find((m) => m.id === targetId)!,
          memberOf(parsed.data.character),
        );
        if (!joined.ok) return fail(cb, joined.error);
        if (joined.disbanded) emitParty(joined.disbanded, true);
        else if (joined.left) emitParty(joined.left);
        emitParty(joined.party);
        void loadPartyAppearance(me, socket.data.accessToken);
        return reply(cb, { ok: true, joined: true });
      }
      const result = parties.ask(
        memberOf(parsed.data.character),
        targetId,
        Date.now(),
      );
      if (!result.ok) return fail(cb, result.error);
      for (const target of targets)
        target.emit("party-ask", {
          id: randomUUID(),
          fromId: me.id,
          name: me.displayName,
          expiresAt: result.expiresAt,
        });
      reply(cb, { ok: true });
    } catch {
      fail(cb, "Couldn't check your friends. Try again.");
    } finally {
      roomInvitesPending.delete(key);
    }
  });
  socket.on("party-ask-answer", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const { fromId, accept, character } = (data ?? {}) as {
      fromId?: unknown;
      accept?: unknown;
      character?: unknown;
    };
    if (typeof fromId !== "string" || typeof accept !== "boolean")
      return fail(cb, "This request has expired.");
    const me = account()!;
    const ask = parties.answer(me.id, fromId, Date.now(), accept);
    if (!ask) return fail(cb, "This request has expired.");
    const tell = (event: string, payload: unknown) => {
      for (const s of accountSockets(fromId)) s.emit(event, payload);
    };
    if (!accept) {
      tell("party-ask-declined", { playerId: me.id, name: me.displayName });
      return reply(cb, { ok: true });
    }
    const asker = accountSockets(fromId);
    if (!asker.length) return fail(cb, `${ask.from.name} went offline.`);
    if (inRoom(fromId)) return fail(cb, `${ask.from.name} is in a room now.`);
    const mine = parties.of(me.id);
    if (
      (mine?.members ?? [{ id: me.id }]).some((m) => chat.blocks(m.id, fromId))
    )
      return fail(cb, "They can't join this party.");
    const fighter =
      mine?.members.find((m) => m.id === me.id)?.character ??
      (typeof character === "string" && knownCharacter(character)
        ? character
        : "voltkit");
    const result = parties.link(memberOf(fighter), ask.from);
    if (!result.ok) return fail(cb, result.error);
    if (result.disbanded) emitParty(result.disbanded, true);
    else if (result.left) emitParty(result.left);
    emitParty(result.party);
    tell("party-ask-accepted", { playerId: me.id, name: me.displayName });
    void loadPartyAppearance(
      asker[0].data.account as Account,
      asker[0].data.accessToken,
    );
    if (!parties.appearanceOf(me.id))
      void loadPartyAppearance(me, socket.data.accessToken);
    reply(cb, { ok: true });
  });
  socket.on("party-character", (data: unknown) => {
    const character = (data as { character?: unknown } | null)?.character;
    if (!account() || !allowed(20) || typeof character !== "string") return;
    if (!knownCharacter(character)) return;
    const party = parties.setCharacter(account()!.id, character);
    if (party) emitParty(party);
  });
  // A member saved a new look (Wardrobe, Shop): read it again from their
  // account, so the others see it. The message carries nothing to trust.
  socket.on("party-look", () => {
    if (!account() || !allowed(20) || !parties.of(account()!.id)) return;
    void loadPartyAppearance(account()!, socket.data.accessToken);
  });
  // The leader opened a room: the others follow it in with an ordinary join.
  socket.on("party-room", (_data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const me = account()!,
      party = parties.of(me.id);
    if (!party || party.leader !== me.id)
      return fail(cb, "Only the party leader starts the game.");
    const seat = getSession(socket.id),
      arena = seat && rooms.get(seat.code);
    if (!arena || arena.phase !== "lobby" || arena.practice || arena.bots.size)
      return fail(cb, "Open a room first.");
    for (const member of party.members)
      if (member.id !== me.id)
        for (const s of accountSockets(member.id))
          s.emit("party-room", { code: arena.code, mode: arena.mode });
    if (parties.setRoom(me.id, { code: arena.code, mode: arena.mode }))
      emitParty(party);
    reply(cb, { ok: true });
  });
}
