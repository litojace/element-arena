import { randomBytes, randomInt } from "node:crypto";
import type { Socket } from "socket.io";
import { z } from "zod";
import {
  characterSchema,
  identitySchema,
  roomPasswordSchema,
  FIGHTER_IDS,
  type Reply,
  picksHidden,
  introWins,
  FILL_MODES,
  type CharacterId,
  type FillMode,
} from "../../../../packages/shared/src/index.js";
import {
  arcadeWeek,
  ARCADE_IDS,
  type ArcadeId,
} from "../../../../packages/shared/src/arcade.js";
import {
  progressSchema,
  type Account,
} from "../../../../packages/shared/src/accounts.js";
import {
  pacificDate,
  RAID_BOSSES,
  RAID_BOSS_ORDER,
  type RaidBossId,
} from "../../../../packages/shared/src/raid.js";
import {
  SPIRE_BUILT_ZONES,
  spireZoneOf,
  spireZoneStart,
} from "../../../../packages/shared/src/spire.js";
import type { AccountProvider } from "../accounts.js";
import { ArcadeArena } from "../arcade.js";
import {
  BotBrain,
  levelFor,
  BOT_DIFFICULTIES,
  botTitle,
  FILL_BOT_LEVEL,
  type BotDifficulty,
} from "../bot.js";
import type {
  GroupQueue,
  QuickQueue,
  QueueEntry,
  QueueLeave,
} from "../matchmaking.js";
import type { Parties } from "../party.js";
import { createRaidArena } from "../raid-bosses.js";
import { mayStartRaid } from "../raid-doors.js";
import { startMatch } from "../room-phases.js";
import { lockWith, type RoomListingState } from "../room-lock.js";
import type { Session } from "../server.js";
import { Arena } from "../simulation.js";
import { createSpireArena, isSpireArena } from "../spire.js";
import { SPIRE_RARES_VERSION } from "../../../../packages/shared/src/spire-rares.js";
import type { SeatReads } from "../client-reads.js";
import { createWeeklyRoom } from "../spire-weekly.js";

/*
 * Starting a room: a room of your own ("create"), a match against a bot
 * ("bot-match"), and Quick Match's searches ("quick-join", "quick-leave",
 * "quick-fill"). The connection's handlers, moved out of server.ts as they
 * were (docs/code-health-plan.md, step S7d).
 */
/** The result screen's Rematch, optionally with another fighter (bot matches). */
const botMatchSchema = identitySchema
  .extend({
    character: characterSchema,
    difficulty: z.enum(BOT_DIFFICULTIES),
    arcade: z.enum(ARCADE_IDS as [ArcadeId, ...ArcadeId[]]).optional(),
    /** Quick Match found nobody and the player took the sparring bot. */
    quick: z.literal(true).optional(),
  })
  .strict();
const quickSchema = identitySchema
  .extend({
    character: characterSchema,
    /** 2v2 or Free-for-all: a search bots can fill (default: the 1v1 queue). */
    mode: z.enum(FILL_MODES).optional(),
  })
  .strict();
/** "Start now": bots take the seats nobody else is searching for. */
// Older clients still send a difficulty; fill bots are FILL_BOT_LEVEL.
const quickFillSchema = z
  .object({ difficulty: z.enum(BOT_DIFFICULTIES).optional() })
  .strict();
const createSchema = identitySchema
  .extend({
    mode: z.enum(["duel", "teams", "ffa", "raid"]).optional(),
    /** In the public list (Rooms): anyone can find it and join. */
    listed: z.boolean().optional(),
    /** A listed room's password (kept only as a hash: room-lock.ts). */
    password: roomPasswordSchema.optional(),
    arcade: z.enum(ARCADE_IDS as [ArcadeId, ...ArcadeId[]]).optional(),
    // Only bosses that are built can be raided.
    boss: z
      .enum(RAID_BOSS_ORDER as [RaidBossId, ...RaidBossId[]])
      .refine((id: RaidBossId) => RAID_BOSSES[id].playable)
      .optional(),
    // The Spire (season 0): a climb in a raid room, one zone per room. The
    // first floor of a built zone (0: zone 1, as before zones). Whether the
    // party has earned it is checked against storage when the climb starts.
    spire: z
      .number()
      .int()
      .refine(
        (f) =>
          f === 0 ||
          SPIRE_BUILT_ZONES.some((zone) => spireZoneStart(zone) === f),
      )
      .optional(),
    /** The Spire's weekly challenge (spire-weekly.ts), instead of a climb. */
    weekly: z.enum(["normal", "hard"]).optional(),
    /**
     * Roulette with friends (owner, 5 Dec 2026): a private Free-for-all
     * where everyone gets a random fighter each round. Bots take the empty
     * seats once everyone in it is ready, unless `fill` is false.
     */
    random: z.literal(true).optional(),
    /**
     * true: a party's own 2v2 with fewer than four (owner, 6 Dec 2026: a
     * party of two can play 2v2): the party on one side, and once everyone
     * in it is ready, bots (Hard) take the other side's seats. A bot match
     * from then on, as a Roulette room with friends is. A party's own
     * Free-for-all too (owner, 9 Dec 2026): two friends, or three who chose
     * bots, and bots take the seats left at Ready.
     *
     * false, with `random` ("Just us", owner 9 Dec 2026): Roulette with
     * friends and no bots. Two play it as a duel, three as a Free-for-all
     * of three. Unlisted, and it never moves rank (a custom room). Left out,
     * a Roulette room fills with bots as before, so older apps keep that.
     */
    fill: z.boolean().optional(),
  })
  .strict();
/**
 * How long a bot match waits to learn whether its player is new (their
 * record, for INTRO_ROUNDS) before it starts at full length.
 */
const INTRO_CHECK_MS = 1500;
/** Six-character room codes: no 0/O or 1/I, so a code read aloud works. */
const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * 2v2 and Free-for-all searches (matchmaking.ts GroupQueue): a full group
 * plays at once; a player who won't wait longer plays with whoever is
 * searching and bots in the empty seats.
 */
export type FillEntry = QueueEntry & {
  name: string;
  character: CharacterId;
  /**
   * Seat this socket in the room and tell it ("quick-found"); `started`:
   * the match starts at once (alone with bots, or Roulette).
   */
  matched: (arena: Arena, started: boolean) => void;
};

export interface NewRoomContext {
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  updating: (cb: unknown) => boolean;
  stopWatching: () => void;
  releaseDisconnected: () => void;
  ownsConnection: (socket: Socket) => boolean;
  attach: (arena: Arena, name: string, cb: unknown, publish?: boolean) => void;
  leaveQuick: (why: QueueLeave) => boolean;
  enableCourts: (arena: Arena) => void;
  readsOf: SeatReads;
  broadcast: (arena: Arena) => void;
  startPickClock: (arena: Arena) => void;
  openFilledRoom: (
    fill: FillMode,
    group: FillEntry[],
    difficulty: BotDifficulty,
  ) => void;
  onlineCount: () => number;
  logQueue: (entry: QueueEntry, outcome: "human" | QueueLeave) => void;
  accounts: AccountProvider;
  parties: Parties;
  rooms: Map<string, Arena>;
  sessions: Map<string, Session>;
  listings: WeakMap<Arena, RoomListingState>;
  customRooms: WeakSet<Arena>;
  partyFills: WeakSet<Arena>;
  noBots: WeakSet<Arena>;
  quickRooms: WeakMap<Arena, "human" | "bot">;
  quickQueue: QuickQueue<
    QueueEntry & { name: string; matched: (arena: Arena) => void }
  >;
  fillQueues: Record<FillMode, GroupQueue<FillEntry>>;
  BOT_NAMES: string[];
  BOT_COLORS: Record<BotDifficulty, string>;
}

export function registerNewRoomHandlers(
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
    releaseDisconnected,
    ownsConnection,
    attach,
    leaveQuick,
    enableCourts,
    readsOf,
    broadcast,
    startPickClock,
    openFilledRoom,
    onlineCount,
    logQueue,
    accounts,
    parties,
    rooms,
    sessions,
    listings,
    customRooms,
    partyFills,
    noBots,
    quickRooms,
    quickQueue,
    fillQueues,
    BOT_NAMES,
    BOT_COLORS,
  }: NewRoomContext,
) {
  socket.on("create", async (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    stopWatching();
    if (!allowed(15))
      return fail(cb, "Too many requests. Try again in a moment.");
    const result = createSchema.safeParse(data);
    if (!result.success)
      return fail(
        cb,
        (data as { password?: unknown } | null)?.password !== undefined
          ? "Use a password of 4–16 characters."
          : "Use a display name of 1–20 characters.",
      );
    const listed = !!result.data.listed;
    if (listed && (result.data.mode === "raid" || result.data.arcade))
      return fail(cb, "Only 1v1, 2v2 and Free-for-all rooms can be listed.");
    if (result.data.password && !listed)
      return fail(cb, "Only listed rooms take a password.");
    // Hashed before any check of the room, so the checks below see the
    // state as it is once the hash is ready.
    const lock = result.data.password
      ? await lockWith(result.data.password)
      : undefined;
    // Read before those checks too: only a boss's own raid asks.
    const startsBoss =
      result.data.mode === "raid" &&
      result.data.spire === undefined &&
      !result.data.weekly;
    if (startsBoss) {
      const open = await mayStartRaid(
        accounts,
        socket,
        result.data.boss ?? RAID_BOSS_ORDER[0],
      );
      if (!socket.connected || !requirePlayer(cb)) return;
      if (!open) return fail(cb, "That boss isn't open for you yet.");
    }
    if (getSession(socket.id))
      return fail(cb, "Leave your current room first.");
    if (updating(cb)) return;
    releaseDisconnected();
    if ([...sessions.values()].some((s) => s.accountId === account()!.id))
      return fail(
        cb,
        "This account already has a room. Reconnect or leave that room first.",
      );
    if (rooms.size >= 500)
      return fail(cb, "The arena is busy. Please try again later.");
    let code: string;
    do {
      code = Array.from(
        { length: 6 },
        () => ROOM_CODE_CHARS[randomInt(ROOM_CODE_CHARS.length)],
      ).join("");
    } while (rooms.has(code));
    const weekly = arcadeWeek(pacificDate());
    if (
      result.data.arcade &&
      (result.data.arcade !== weekly.id ||
        !["duel", "teams"].includes(result.data.mode ?? "duel"))
    )
      return fail(cb, "Choose this week’s arcade event in 1v1 or 2v2.");
    // Roulette "Just us" (fill: false): no bots, so two friends play it
    // as a duel; with bots, or three or four, it is a Free-for-all.
    const justUs = !!result.data.random && result.data.fill === false;
    if (
      result.data.random &&
      ((result.data.mode !== "ffa" &&
        !(justUs && result.data.mode === "duel")) ||
        result.data.arcade)
    )
      return fail(cb, "Roulette rooms are Free-for-all.");
    if (result.data.fill === false && (!result.data.random || listed))
      return fail(cb, "Only a private Roulette room plays without bots.");
    // Bots complete only a party's own 2v2 or Free-for-all (a party of
    // two, or three that chose bots: owner, 9 Dec 2026): its leader's,
    // unlisted.
    const leads = parties.of(account()!.id)?.leader === account()!.id;
    if (
      result.data.fill &&
      ((result.data.mode !== "teams" && result.data.mode !== "ffa") ||
        result.data.arcade ||
        listed ||
        !leads)
    )
      return fail(cb, "Bots fill a party's own 2v2 or Free-for-all room.");
    const arena =
      result.data.mode === "raid"
        ? result.data.weekly
          ? createWeeklyRoom(code, result.data.weekly)
          : result.data.spire !== undefined
            ? createSpireArena(code, spireZoneOf(result.data.spire || 1))
            : createRaidArena(code, result.data.boss)
        : result.data.arcade
          ? new ArcadeArena(
              code,
              result.data.arcade,
              weekly.week,
              result.data.mode ?? "duel",
            )
          : new Arena(code, result.data.mode ?? "duel");
    enableCourts(arena);
    // Away right now: dealt as a build that knows them, and dealt again if
    // an old one comes back (handlers/session.ts).
    if (isSpireArena(arena))
      arena.raresKnown = (id) =>
        (readsOf(arena, id, "rares") ?? SPIRE_RARES_VERSION) >=
        SPIRE_RARES_VERSION;
    if (result.data.random) arena.mutators.add("random");
    if (result.data.fill) partyFills.add(arena);
    if (justUs) noBots.add(arena);
    if (listed) listings.set(arena, { lock, removed: new Set() });
    const party = parties.of(account()!.id);
    const partyRoom =
      !!party && party.leader === account()!.id && party.members.length >= 2;
    // Roulette with friends never moved rank (bots always filled it);
    // "Just us" keeps it that way: friends could trade wins there.
    if (arena.mode !== "raid" && (listed || !partyRoom || justUs))
      customRooms.add(arena);
    rooms.set(code, arena);
    attach(arena, result.data.name, cb);
  });
  /**
   * The matches this account has won, for a new player's short first matches
   * (INTRO_ROUNDS), or undefined: not known in time, or already past them
   * (remembered for this connection, so only a new player's bot matches ask
   * the database). Unknown always means a full match.
   */
  const winsWhileNew = async (): Promise<number | undefined> => {
    if (socket.data.introOver) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const progress = progressSchema.parse(
        await Promise.race([
          accounts.rpc(socket.data.accessToken, "arena_my_progress", {}),
          new Promise<never>((_, reject) => {
            timer = setTimeout(
              () => reject(new Error("Progress took too long")),
              INTRO_CHECK_MS,
            );
          }),
        ]),
      );
      const wins = introWins(progress);
      if (wins === undefined) socket.data.introOver = true;
      return wins;
    } catch {
      return undefined;
    } finally {
      clearTimeout(timer);
    }
  };
  // Solo vs an AI bot: a private room nobody else can join, straight to the briefing.
  socket.on("bot-match", async (data: unknown, cb: unknown) => {
    stopWatching();
    if (!requirePlayer(cb)) return;
    if (!allowed(15)) return fail(cb, "Too many requests.");
    const result = botMatchSchema.safeParse(data);
    if (!result.success)
      return fail(cb, "Choose a fighter, a display name and a difficulty.");
    if (getSession(socket.id))
      return fail(cb, "Leave your current room first.");
    if (updating(cb)) return;
    // A new player's first matches are short. The weekly arcade keeps its
    // own rules. Everything below is checked after the answer, as before.
    const wins = result.data.arcade ? undefined : await winsWhileNew();
    if (!socket.connected || !ownsConnection(socket) || !requirePlayer(cb))
      return;
    if (getSession(socket.id))
      return fail(cb, "Leave your current room first.");
    if (updating(cb)) return;
    releaseDisconnected();
    if ([...sessions.values()].some((s) => s.accountId === account()!.id))
      return fail(cb, "This account already has a room.");
    if (rooms.size >= 500)
      return fail(cb, "The arena is busy. Please try again later.");
    let code: string;
    do {
      code = randomBytes(12).toString("hex");
    } while (rooms.has(code));
    const weekly = arcadeWeek(pacificDate());
    if (result.data.arcade && result.data.arcade !== weekly.id)
      return fail(cb, "The weekly arcade event has changed. Reopen the menu.");
    const a = result.data.arcade
      ? new ArcadeArena(code, result.data.arcade, weekly.week)
      : new Arena(code);
    enableCourts(a);
    a.introWins = wins;
    rooms.set(code, a);
    if (result.data.quick) {
      leaveQuick("bot");
      quickRooms.set(a, "bot");
    }
    attach(a, result.data.name, cb, false);
    a.players[0].character = result.data.character;
    // Quick Match's stand-in is a fill bot; AI mode plays the level chosen.
    const difficulty: BotDifficulty = result.data.quick
        ? FILL_BOT_LEVEL
        : result.data.difficulty,
      botId = `bot-${code}`,
      character = FIGHTER_IDS[randomInt(FIGHTER_IDS.length)];
    const bot = a.add(
      botId,
      `${BOT_NAMES[randomInt(BOT_NAMES.length)]} (Bot)`,
      character,
    );
    Object.assign(bot, {
      title: botTitle(difficulty),
      titleColor: BOT_COLORS[difficulty],
      ready: true,
      locked: true,
    });
    a.bots.set(
      botId,
      new BotBrain(botId, levelFor(difficulty, wins), randomInt(1, 2 ** 31)),
    );
    startMatch(a);
    broadcast(a);
  });
  /**
   * Quick Match: queue for a 1v1 against whoever else is searching. The
   * reply says whether you met someone now (a room, as "create" replies)
   * or are queued; a later pairing arrives as "quick-found" with the same
   * fields. The client offers a labelled bot after QUICK_MATCH_FALLBACK_MS.
   */
  socket.on("quick-join", (data: unknown, cb: unknown) => {
    stopWatching();
    if (!requirePlayer(cb)) return;
    if (!allowed(15)) return fail(cb, "Too many requests.");
    const result = quickSchema.safeParse(data);
    if (!result.success)
      return fail(cb, "Choose a valid character and display name.");
    if (getSession(socket.id))
      return fail(cb, "Leave your current room first.");
    if (updating(cb)) return;
    releaseDisconnected();
    if ([...sessions.values()].some((s) => s.accountId === account()!.id))
      return fail(cb, "This account already has a room.");
    if ((parties.of(account()!.id)?.members.length ?? 0) > 1)
      return fail(cb, "With a party, choose a room: 1v1, 2v2 or Free-for-all.");
    if (rooms.size >= 500)
      return fail(cb, "The arena is busy. Please try again later.");
    const name = result.data.name;
    const character = result.data.character;
    // 2v2 or Free-for-all: gather with the others searching it; a full
    // group plays now, and "quick-fill" plays with bots (below).
    const fill = result.data.mode;
    if (fill) {
      const group = fillQueues[fill].join({
        socketId: socket.id,
        accountId: account()!.id,
        since: Date.now(),
        name,
        character,
        matched: (arena, started) => {
          // The connection may have gone as the group formed.
          if (!socket.connected || !ownsConnection(socket) || !account())
            return;
          if (getSession(socket.id)) return;
          attach(
            arena,
            name,
            (r: Reply) => socket.emit("quick-found", { ...r, started }),
            false,
          );
          const me = arena.players.at(-1)!;
          if (started) me.character = character;
          else me.browse = character;
        },
      });
      reply(cb, { ok: true, queued: true, online: onlineCount() - 1 });
      // After the reply, so "queued" reaches this socket before its room.
      if (group) openFilledRoom(fill, group, FILL_BOT_LEVEL);
      return;
    }
    // Joins this socket to a room Quick Match made, as if it had created
    // or joined it, with its pick shown to itself only (a PvP lobby).
    const enter = (arena: Arena, done: (r: Reply) => void) => {
      attach(arena, name, done);
      const me = arena.players.at(-1)!;
      if (picksHidden(arena)) me.browse = character;
      else me.character = character;
    };
    const entry = {
      socketId: socket.id,
      accountId: account()!.id,
      since: Date.now(),
      name,
      matched: (arena: Arena) =>
        enter(arena, (r) => socket.emit("quick-found", r)),
    };
    const other = quickQueue.join(entry);
    if (!other) {
      reply(cb, { ok: true, queued: true, online: onlineCount() - 1 });
      return;
    }
    logQueue(other, "human");
    logQueue(entry, "human");
    let code: string;
    do {
      code = Array.from(
        { length: 6 },
        () => ROOM_CODE_CHARS[randomInt(ROOM_CODE_CHARS.length)],
      ).join("");
    } while (rooms.has(code));
    const arena = new Arena(code, "duel");
    enableCourts(arena);
    rooms.set(code, arena);
    quickRooms.set(arena, "human");
    other.matched(arena);
    enter(arena, (r) => reply(cb, r));
    startPickClock(arena);
    broadcast(arena);
  });
  socket.on("quick-leave", (_data: unknown, cb: unknown) => {
    leaveQuick("cancel");
    reply(cb, { ok: true });
  });
  /**
   * A 2v2 or Free-for-all search that won't wait longer (the client asks
   * after QUICK_FILL_MS, or when the player presses Start): play now with
   * whoever else is searching, and bots in the seats left. Each player is
   * told by "quick-found", as when a full group forms.
   */
  socket.on("quick-fill", (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(15)) return fail(cb, "Too many requests.");
    const result = quickFillSchema.safeParse(data);
    if (!result.success) return fail(cb, "Choose a bot difficulty.");
    if (getSession(socket.id))
      return fail(cb, "Leave your current room first.");
    if (updating(cb)) return;
    const mode = FILL_MODES.find((m) => fillQueues[m].has(socket.id));
    if (!mode) return fail(cb, "Search for a match first.");
    if (rooms.size >= 500)
      return fail(cb, "The arena is busy. Please try again later.");
    const group = fillQueues[mode].fill(socket.id);
    reply(cb, { ok: true });
    openFilledRoom(mode, group, FILL_BOT_LEVEL);
  });
}
