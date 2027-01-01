/**
 * A room the server's own code runs, live in the page: what the client sends
 * is what the room gets, 30 ticks a second, and it draws the snapshots that
 * come back, as in a real match. No accounts, no rewards, no network.
 *
 * `hostRooms` answers the events that open a room (`bot-match`, ...); a spec
 * then plays by touch or keys. Loaded in the page (`import("/live-room.ts")`).
 */
import { RULES, packSnapshot, type Input } from "@arena/shared";
import type { Arena } from "../../../apps/server/src/simulation";

const w = window as unknown as Record<string, any>;

export type OpenRoom = (data: any) => Arena;
/** What a client may ask of a room it is in, beyond its inputs. */
export type RoomEvent = (arena: Arena, data: any) => { ok: boolean };

export interface LiveRooms {
  /** The room being played, if any. */
  readonly arena: Arena | undefined;
  /** Ticks run so far. */
  readonly ticks: number;
  /** Hold the room's loop (a lost connection, a locked phone). */
  pause(held: boolean): void;
}

export function hostRooms(
  opens: Record<string, OpenRoom>,
  events: Record<string, RoomEvent> = {},
): LiveRooms {
  let arena: Arena | undefined,
    held = false,
    ticks = 0;
  const send = () => {
    w.__snap = packSnapshot(arena!.snapshot());
    w.__push();
  };
  const seat = () => ({ ok: true, id: "me", token: "t", code: arena!.code });
  const reply = w.__reply;
  w.__reply = (event: string, data: any) => {
    const open = opens[event];
    if (open) {
      arena = open(data);
      queueMicrotask(send);
      return seat();
    }
    if (!arena) return reply?.(event, data) ?? { ok: true };
    if (event === "instructions-ready")
      return { ok: arena.acknowledgeInstructions("me") };
    // (A new connection, back to the same seat.)
    if (event === "resume") return seat();
    if (events[event]) return events[event](arena, data);
    if (event === "leave") arena = undefined;
    return { ok: true };
  };
  w.__emit = (event: string, data: unknown) => {
    if (event !== "input" || !arena) return;
    const me = arena.players.find((p) => p.id === "me");
    if (me) arena.enqueue(me, { ...(data as Input) });
  };
  // By the clock, not by setInterval's count: a slow machine's timer runs
  // late, and the room keeps the seconds the client's input clock does.
  let last = performance.now(),
    owed = 0;
  setInterval(() => {
    const now = performance.now();
    owed = Math.min(owed + ((now - last) / 1000) * RULES.tick, 6);
    last = now;
    if (!arena || held) return void (owed = 0);
    let ran = false;
    for (; owed >= 1; owed--) {
      arena.drainInputs();
      arena.tick();
      ticks++;
      ran = true;
    }
    if (ran) send();
  }, 1000 / RULES.tick);
  return {
    get arena() {
      return arena;
    },
    get ticks() {
      return ticks;
    },
    pause: (on) => void (held = on),
  };
}
