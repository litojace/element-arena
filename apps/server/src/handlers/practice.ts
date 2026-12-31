import { randomBytes } from "node:crypto";
import type { Socket } from "socket.io";
import {
  blankInput,
  characterSchema,
  identitySchema,
  practiceOptionsSchema,
  type Reply,
} from "../../../../packages/shared/src/index.js";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import { WindowLimits } from "../abuse-limits.js";
import { authorize, type AccountProvider } from "../accounts.js";
import type { RoomEvent } from "../room-phases.js";
import type { Session } from "../server.js";
import { Arena } from "../simulation.js";

/*
 * Solo practice: opening a practice room against the training target, and
 * changing its fighter, resetting it and its options. The connection's
 * handlers, moved out of server.ts as they were (docs/code-health-plan.md,
 * step S7d), with this connection's allowance for the account checks.
 */
type RoomAction = (arena: Arena, id: string) => void;
export interface PracticeContext {
  ownsConnection: (socket: Socket) => boolean;
  stopWatching: () => void;
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  account: () => Account | undefined;
  reply: (cb: unknown, value: Reply) => void;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  updating: (cb: unknown) => boolean;
  releaseDisconnected: () => void;
  attach: (arena: Arena, name: string, cb: unknown, publish?: boolean) => void;
  withRoom: (cb: unknown, action: RoomAction, rateLimited?: boolean) => void;
  withRoomIn: (
    event: RoomEvent,
    cb: unknown,
    action: RoomAction,
    rateLimited?: boolean,
  ) => void;
  broadcast: (arena: Arena) => void;
  enableCourts: (arena: Arena) => void;
  accounts: AccountProvider;
  rooms: Map<string, Arena>;
  sessions: Map<string, Session>;
}

export function registerPracticeHandlers(
  socket: Socket,
  {
    ownsConnection,
    stopWatching,
    requirePlayer,
    allowed,
    account,
    reply,
    fail,
    getSession,
    updating,
    releaseDisconnected,
    attach,
    withRoom,
    withRoomIn,
    broadcast,
    enableCourts,
    accounts,
    rooms,
    sessions,
  }: PracticeContext,
) {
  socket.on("practice", async (data: unknown, cb: unknown) => {
    if (!ownsConnection(socket)) return;
    stopWatching();
    if (!allowed(15)) return fail(cb, "Too many requests.");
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
    if (!requirePlayer(cb)) return;
    const result = identitySchema
      .extend({ character: characterSchema })
      .safeParse(data);
    if (!result.success)
      return fail(cb, "Choose a valid character and display name.");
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
    const a = new Arena(code);
    a.practice = { unlimitedCooldowns: false, targetAttacks: false };
    // Its court goes by the build that asks (practice-court.ts).
    enableCourts(a);
    rooms.set(code, a);
    attach(a, result.data.name, cb, false);
    a.players[0].character = result.data.character;
    a.add(`target-${code}`, "Training target");
    a.resetPractice();
    broadcast(a);
  });
  // Each of these asks the accounts service again, so they get a small
  // allowance of their own (a few menu taps), not the 90 a second of
  // commands that cost nothing.
  const practiceChecks = new WindowLimits(10, 10000);
  const withPracticeRoom = async (
    cb: unknown,
    action: (a: Arena, id: string) => void,
    event?: RoomEvent,
  ) => {
    if (!allowed() || !practiceChecks.take(""))
      return fail(cb, "Too many requests.");
    try {
      socket.data.account = await authorize(
        accounts,
        socket.data.accessToken,
        false,
      );
      if (event) withRoomIn(event, cb, action, false);
      else withRoom(cb, action, false);
    } catch (error) {
      fail(cb, error instanceof Error ? error.message : "Sign in required.");
    }
  };
  socket.on("practice-character", (data: unknown, cb: unknown) =>
    withPracticeRoom(
      cb,
      (a, id) => {
        const result = characterSchema.safeParse(data);
        if (!a.practice || !result.success)
          return fail(
            cb,
            "Character changes are available only in active solo practice.",
          );
        a.players.find((p) => p.id === id)!.character = result.data;
        a.resetPractice();
        reply(cb, { ok: true });
        broadcast(a);
      },
      "practice-character",
    ),
  );
  socket.on("practice-reset", (_data: unknown, cb: unknown) =>
    withPracticeRoom(
      cb,
      (a) => {
        if (!a.practice)
          return fail(cb, "Reset is available only in active solo practice.");
        a.resetPractice();
        reply(cb, { ok: true });
        broadcast(a);
      },
      "practice-reset",
    ),
  );
  socket.on("practice-options", (data: unknown, cb: unknown) =>
    withPracticeRoom(cb, (a) => {
      const result = practiceOptionsSchema.safeParse(data);
      if (!a.practice || !result.success)
        return fail(cb, "Invalid practice options.");
      a.practice = result.data;
      a.nextPracticeZone = a.time + 1;
      if (!a.practice.targetAttacks) {
        const target = a.players[1];
        target.lastInput = blankInput();
        a.projectiles = a.projectiles.filter((p) => p.owner !== target.id);
        a.zones = a.zones.filter((z) => z.owner !== target.id);
      }
      reply(cb, { ok: true });
      broadcast(a);
    }),
  );
}
