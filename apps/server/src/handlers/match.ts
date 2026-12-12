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
  connectionReportSchema,
} from "../../../../packages/shared/src/connection.js";
import {
  AccountError,
  reportFinishedMatch,
  type AccountProvider,
} from "../accounts.js";
import type { MatchLedger } from "../match-summary.js";
import { RaidArena } from "../raid.js";
import type { Session } from "../server.js";
import type { Arena } from "../simulation.js";

/*
 * In a match: the briefing's OK, a rite's pick, the snapshot catch-ups, the
 * ping badge, filing a finished match, the player's inputs, and the
 * client's connection, loading and art reports. The connection's
 * handlers, moved out of server.ts as they were (docs/code-health-plan.md,
 * step S7d). The frame-rate report (battle-perf) stays in server.ts: it
 * keeps a flag for the whole process.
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
}
