import { randomInt } from "node:crypto";
import type { Socket } from "socket.io";
import { z } from "zod";
import {
  characterSchema,
  MODE_SIZE,
  picksHidden,
  type Fighter,
  type Reply,
} from "../../../../packages/shared/src/index.js";
import {
  MASTERY_TIERS,
  progressSchema,
  type Account,
} from "../../../../packages/shared/src/accounts.js";
import type { AccountProvider } from "../accounts.js";
import { ArcadeArena } from "../arcade.js";
import { storyRunOf } from "../story/story-arena.js";
import { FILL_BOT_LEVEL, retireRookies, type BotDifficulty } from "../bot.js";
import type { PortraitChoice } from "../fighter-appearance.js";
import { weekOver } from "../spire-weekly.js";
import { RaidArena } from "../raid.js";
import {
  enterLobby,
  lockPick,
  startMatch,
  unlockClashes,
  type RoomEvent,
} from "../room-phases.js";
import type { Session } from "../server.js";
import type { Arena } from "../simulation.js";

/*
 * The pick room: choosing and looking at fighters, Ready, 2v2 teams and
 * shuffling, your win streak's flame and mastery ring, a rematch, and the
 * way back to the pick. The connection's handlers, moved out of server.ts
 * as they were (docs/code-health-plan.md, step S7d). (The server's pick
 * room, not the client's Lobby screen.)
 */
const rematchSchema = z
  .object({ character: characterSchema.optional() })
  .strict();
const teamSchema = z
  .object({ team: z.union([z.literal(0), z.literal(1)]) })
  .strict();

type RoomAction = (arena: Arena, id: string) => void;
export interface PickRoomContext {
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  updating: (cb: unknown) => boolean;
  withRoom: (cb: unknown, action: RoomAction, rateLimited?: boolean) => void;
  withRoomIn: (
    event: RoomEvent,
    cb: unknown,
    action: RoomAction,
    rateLimited?: boolean,
  ) => void;
  broadcast: (arena: Arena) => void;
  canStart: (arena: Arena) => boolean;
  startArena: (arena: Arena) => void;
  seatBots: (arena: Arena) => void;
  settleBots: (arena: Arena) => void;
  rouletteFills: (arena: Arena) => boolean;
  dropTeamChat: (code: string) => void;
  readStreak: (socket: Socket) => Promise<void>;
  takenBy: (
    arena: Arena,
    p: Fighter,
    character: Fighter["character"],
  ) => Fighter | undefined;
  takenMessage: (by: Fighter, character: Fighter["character"]) => string;
  accounts: AccountProvider;
  portraitChoice: PortraitChoice;
  rooms: Map<string, Arena>;
  sessions: Map<string, Session>;
  fillLevels: WeakMap<Arena, BotDifficulty>;
  quickRooms: WeakMap<Arena, "human" | "bot">;
  partyFills: WeakSet<Arena>;
}

export function registerPickRoomHandlers(
  socket: Socket,
  {
    requirePlayer,
    allowed,
    account,
    reply,
    fail,
    getSession,
    updating,
    withRoom,
    withRoomIn,
    broadcast,
    canStart,
    startArena,
    seatBots,
    settleBots,
    rouletteFills,
    dropTeamChat,
    readStreak,
    takenBy,
    takenMessage,
    accounts,
    portraitChoice,
    rooms,
    sessions,
    fillLevels,
    quickRooms,
    partyFills,
  }: PickRoomContext,
) {
  socket.on("select", (data: unknown, cb: unknown) =>
    withRoomIn("select", cb, (a, id) => {
      const result = characterSchema.safeParse(data);
      if (!result.success)
        return fail(cb, "Character selection is unavailable.");
      const p = a.players.find((p) => p.id === id)!;
      const taken = takenBy(a, p, result.data);
      if (taken) return fail(cb, takenMessage(taken, result.data));
      if (p.character !== result.data) a.wear(p, result.data);
      lockPick(a, p);
      // A PvP pick is secret until the match starts: the friends' portrait
      // is saved then (savePicks), so a friend can't read it here.
      const owner = account();
      if (owner && !owner.guest && !picksHidden(a))
        void portraitChoice.save(
          owner.id,
          socket.data.accessToken,
          result.data,
        );
      p.ready = false;
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
  // PvP lobby: the fighter you're looking at, for your teammate (enemies
  // never get it). Elsewhere (a raid room) it is the pick itself.
  socket.on("browse", (data: unknown, cb: unknown) =>
    withRoomIn("browse", cb, (a, id) => {
      const result = characterSchema.safeParse(data);
      if (!result.success)
        return fail(cb, "Character selection is unavailable.");
      const p = a.players.find((p) => p.id === id)!;
      if (!picksHidden(a)) {
        if (p.character !== result.data) {
          a.wear(p, result.data);
          p.ready = false;
        }
      } else if (p.browse === result.data) return reply(cb, { ok: true });
      else p.browse = result.data;
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
  socket.on("ready", (_data: unknown, cb: unknown) =>
    withRoomIn("ready", cb, (a, id) => {
      const p = a.players.find((p) => p.id === id)!;
      if (!p.ready && updating(cb)) return;
      // Ready locks in the fighter on show (a pick that was never locked).
      if (!p.ready && picksHidden(a) && !p.locked) {
        const pick = p.browse ?? p.character;
        const taken = takenBy(a, p, pick);
        if (taken) return fail(cb, takenMessage(taken, pick));
        if (p.character !== pick) a.wear(p, pick);
        lockPick(a, p);
      }
      p.ready = !p.ready;
      // Cancelling Ready unlocks the pick too (the seat reads Choosing
      // again; in 2v2 the fighter is free for your teammate). Owner,
      // 19 Nov 2026: a cancelled Ready that stayed Locked read as stuck.
      if (!p.ready && picksHidden(a) && p.locked) {
        p.locked = false;
        a.lockOrder.delete(p.id);
      }
      // A searched room a player left: bots take the empty seats, and
      // it is a bot match from then on.
      if (p.ready && fillLevels.has(a)) {
        seatBots(a);
        if (a.bots.size) quickRooms.set(a, "bot");
      }
      // A Roulette room with friends (unless "Just us"), or a party's own
      // 2v2 with fewer than four ("fill"): once everyone in it is ready,
      // bots take the empty seats (Hard), and it is a bot match from then on.
      if (
        (rouletteFills(a) || partyFills.has(a)) &&
        !fillLevels.has(a) &&
        a.players.length < MODE_SIZE[a.mode] &&
        a.players.every((o) => o.ready && o.connected)
      ) {
        fillLevels.set(a, FILL_BOT_LEVEL);
        seatBots(a);
        if (a.bots.size) quickRooms.set(a, "bot");
      }
      if (canStart(a)) startArena(a);
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
  // 2v2 lobby: move to the other team when it has a free slot.
  socket.on("team", (data: unknown, cb: unknown) =>
    withRoomIn("team", cb, (a, id) => {
      const result = teamSchema.safeParse(data);
      if (a.mode !== "teams" || !result.success)
        return fail(cb, "Teams can only be changed in a 2v2 lobby.");
      const team = result.data.team;
      const p = a.players.find((p) => p.id === id)!;
      if (a.teamOf(p) === team) return reply(cb, { ok: true });
      if (a.players.filter((o) => a.teamOf(o) === team).length >= a.size / 2)
        return fail(cb, "That team is full.");
      p.team = team;
      for (const o of a.players) o.ready = false;
      unlockClashes(a);
      settleBots(a);
      // A new side must not read the old one's plans.
      dropTeamChat(a.code);
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
  // The host (first player in the room) can deal random, even teams.
  socket.on("shuffle", (_data: unknown, cb: unknown) =>
    withRoomIn("shuffle", cb, (a, id) => {
      if (a.mode !== "teams")
        return fail(cb, "Teams can only be shuffled in a 2v2 lobby.");
      if (a.players[0]?.id !== id)
        return fail(cb, "Only the room host can shuffle teams.");
      const order = a.players.map((p) => ({ p, k: randomInt(1 << 30) }));
      order.sort((x, y) => x.k - y.k);
      order.forEach(({ p }, i) => (p.team = i % 2 === 0 ? 0 : 1));
      for (const o of a.players) o.ready = false;
      unlockClashes(a);
      settleBots(a);
      dropTeamChat(a.code);
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
  // Your win streak's flame (BOUNTY): from the database, never the client's
  // word, and only from 3 wins in a row, when there's a bounty on you.
  socket.on("streak", async (_data: unknown, cb: unknown) => {
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const s = getSession(socket.id);
    const arena = s && rooms.get(s.code);
    const p = arena?.players.find((q) => q.id === s!.id);
    if (!arena || !p) return fail(cb, "Join a room first.");
    try {
      await readStreak(socket);
      reply(cb, { ok: true });
    } catch {
      fail(cb, "Your streak couldn't be checked right now.");
    }
  });
  // Mastery flair: a ring in your tier's colour, checked against your records.
  socket.on("flair", async (data: unknown, cb: unknown) => {
    if (!allowed(10)) return fail(cb, "Too many requests.");
    const tier =
      data && typeof data === "object"
        ? (data as { tier?: unknown }).tier
        : undefined;
    const wanted = MASTERY_TIERS.find((t) => t.name === tier);
    if (tier !== null && !wanted) return fail(cb, "Unknown mastery tier.");
    const s = getSession(socket.id);
    const arena = s && rooms.get(s.code);
    const p = arena?.players.find((q) => q.id === s!.id);
    if (!arena || !p) return fail(cb, "Join a room first.");
    if (!wanted) {
      p.flair = undefined;
      arena.flairs.get(p.id)?.delete(p.character);
      reply(cb, { ok: true });
      return broadcast(arena);
    }
    try {
      const progress = progressSchema.parse(
        await accounts.rpc(socket.data.accessToken, "arena_my_progress", {}),
      );
      if (!requirePlayer(cb) || getSession(socket.id) !== s) return;
      const f = progress.fighters[p.character];
      const played = f?.mastery ?? f?.matches ?? 0;
      if (played < wanted.matches)
        return fail(cb, "That mastery tier isn't unlocked for this fighter.");
      p.flair = wanted.name;
      let rings = arena.flairs.get(p.id);
      if (!rings) arena.flairs.set(p.id, (rings = new Map()));
      rings.set(p.character, wanted.name);
      reply(cb, { ok: true });
      broadcast(arena);
    } catch {
      fail(cb, "Mastery couldn't be checked right now.");
    }
  });
  socket.on("rematch", (data: unknown, cb: unknown) =>
    withRoom(cb, (a, id) => {
      if (updating(cb)) return;
      // A story stage starts again from the story, which checks it is open.
      if (storyRunOf(a))
        return fail(cb, "Play the stage again from the story.");
      // A rematch against a bot may bring another fighter (the result
      // screen's Change fighter). Only there: in PvP a pick is secret
      // until the match starts (docs/hidden-picks.md), and the weekly
      // arcade sets its own fighters.
      const result = rematchSchema.safeParse(data ?? {});
      if (!result.success) return fail(cb, "Choose a valid fighter.");
      const fighter = result.data.character;
      if (fighter) {
        if (
          a instanceof RaidArena ||
          a instanceof ArcadeArena ||
          !a.bots.size ||
          a.players.length - a.bots.size !== 1
        )
          return fail(cb, "Change fighters in the lobby.");
      }
      if (a instanceof RaidArena) {
        if (
          a.phase !== "finished" ||
          !a.heroes().length ||
          !a.heroes().every((p) => p.connected)
        )
          return fail(cb, "Return to the lobby to refill the team.");
        const over = weekOver(a);
        if (over) return fail(cb, over);
        a.players.find((p) => p.id === id)!.ready = true;
        if (a.heroes().every((p) => p.ready)) a.retry();
        reply(cb, { ok: true });
        broadcast(a);
        return;
      }
      if (
        a.phase !== "finished" ||
        a.players.length < a.minPlayers ||
        (a.mode !== "ffa" && a.players.length !== a.size) ||
        !a.players.every((p) => p.connected && !p.out)
      )
        return fail(
          cb,
          a.size > 2
            ? "Everyone must still be here for a rematch. Return to the lobby to refill the room."
            : "Both players must be connected for a rematch.",
        );
      const p = a.players.find((p) => p.id === id)!;
      if (fighter && fighter !== p.character) a.wear(p, fighter);
      p.ready = true;
      if (a.players.every((p) => p.ready)) {
        // A new player's rematch is their next match: longer once they won,
        // and against the real Easy bot from then on.
        a.nextIntro();
        if (a.introWins !== 0) retireRookies(a.bots, randomInt(1, 2 ** 31));
        startMatch(a);
      }
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
  socket.on("lobby", (_data: unknown, cb: unknown) =>
    withRoomIn("lobby", cb, (a) => {
      // Raid stand-ins hand back their seats in the lobby.
      if (a instanceof RaidArena)
        for (const id of [...(a.raid.standIns ?? [])]) a.release(id);
      if (a.bots.size) return fail(cb, "Leave to return to the menu.");
      enterLobby(a, (p) =>
        [...sessions.values()].some((s) => s.code === a.code && s.id === p.id),
      );
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
}
