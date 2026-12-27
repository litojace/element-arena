import { randomBytes, randomInt } from "node:crypto";
import type { Socket } from "socket.io";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import {
  storyRoomPlan,
  storyStageRequestSchema,
} from "../../../../packages/shared/src/story/room-plan.js";
import { AccountError } from "../accounts.js";
import { startMatch } from "../room-phases.js";
import type { Session } from "../server.js";
import type { Arena } from "../simulation.js";
import type { StoryService } from "../story/service.js";
import {
  createStoryRoom,
  seatStory,
  storyRoomBuilt,
} from "../story/story-room.js";

/*
 * Story mode's socket events (docs/story/04-systems.md, section 3):
 * "story-stage" starts a stage the player has opened, in a private room of
 * its own, with the stage's court, rules, allies and foes (story/
 * story-room.ts). The request names only the stage, its Encore, the
 * fighter and the app's story content: what is open is read from the
 * player's saved progress, and the result is decided by the room
 * (story/story-finish.ts), never sent by a client.
 */
export interface StoryContext {
  requirePlayer: (cb: unknown) => boolean;
  allowed: (limit?: number) => boolean;
  account: () => Account | undefined;
  fail: (cb: unknown, error: string) => void;
  getSession: (socketId: string) => Session | undefined;
  updating: (cb: unknown) => boolean;
  stopWatching: () => void;
  releaseDisconnected: () => void;
  ownsConnection: (socket: Socket) => boolean;
  attach: (arena: Arena, name: string, cb: unknown, publish?: boolean) => void;
  enableCourts: (arena: Arena) => void;
  broadcast: (arena: Arena) => void;
  log: (event: string, details: Record<string, unknown>) => void;
  story: StoryService;
  rooms: Map<string, Arena>;
  sessions: Map<string, Session>;
}

export function registerStoryHandlers(
  socket: Socket,
  {
    requirePlayer,
    allowed,
    account,
    fail,
    getSession,
    updating,
    stopWatching,
    releaseDisconnected,
    ownsConnection,
    attach,
    enableCourts,
    broadcast,
    log,
    story,
    rooms,
    sessions,
  }: StoryContext,
) {
  /** One room per account: this socket's, or another of the same account's. */
  const hasRoom = () =>
    !!getSession(socket.id) ||
    [...sessions.values()].some((s) => s.accountId === account()?.id);

  socket.on("story-stage", async (data: unknown, cb: unknown) => {
    stopWatching();
    if (!requirePlayer(cb)) return;
    if (!story.openTo(account())) return fail(cb, "Story mode isn't open yet.");
    if (!allowed(15)) return fail(cb, "Too many requests.");
    const result = storyStageRequestSchema.safeParse(data);
    if (!result.success)
      return fail(cb, "Choose a story stage, a fighter and a display name.");
    const request = result.data;
    if (account()?.guest)
      return fail(cb, "Sign in to play the story: it saves your stars.");
    if (getSession(socket.id))
      return fail(cb, "Leave your current room first.");
    if (updating(cb)) return;
    const player = account()!;
    let found: Awaited<ReturnType<StoryService["stageToStart"]>>;
    try {
      found = await story.stageToStart(
        player,
        request.stageId,
        request.content,
        request.encore === true,
      );
    } catch (error) {
      if (!(error instanceof AccountError)) {
        log("arena-story-start-failed", {
          stage: request.stageId,
          error: error instanceof Error ? error.message : String(error),
        });
        return fail(cb, "The story couldn't be checked right now. Try again.");
      }
      log("arena-story-refused", {
        stage: request.stageId,
        detail: (error.detail ?? error.message).slice(0, 200),
      });
      return fail(cb, error.message);
    }
    // Everything below is checked again after the answer, as a bot match's
    // start is: the socket may have gone, or the account started a room.
    if (!socket.connected || !ownsConnection(socket) || !requirePlayer(cb))
      return;
    if (updating(cb)) return;
    releaseDisconnected();
    if (hasRoom()) return fail(cb, "This account already has a room.");
    if (rooms.size >= 500)
      return fail(cb, "The arena is busy. Please try again later.");
    const seed = randomInt(1, 2 ** 31);
    const plan = storyRoomPlan(
      found.stage,
      request.encore === true,
      seed,
      request.character,
    );
    if (!storyRoomBuilt(plan))
      return fail(cb, "This story stage isn't ready to play yet.");
    let code: string;
    do {
      code = randomBytes(12).toString("hex");
    } while (rooms.has(code));
    const arena = createStoryRoom(code, plan);
    enableCourts(arena);
    rooms.set(code, arena);
    attach(arena, request.name, cb, false);
    const me = arena.players[0];
    me.character = request.character;
    seatStory(
      arena,
      {
        accountId: player.id,
        early: found.early,
        playerId: me.id,
        chapter: found.chapter,
        stage: found.stage,
        plan,
      },
      seed,
    );
    startMatch(arena);
    broadcast(arena);
  });
}
