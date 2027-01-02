import { randomInt } from "node:crypto";
import type { RaidLoadout } from "../../../packages/shared/src/raid.js";
import type { ChampionLook } from "../../../packages/shared/src/shop.js";
import type { DenId } from "../../../packages/shared/src/lobby-dens.js";
import type { PetSpecies } from "../../../packages/shared/src/pets.js";
import {
  PARTY_PLANS,
  partyPlanSeats,
  type PartyPlan,
} from "../../../packages/shared/src/accounts.js";

/**
 * Parties before a room (hub redesign phase 2b). Friends gather on the Lobby
 * stage, then the leader's PLAY opens a room and the others follow it in.
 * Kept in memory like rooms: a server restart ends every party.
 */
export const PARTY_SIZE = 4;
export const PARTY_INVITE_MS = 90_000;
export const PARTY_INVITE_COOLDOWN_MS = 30_000;
/**
 * A member whose connection dropped keeps their place this long (a phone
 * locked, an app switch, a network change) before the party lets them go,
 * like the room's own reconnect grace.
 */
export const PARTY_AWAY_MS = 60_000;
export interface PartyMember {
  id: string;
  name: string;
  character: string;
}
/**
 * A member's saved, public appearance: the Shop skin worn on each champion
 * and the equipped raid look (colours, aura, entrance, frame, victory).
 * Read from the member's own account, never taken from the client.
 */
export interface PartyAppearance {
  looks: Partial<Record<string, ChampionLook>>;
  look: RaidLoadout;
  /** Their avatar (avatars.ts); null: the default. */
  avatar?: string | null;
  /** The den they stand in (lobby-dens.ts): guests see the leader's. */
  den?: DenId;
  /** The pet they take along (arena_my_pet): its look only; null: none. */
  pet?: { species: PetSpecies; skin: string } | null;
  /** Their PvP rank ("Flare III"); unset while they are placing. */
  rank?: string;
  /** The title they wear, and its color; null: none. */
  title: string | null;
  titleColor: string | null;
}
export interface Party {
  /** Six characters, so an invitation looks like a room invitation. */
  code: string;
  leader: string;
  members: PartyMember[];
  /**
   * The private room the leader has open, which the party plays in: members
   * on the Lobby follow it, and one who stepped out can rejoin it.
   */
  room?: { code: string; mode: PartyRoomMode };
  /**
   * Who can join (the leader sets it, as Fortnite's party privacy):
   * "open", friends join at once; "ask" (the default), friends ask and a
   * member answers; "closed", invitations only.
   */
  privacy?: PartyPrivacy;
  /** A ready check the leader started (League of Legends, Valorant). */
  check?: ReadyCheck;
  /**
   * Open to everyone (owner, 6 Dec 2026): listed in Rooms with what the
   * leader plans to play, so anyone may join. A party of one lives on while
   * it is listed. `removed`: players the leader removed, who can't come back.
   */
  listing?: { plan: PartyPlan; removed: Set<string> };
}
export type PartyRoomMode = "duel" | "teams" | "ffa" | "raid";
export type PartyPrivacy = "open" | "ask" | "closed";
export const PARTY_PRIVACY: readonly PartyPrivacy[] = ["open", "ask", "closed"];
export interface ReadyCheck {
  /** Tells one check from the next (timers compare it). */
  id: number;
  /** Until when members can answer. */
  until: number;
  /** Each member's answer so far (the leader is ready). */
  answers: Record<string, boolean>;
  /** Everyone answered, or time ran out (no answer: not ready). */
  done?: boolean;
}
/** How long members have to answer a ready check. */
export const READY_CHECK_MS = 20_000;
/** How long a finished check's ticks stay on the stage. */
export const READY_CHECK_SHOWN_MS = 6_000;
interface Invite {
  code: string;
  fromId: string;
  toId: string;
  expiresAt: number;
}
/** A friend asked to join a party (most team games: "Ask to join"). */
interface JoinRequest {
  from: PartyMember;
  toId: string;
  expiresAt: number;
}
/** An invitation taken back before its friend answered it. */
export interface Withdrawn {
  code: string;
  fromId: string;
  toId: string;
}
type Result<T> = { ok: true } & T;
type Failure = { ok: false; error: string };
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class Parties {
  private parties = new Map<string, Party>();
  private byAccount = new Map<string, string>();
  private invites = new Map<string, Invite>();
  private cooldowns = new Map<string, number>();
  private appearances = new Map<string, PartyAppearance>();
  /** Members whose connection dropped, and when their place lapses. */
  private away = new Map<string, number>();
  /** "friend:asker" → an open request to join that friend's party. */
  private requests = new Map<string, JoinRequest>();
  /**
   * Invitations that can no longer be accepted (the party filled up or
   * ended) since the last `takeWithdrawn()`: their friends are told, so
   * their notice goes away instead of failing on Join.
   */
  private withdrawn: Withdrawn[] = [];

  of(accountId: string) {
    const code = this.byAccount.get(accountId);
    return code ? this.parties.get(code) : undefined;
  }
  size() {
    return this.parties.size;
  }
  private newCode() {
    for (;;) {
      let code = "";
      for (let i = 0; i < 6; i++)
        code += CODE_CHARS[randomInt(CODE_CHARS.length)];
      if (!this.parties.has(code)) return code;
    }
  }
  private prune(now: number) {
    for (const [key, invite] of this.invites)
      if (invite.expiresAt <= now || !this.parties.has(invite.code))
        this.invites.delete(key);
    for (const [key, until] of this.cooldowns)
      if (until <= now) this.cooldowns.delete(key);
    for (const [key, ask] of this.requests)
      if (ask.expiresAt <= now) this.requests.delete(key);
  }
  /** Drop a party's open invitations, noting them as withdrawn. */
  private withdraw(code: string) {
    for (const [key, invite] of this.invites)
      if (invite.code === code) {
        this.invites.delete(key);
        this.withdrawn.push({
          code,
          fromId: invite.fromId,
          toId: invite.toId,
        });
      }
  }
  /** Invitations withdrawn since the last call (each told once). */
  takeWithdrawn() {
    return this.withdrawn.splice(0);
  }
  /** Invitations this party has out (who, and until when). */
  pending(code: string, now: number) {
    const out: { id: string; expiresAt: number }[] = [];
    for (const invite of this.invites.values())
      if (invite.code === code && invite.expiresAt > now)
        out.push({ id: invite.toId, expiresAt: invite.expiresAt });
    return out;
  }
  /** Whether this member's connection dropped (their place is kept). */
  isAway(accountId: string) {
    return this.away.has(accountId);
  }
  /** A member went offline: keep their place until `until`. */
  setAway(accountId: string, until: number) {
    const party = this.of(accountId);
    if (!party) return undefined;
    this.away.set(accountId, until);
    return party;
  }
  /** A member is back online: returns their party when it had them away. */
  back(accountId: string) {
    const party = this.of(accountId);
    if (!party) return undefined;
    const was = this.away.delete(accountId);
    return { party, was };
  }
  /** Members whose kept place has lapsed (still away at `now`). */
  lapsed(now: number) {
    return [...this.away].filter(([, until]) => until <= now).map(([id]) => id);
  }
  /**
   * Put `member` in the party `host` is in (or one `host` leads, created
   * now): the friend who accepted a room invitation plays on with whoever
   * invited them, so going back to the Lobby keeps the team together.
   */
  link(
    host: PartyMember,
    member: PartyMember,
  ): Result<{ party: Party; left?: Party; disbanded?: Party }> | Failure {
    if (host.id === member.id) return { ok: false, error: "Invite a friend." };
    let party = this.of(host.id);
    if (party?.members.some((m) => m.id === member.id))
      return { ok: true, party };
    if (party && party.members.length >= PARTY_SIZE)
      return { ok: false, error: "That party is full." };
    const previous = this.leave(member.id);
    party = this.of(host.id);
    if (!party) {
      party = { code: this.newCode(), leader: host.id, members: [{ ...host }] };
      this.parties.set(party.code, party);
      this.byAccount.set(host.id, party.code);
    }
    party.members.push({ ...member });
    this.byAccount.set(member.id, party.code);
    this.invites.delete(`${party.code}:${member.id}`);
    if (party.members.length >= PARTY_SIZE) this.withdraw(party.code);
    return {
      ok: true,
      party,
      left: previous?.party,
      disbanded: previous?.disbanded,
    };
  }
  /**
   * The leader hands the lead to another member (most team games:
   * "Promote"). The party's room stays the party's only when the new
   * leader sits in it (`seatedIn`).
   */
  promote(
    leaderId: string,
    memberId: string,
    seatedIn: (accountId: string, code: string) => boolean,
  ): Result<{ party: Party }> | Failure {
    const party = this.of(leaderId);
    if (!party || party.leader !== leaderId)
      return { ok: false, error: "Only the party leader can do that." };
    if (memberId === leaderId || !party.members.some((m) => m.id === memberId))
      return { ok: false, error: "That player isn't in your party." };
    if (this.away.has(memberId))
      return { ok: false, error: "They're reconnecting. Try again soon." };
    party.leader = memberId;
    if (party.room && !seatedIn(memberId, party.room.code)) delete party.room;
    return { ok: true, party };
  }
  /**
   * Ask to join a friend's party (or to start one with them). Callers
   * check friendship, rooms and blocks first.
   */
  ask(
    from: PartyMember,
    toId: string,
    now: number,
  ): Result<{ expiresAt: number }> | Failure {
    this.prune(now);
    if (toId === from.id) return { ok: false, error: "Ask a friend." };
    const theirs = this.of(toId);
    if (theirs?.members.some((m) => m.id === from.id))
      return { ok: false, error: "You're already in that party." };
    if (theirs && theirs.members.length >= PARTY_SIZE)
      return { ok: false, error: "That party is full." };
    const key = `ask:${from.id}:${toId}`;
    if (this.cooldowns.has(key))
      return { ok: false, error: "Already asked. Give your friend a moment." };
    if (this.cooldowns.size >= 2000)
      return { ok: false, error: "Try again in a moment." };
    const expiresAt = now + PARTY_INVITE_MS;
    this.requests.set(`${toId}:${from.id}`, {
      from: { ...from },
      toId,
      expiresAt,
    });
    this.cooldowns.set(key, now + PARTY_INVITE_COOLDOWN_MS);
    return { ok: true, expiresAt };
  }
  /**
   * Answer a request to join: returns it (and forgets it) while it is
   * open. A Decline lets the asker ask again at once.
   */
  answer(toId: string, fromId: string, now: number, accept: boolean) {
    this.prune(now);
    const ask = this.requests.get(`${toId}:${fromId}`);
    this.requests.delete(`${toId}:${fromId}`);
    if (ask && !accept) this.cooldowns.delete(`ask:${fromId}:${toId}`);
    return ask;
  }
  /**
   * The leader removes a member. Returns the party left (or ended, when
   * only the leader remains) for broadcasting.
   */
  kick(
    leaderId: string,
    memberId: string,
  ): Result<{ party: Party; disbanded?: Party }> | Failure {
    const party = this.of(leaderId);
    if (!party || party.leader !== leaderId)
      return { ok: false, error: "Only the party leader can remove players." };
    if (memberId === leaderId || !party.members.some((m) => m.id === memberId))
      return { ok: false, error: "That player isn't in your party." };
    // A listed party: whoever the leader removed can't join it again.
    party.listing?.removed.add(memberId);
    const result = this.leave(memberId)!;
    return { ok: true, ...result };
  }
  /**
   * Open your party to everyone with a plan (Rooms lists it), creating a
   * party of one if you have none. Only its leader may. Anyone who joins
   * joins at once (privacy "open").
   */
  list(
    leader: PartyMember,
    plan: PartyPlan,
  ): Result<{ party: Party; created: boolean }> | Failure {
    if (!PARTY_PLANS.includes(plan))
      return { ok: false, error: "Choose what you'll play." };
    let party = this.of(leader.id),
      created = false;
    if (party && party.leader !== leader.id)
      return { ok: false, error: "Only the party leader can do that." };
    if (!party) {
      party = {
        code: this.newCode(),
        leader: leader.id,
        members: [{ ...leader }],
      };
      this.parties.set(party.code, party);
      this.byAccount.set(leader.id, party.code);
      created = true;
    }
    if (party.members.length > partyPlanSeats(plan))
      return { ok: false, error: "Your party is too big for that." };
    party.listing = { plan, removed: party.listing?.removed ?? new Set() };
    party.privacy = "open";
    return { ok: true, party, created };
  }
  /** Take your party out of Rooms. A party of one then ends. */
  unlist(
    leaderId: string,
  ): Result<{ party: Party; disbanded?: Party }> | Failure {
    const party = this.of(leaderId);
    if (!party || party.leader !== leaderId)
      return { ok: false, error: "Only the party leader can do that." };
    delete party.listing;
    if (party.members.length <= 1) {
      this.end(party);
      return { ok: true, party, disbanded: party };
    }
    return { ok: true, party };
  }
  /** Every party open to everyone (Rooms). */
  listed() {
    return [...this.parties.values()].filter((p) => !!p.listing);
  }
  /**
   * Join a party its leader opened to everyone. Callers check blocks and
   * rooms first; here: still listed, a seat free, not removed by its
   * leader. Leaves any party you were in.
   */
  joinListed(
    member: PartyMember,
    code: string,
  ): Result<{ party: Party; left?: Party; disbanded?: Party }> | Failure {
    const party = this.parties.get(code);
    if (!party?.listing)
      return { ok: false, error: "This party isn't open any more." };
    if (party.members.some((m) => m.id === member.id))
      return { ok: true, party };
    if (party.listing.removed.has(member.id))
      return { ok: false, error: "The leader removed you from this party." };
    if (party.members.length >= partyPlanSeats(party.listing.plan))
      return { ok: false, error: "That party is full." };
    const previous = this.leave(member.id);
    party.members.push({ ...member });
    this.byAccount.set(member.id, code);
    this.invites.delete(`${code}:${member.id}`);
    if (party.members.length >= PARTY_SIZE) this.withdraw(code);
    return {
      ok: true,
      party,
      left: previous?.party,
      disbanded: previous?.disbanded,
    };
  }
  /** A party ends: its members are in none, its invitations withdrawn. */
  private end(party: Party) {
    for (const m of party.members) {
      this.byAccount.delete(m.id);
      this.appearances.delete(m.id);
      this.away.delete(m.id);
    }
    this.parties.delete(party.code);
    this.withdraw(party.code);
  }
  /** The leader opened a room (or closed it: `undefined`). */
  setRoom(accountId: string, room: Party["room"]) {
    const party = this.of(accountId);
    if (!party || party.leader !== accountId) return undefined;
    if (party.room?.code === room?.code && party.room?.mode === room?.mode)
      return undefined;
    if (room) party.room = room;
    else delete party.room;
    return party;
  }
  /**
   * Invite `toId` to the sender's party (any member may: most team games
   * let them), creating it with the sender as leader. Callers check friendship, presence and rooms first.
   */
  invite(
    from: PartyMember,
    toId: string,
    now: number,
  ): Result<{ party: Party; created: boolean; expiresAt: number }> | Failure {
    this.prune(now);
    if (toId === from.id) return { ok: false, error: "Invite a friend." };
    const key = `${from.id}:${toId}`;
    if (this.cooldowns.has(key))
      return {
        ok: false,
        error: "Invite already sent. Give your friend a moment.",
      };
    let party = this.of(from.id),
      created = false;
    if (party?.members.some((m) => m.id === toId))
      return { ok: false, error: "Your friend is already in your party." };
    if (party && party.members.length >= PARTY_SIZE)
      return { ok: false, error: `A party has at most ${PARTY_SIZE} players.` };
    if (this.cooldowns.size >= 2000)
      return { ok: false, error: "Try inviting again in a moment." };
    if (!party) {
      party = { code: this.newCode(), leader: from.id, members: [{ ...from }] };
      this.parties.set(party.code, party);
      this.byAccount.set(from.id, party.code);
      created = true;
    }
    const expiresAt = now + PARTY_INVITE_MS;
    this.invites.set(`${party.code}:${toId}`, {
      code: party.code,
      fromId: from.id,
      toId,
      expiresAt,
    });
    this.cooldowns.set(key, now + PARTY_INVITE_COOLDOWN_MS);
    return { ok: true, party, created, expiresAt };
  }
  /** Join a party you were invited to; leaves any party you were in. */
  accept(
    member: PartyMember,
    code: string,
    now: number,
  ): Result<{ party: Party; left?: Party; disbanded?: Party }> | Failure {
    this.prune(now);
    const invite = this.invites.get(`${code}:${member.id}`),
      party = this.parties.get(code);
    if (!invite || !party)
      return { ok: false, error: "This invitation has expired." };
    if (party.members.some((m) => m.id === member.id)) {
      this.invites.delete(`${code}:${member.id}`);
      return { ok: true, party };
    }
    if (party.members.length >= PARTY_SIZE)
      return { ok: false, error: "That party is full." };
    const previous = this.leave(member.id);
    party.members.push({ ...member });
    this.byAccount.set(member.id, code);
    this.invites.delete(`${code}:${member.id}`);
    if (party.members.length >= PARTY_SIZE) this.withdraw(code);
    return {
      ok: true,
      party,
      left: previous?.party,
      disbanded: previous?.disbanded,
    };
  }
  /** Turn an invitation down: the sender may invite again at once. */
  decline(accountId: string, code: string) {
    const invite = this.invites.get(`${code}:${accountId}`);
    this.invites.delete(`${code}:${accountId}`);
    if (invite) this.cooldowns.delete(`${invite.fromId}:${accountId}`);
    return invite;
  }
  /**
   * Leave your party. The next member leads if the leader leaves; a party of
   * one ends. Returns the party that remains (or ended) for broadcasting.
   */
  leave(accountId: string): { party: Party; disbanded?: Party } | undefined {
    const party = this.of(accountId);
    if (!party) return undefined;
    party.members = party.members.filter((m) => m.id !== accountId);
    this.byAccount.delete(accountId);
    this.appearances.delete(accountId);
    this.away.delete(accountId);
    if (party.leader === accountId && party.members[0]) {
      // The next member online leads; the old leader's room is not theirs.
      party.leader = (
        party.members.find((m) => !this.away.has(m.id)) ?? party.members[0]
      ).id;
      delete party.room;
    }
    this.settleCheck(party);
    // A listed party keeps its last member (its leader now): it stays open
    // for others to join until they take it out of Rooms.
    if (
      party.members.length === 0 ||
      (party.members.length === 1 && !party.listing)
    ) {
      this.end(party);
      return { party, disbanded: party };
    }
    return { party };
  }
  /** The leader sets who can join. */
  setPrivacy(
    leaderId: string,
    privacy: PartyPrivacy,
  ): Result<{ party: Party }> | Failure {
    const party = this.of(leaderId);
    if (!party || party.leader !== leaderId)
      return { ok: false, error: "Only the party leader can do that." };
    if (!PARTY_PRIVACY.includes(privacy))
      return { ok: false, error: "Choose who can join." };
    party.privacy = privacy;
    // Open to everyone means open: asking first or invite only takes the
    // party out of Rooms.
    if (privacy !== "open") delete party.listing;
    return { ok: true, party };
  }
  /** Who can join this player's party (none: not in a party). */
  privacyOf(accountId: string): PartyPrivacy | undefined {
    const party = this.of(accountId);
    return party ? (party.privacy ?? "ask") : undefined;
  }
  private checks = 0;
  /**
   * The leader asks the party if everyone is ready. Members reconnecting
   * count as not ready straight away.
   */
  startCheck(
    leaderId: string,
    now: number,
    ms = READY_CHECK_MS,
  ): Result<{ party: Party }> | Failure {
    const party = this.of(leaderId);
    if (!party || party.leader !== leaderId)
      return { ok: false, error: "Only the party leader can do that." };
    if (party.members.length < 2)
      return { ok: false, error: "Invite a friend first." };
    if (party.check && !party.check.done && party.check.until > now)
      return { ok: false, error: "A ready check is already on." };
    const answers: Record<string, boolean> = { [leaderId]: true };
    for (const m of party.members)
      if (this.away.has(m.id)) answers[m.id] = false;
    party.check = { id: ++this.checks, until: now + ms, answers };
    this.settleCheck(party);
    return { ok: true, party };
  }
  /** A member answers the ready check. */
  answerCheck(
    accountId: string,
    ready: boolean,
    now: number,
  ): Result<{ party: Party }> | Failure {
    const party = this.of(accountId);
    const check = party?.check;
    if (!party || !check || check.done || check.until <= now)
      return { ok: false, error: "The ready check is over." };
    check.answers[accountId] = ready;
    this.settleCheck(party);
    return { ok: true, party };
  }
  /** Time is up: whoever didn't answer is not ready. */
  finishCheck(code: string, id: number) {
    const party = this.parties.get(code);
    const check = party?.check;
    if (!party || !check || check.id !== id || check.done) return undefined;
    for (const m of party.members)
      if (!(m.id in check.answers)) check.answers[m.id] = false;
    check.done = true;
    return party;
  }
  /** Take a finished check off the stage. */
  clearCheck(code: string, id: number) {
    const party = this.parties.get(code);
    if (!party?.check || party.check.id !== id) return undefined;
    delete party.check;
    return party;
  }
  /** Everyone in the party answered: the check is done. */
  private settleCheck(party: Party) {
    const check = party.check;
    if (!check || check.done) return;
    for (const id of Object.keys(check.answers))
      if (!party.members.some((m) => m.id === id)) delete check.answers[id];
    if (party.members.every((m) => m.id in check.answers)) check.done = true;
  }
  /** A member's saved appearance, as loaded from their account. */
  appearanceOf(accountId: string) {
    return this.appearances.get(accountId);
  }
  /**
   * Keep a member's saved appearance while they are in a party. Returns the
   * party to broadcast when it changed what the others see.
   */
  setAppearance(accountId: string, appearance: PartyAppearance) {
    const party = this.of(accountId);
    if (!party) return undefined;
    const before = this.appearances.get(accountId);
    this.appearances.set(accountId, appearance);
    return JSON.stringify(before) === JSON.stringify(appearance)
      ? undefined
      : party;
  }
  /** The fighter a member stands as on the others' Lobby stage. */
  setCharacter(accountId: string, character: string) {
    const party = this.of(accountId),
      member = party?.members.find((m) => m.id === accountId);
    if (!member || member.character === character) return undefined;
    member.character = character;
    return party;
  }
}
