import type { Socket } from "socket.io";
import { z, ZodError } from "zod";
import {
  inputSchema,
  type MetaTracker,
  type Reply,
  type SnapshotDeltaEncoder,
} from "../../../../packages/shared/src/index.js";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import {
  battleArtSchema,
  battleLoadSchema,
  battlePerfSchema,
  connectionReportSchema,
} from "../../../../packages/shared/src/connection.js";
import {
  AccountError,
  reportFinishedMatch,
  type AccountProvider,
} from "../accounts.js";
import type { MatchLedger } from "../match-summary.js";
import { turnMirrorSchema } from "../../../../packages/shared/src/raid-prismatail.js";
import { RaidArena } from "../raid.js";
import { PrismatailArena } from "../raid-prismatail.js";
import type { Session } from "../server.js";
import { isSpireArena } from "../spire.js";
import type { TickClock } from "../tick-clock.js";
import type { Arena } from "../simulation.js";

/*
 * In a match: the briefing's OK, a rite's pick, the snapshot catch-ups, the
 * ping badge, filing a finished match, the player's inputs, and the
 * client's connection, loading, art and frame-rate reports. The
 * connection's handlers, moved out of server.ts as they were
 * (docs/code-health-plan.md, step S7d). The frame-rate report reads the
 * combat loop's clock and a flag for the whole process through the
 * context (tickStats, perfStore), as both live in server.ts.
 */
const riteSchema = z.object({ id: z.string().min(1).max(64) }).strict();

type RoomAction = (arena: Arena, id: string) => void;
export interface MatchContext {
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  allowedStream: (name: string, limit: number) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  withRoom: (cb: unknown, action: RoomAction, rateLimited?: boolean) => void;
  broadcast: (arena: Arena) => void;
  metaTracker: (arena: Arena) => MetaTracker;
  fileMatch: (
    matchId: string,
    accountId: string,
  ) => ReturnType<MatchLedger["forPlayer"]>;
  playerChanged: (id: string) => void;
  connectionLog: (event: string, details: Record<string, unknown>) => void;
  accounts: AccountProvider;
  rooms: Map<string, Arena>;
  watchers: Map<string, { code: string; name: string }>;
  deltaRooms: WeakMap<
    Arena,
    { n: number; encoder: SnapshotDeltaEncoder; synced: Set<string> }
  >;
  fullWanted: WeakSet<Arena>;
  /** The combat loop's last minute (tick-clock.ts), when it runs. */
  tickStats: () => ReturnType<TickClock["stats"]> | undefined;
  /** A performance report couldn't be kept: said once per process. */
  perfStore: { warned: boolean };
}

export function registerMatchHandlers(
  socket: Socket,
  {
    requirePlayer,
    allowed,
    allowedStream,
    account,
    reply,
    fail,
    getSession,
    withRoom,
    broadcast,
    metaTracker,
    fileMatch,
    playerChanged,
    connectionLog,
    accounts,
    rooms,
    watchers,
    deltaRooms,
    fullWanted,
    tickStats,
    perfStore,
  }: MatchContext,
) {
  socket.on("instructions-ready", (_data: unknown, cb: unknown) =>
    withRoom(cb, (a, id) => {
      if (!a.acknowledgeInstructions(id))
        return fail(cb, "Instructions are not awaiting confirmation.");
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
  socket.on("rite", (data: unknown, cb: unknown) =>
    withRoom(cb, (a, id) => {
      const result = riteSchema.safeParse(data);
      if (!result.success || !a.pickRite(id, result.data.id))
        return fail(cb, "That upgrade is not on offer.");
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
  // A client whose appearance cache missed a revision asks for it again.
  socket.on("snapshot-meta", (_data: unknown, cb: unknown) => {
    if (typeof cb !== "function") return;
    if (!allowed(30)) return fail(cb, "Too many requests.");
    const code = getSession(socket.id)?.code ?? watchers.get(socket.id)?.code;
    const arena = code ? rooms.get(code) : undefined;
    if (!arena || !socket.rooms.has(arena.code))
      return fail(cb, "Join a room first.");
    const tracker = metaTracker(arena);
    cb({ ok: true, code: arena.code, meta: tracker.meta(arena.players) });
  });
  // A client whose delta did not follow what it holds asks for the whole
  // snapshot; it shows nothing new until then (snapshot-delta.ts).
  socket.on("state-full", (data: unknown) => {
    if (!allowed(30)) return;
    const code =
      typeof (data as { code?: unknown } | null)?.code === "string"
        ? (data as { code: string }).code
        : undefined;
    const arena = code ? rooms.get(code) : undefined;
    if (!arena || !socket.rooms.has(arena.code)) return;
    deltaRooms.get(arena)?.synced.delete(socket.id);
    // A quiet room sends on its next tick rather than its next beat.
    fullWanted.add(arena);
  });
  // Round-trip check for the in-battle ping badge: answer at once.
  socket.on("rtt", (_data: unknown, cb: unknown) => {
    if (typeof cb === "function") cb();
  });
  // File a finished match in your records, on the server that ran it
  // (reportFinishedMatch). Over HTTP the request may reach another server
  // during a deploy, which never saw the match.
  socket.on("match-report", async (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb)) return;
    if (!allowed(10)) return fail(cb, "Too many requests.");
    try {
      const report = await reportFinishedMatch(
        accounts,
        socket.data.accessToken,
        account()!.id,
        data,
        fileMatch,
        playerChanged,
      );
      reply(cb, { ok: true, report });
    } catch (error) {
      fail(
        cb,
        error instanceof AccountError
          ? error.message
          : error instanceof ZodError
            ? "Invalid match."
            : "Couldn't save this match to your records.",
      );
    }
  });
  socket.on("input", (data: unknown) => {
    if (!allowedStream("input", 90)) return;
    withRoom(
      undefined,
      (a, id) => {
        const result = inputSchema.safeParse(data);
        if (result.success)
          a.enqueue(
            a.players.find((p) => p.id === id)!,
            result.data,
          );
      },
      false,
    );
  });
  // Turn mirror in the Prismell raid: a message of its own, never an attack.
  socket.on("turn-mirror", (data: unknown) => {
    if (!allowedStream("turn-mirror", 30)) return;
    withRoom(
      undefined,
      (a, id) => {
        const result = turnMirrorSchema.safeParse(data);
        if (result.success && a instanceof PrismatailArena)
          a.turnMirror(id, result.data);
      },
      false,
    );
  });
  socket.on("connection-report", (data: unknown) => {
    // One report per connection, from a signed-in player.
    const who = account();
    if (!who || socket.data.connectionReported) return;
    const result = connectionReportSchema.safeParse(data);
    if (!result.success) return;
    socket.data.connectionReported = true;
    connectionLog("arena-client-drop", { ...result.data, account: who.id });
  });
  socket.on("battle-loaded", (data: unknown) =>
    withRoom(undefined, (a, id) => {
      // One per battle renderer; a cap keeps a looping client quiet.
      const sent = (socket.data.loadReports ?? 0) as number;
      if (sent >= 20) return;
      const result = battleLoadSchema.safeParse(data);
      if (!result.success) return;
      socket.data.loadReports = sent + 1;
      connectionLog("arena-load", {
        ...result.data,
        account: account()?.id,
        room: a.code,
        mode: a.mode,
        phase: a.phase,
        character: a.players.find((p) => p.id === id)?.character,
      });
    }),
  );
  socket.on("battle-art", (data: unknown) =>
    withRoom(undefined, (a) => {
      // A fighter's art found blank and loaded again (rig-health.ts in the
      // client); a cap keeps a looping client quiet.
      const sent = (socket.data.artReports ?? 0) as number;
      if (sent >= 10) return;
      const result = battleArtSchema.safeParse(data);
      if (!result.success) return;
      socket.data.artReports = sent + 1;
      connectionLog("arena-art-blank", {
        ...result.data,
        account: account()?.id,
        room: a.code,
        mode: a.mode,
        phase: a.phase,
        ...(a instanceof RaidArena ? { boss: a.raid.boss } : {}),
      });
    }),
  );
  socket.on("battle-perf", (data: unknown) =>
    withRoom(undefined, (a, id) => {
      // One per match; a cap keeps a looping client quiet. Technical
      // numbers only: no account (battle-perf.ts in the client).
      const sent = (socket.data.perfReports ?? 0) as number;
      if (sent >= 20) return;
      const result = battlePerfSchema.safeParse(data);
      if (!result.success) return;
      socket.data.perfReports = sent + 1;
      const bot = [...a.bots.values()][0];
      const report = {
        ...result.data,
        mode: a.mode,
        players: a.players.length,
        bots: a.bots.size,
        ...(bot ? { botLevel: bot.difficulty } : {}),
        ...(a instanceof RaidArena ? { boss: a.raid.boss } : {}),
        ...(isSpireArena(a) ? { spire: a.spire.state.floor } : {}),
        character: a.players.find((p) => p.id === id)?.character,
        // Who you fought (champions only), and a tag shared by every
        // player's report of this match, to read both sides together.
        opponents: a.players
          .filter((p) => p.id !== id && !p.raidBoss)
          .map((p) => p.character)
          .slice(0, 8),
        ...(a.matchTag ? { match: a.matchTag } : {}),
        // The combat loop's last minute: its real rate (30 is right), how
        // late its ticks ran and how long they took (tick-clock.ts).
        ...(tickStats() ?? {}),
        // The court, and this player's input queue over the match
        // (Arena.inputStats: held ticks, late and burst steps, folds).
        arena: a.arenaId,
        ...(a.inputStats(id) ?? {}),
      };
      connectionLog("arena-perf", report);
      // Kept for 180 days as well (Render keeps the log about a week).
      // Never waited for; a failure (the table not made yet) is said once.
      accounts.recordPerf?.(report).catch((error: unknown) => {
        if (perfStore.warned) return;
        perfStore.warned = true;
        connectionLog("arena-perf-store-failed", {
          error: String((error as Error)?.message ?? error).slice(0, 200),
        });
      });
    }),
  );
}
