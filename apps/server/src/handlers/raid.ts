import type { Socket } from "socket.io";
import { z } from "zod";
import type { Reply } from "../../../../packages/shared/src/index.js";
import {
  DREAM_RUNES,
  RAID,
  RAID_PINGS,
} from "../../../../packages/shared/src/raid.js";
import { RaidArena } from "../raid.js";
import type { Session } from "../server.js";
import type { Arena } from "../simulation.js";

/*
 * A raid room's own commands: the host's challenge, pings, the Dreamer's
 * runes, and the retired boss practice. The connection's handlers, moved
 * out of server.ts as they were (docs/code-health-plan.md, step S7d).
 */
export interface RaidContext {
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  withRoom: (
    cb: unknown,
    action: (arena: Arena, id: string) => void,
    rateLimited?: boolean,
  ) => void;
  broadcast: (arena: Arena) => void;
  rooms: Map<string, Arena>;
}

export function registerRaidHandlers(
  socket: Socket,
  {
    requirePlayer,
    allowed,
    reply,
    fail,
    getSession,
    withRoom,
    broadcast,
    rooms,
  }: RaidContext,
) {
  socket.on("raid-config", async (data: unknown, cb: unknown) => {
    if (!requirePlayer(cb) || !allowed(10)) return;
    const s = getSession(socket.id),
      a = s && rooms.get(s.code);
    if (
      !(a instanceof RaidArena) ||
      a.phase !== "lobby" ||
      a.players[0]?.id !== s?.id
    )
      return fail(
        cb,
        "Only the raid host can change the challenge in the lobby.",
      );
    // Raids have one difficulty now (Peril 3); old clients may still ask,
    // and send `daily: false` (Raid of the Day is retired: true is refused).
    const result = z
      .object({
        peril: z.number().int().min(1).max(3),
        daily: z.literal(false).optional(),
      })
      .strict()
      .safeParse(data);
    if (!result.success) return fail(cb, "Choose a valid raid challenge.");
    a.configure(RAID.maxPeril);
    for (const p of a.players) p.ready = false;
    reply(cb, { ok: true });
    broadcast(a);
  });
  socket.on("raid-ping", (data: unknown, cb: unknown) =>
    withRoom(
      cb,
      (a, id) => {
        const kind = z
          .object({
            kind: z.enum(
              Object.keys(RAID_PINGS) as ["stack", "revive", "bait"],
            ),
          })
          .strict()
          .safeParse(data);
        if (!(a instanceof RaidArena) || !kind.success)
          return fail(cb, "Pings are for raids.");
        if (!a.ping(id, kind.data.kind))
          return fail(cb, "Wait a moment before pinging again.");
        reply(cb, { ok: true });
        broadcast(a);
      },
      false,
    ),
  );
  socket.on("raid-rune", (data: unknown, cb: unknown) =>
    withRoom(
      cb,
      (a, id) => {
        const result = z
          .object({ rune: z.enum(DREAM_RUNES) })
          .strict()
          .safeParse(data);
        if (
          !(a instanceof RaidArena) ||
          !result.success ||
          !a.callRune(id, result.data.rune)
        )
          return fail(
            cb,
            "Only the awake Dreamer can call a rune. Wait a moment between calls.",
          );
        reply(cb, { ok: true });
        broadcast(a);
      },
      false,
    ),
  );
  // Boss practice was removed; an old cached client may still ask for it.
  socket.on("raid-drill", (_data: unknown, cb: unknown) =>
    fail(cb, "Boss practice is no longer available. Refresh the game."),
  );
}
