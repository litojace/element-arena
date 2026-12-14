import { afterEach, describe, expect, it, vi } from "vitest";
import { Arena } from "../../apps/server/src/simulation";
import {
  ARENA_LIFETIME,
  ARENA_PRIVATE_LIFETIME,
  FIGHTER_LIFETIME,
  type Lifetime,
} from "../../apps/server/src/room-lifetimes";
import {
  HANDLER_PHASES,
  PHASES,
  phaseRefusal,
  enterLobby,
  enterFinished,
  forfeitMatch,
  lockPick,
  pause,
  resume,
  startMatch,
  unlockClashes,
} from "../../apps/server/src/room-phases";

/*
 * A room's transitions (apps/server/src/room-phases.ts, code-health plan
 * step S4). Each test dirties every field of the lifetimes a transition
 * should reset (room-lifetimes.ts), runs the transition, and compares with
 * the same transition on a clean room: a field that keeps its dirt is
 * either not reset or carries the wrong lifetime.
 */
afterEach(() => vi.restoreAllMocks());

type Bag = Record<string, unknown>;

/** A room with two people seated (and a bot when asked), in the lobby. */
function room(withBot = false) {
  const a = new Arena("PHASES");
  a.add("p1", "Pat", "voltkit");
  a.add("p2", "Sam", "pyranda");
  if (withBot) {
    a.add("bot", "AI", "voltkit");
    a.bots.set("bot", {} as never);
  }
  return a;
}

/** Make a field's value obviously not what any transition would leave. */
function dirt(value: unknown): unknown {
  if (value instanceof Map) return value.set("dirt", "dirt");
  if (value instanceof Set) return value.add("dirt");
  if (Array.isArray(value)) return [...value, "dirt"];
  if (typeof value === "number") return value + 9999;
  if (typeof value === "boolean") return !value;
  if (typeof value === "string") return `${value}-dirt`;
  if (value === null || value === undefined) return "dirt";
  return { ...(value as object), dirt: true };
}

const fieldsOf = (table: Record<string, Lifetime>, lifetimes: Lifetime[]) =>
  Object.entries(table)
    .filter(([, l]) => lifetimes.includes(l))
    .map(([k]) => k);

/** Dirty `keys` on a room (or on each of its seats). */
function dirty(target: Bag, keys: string[]) {
  for (const k of keys) {
    const v = dirt(target[k]);
    // Maps and Sets were dirtied in place.
    if (!(target[k] instanceof Map) && !(target[k] instanceof Set))
      target[k] = v;
  }
}

/** The fields still different from the clean room's, after the transition. */
function leftDirty(
  clean: Bag,
  dirtied: Bag,
  keys: string[],
  where: string,
): string[] {
  return keys
    .filter((k) => {
      try {
        expect(dirtied[k]).toEqual(clean[k]);
        return false;
      } catch {
        return true;
      }
    })
    .map((k) => `${where}.${k}`);
}

describe("room phases", () => {
  it("bots are ready for a rematch however the match ended, people are not", () => {
    // One rule for a match played out and a forfeit. A forfeit made the
    // bots not ready, and bots never press Rematch, so a rematch after a
    // forfeit could never have started.
    const played = room(true);
    enterFinished(played, null);
    expect(played.players.map((p) => [p.id, p.ready])).toEqual([
      ["p1", false],
      ["p2", false],
      ["bot", true],
    ]);
    const forfeited = room(true);
    for (const p of forfeited.players) p.ready = true;
    forfeitMatch(forfeited, "p2", null);
    expect(forfeited.phase).toBe("finished");
    expect(forfeited.winner).toBe("p2");
    expect(forfeited.players.map((p) => [p.id, p.ready])).toEqual([
      ["p1", false],
      ["p2", false],
      ["bot", true],
    ]);
  });

  it("saves a finished match's result once, after its seats are set for a rematch (S6)", () => {
    const played = room(true);
    const seen: (boolean | undefined)[][] = [];
    const save = vi.fn((a: Arena) => {
      seen.push(a.players.map((p) => p.ready));
    });
    enterFinished(played, save);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(played);
    expect(seen).toEqual([[false, false, true]]);
    const forfeited = room(true);
    forfeitMatch(forfeited, "p2", save);
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1][0].phase).toBe("finished");
    expect(seen[1]).toEqual([false, false, true]);
    // A forfeit that closes its room saves nothing (server.ts, expire()).
    forfeitMatch(room(true), "p2", null);
    expect(save).toHaveBeenCalledTimes(2);
  });

  it("pauses where it was and resumes only when every seat still in play is back", () => {
    const a = room();
    a.phase = "playing";
    pause(a);
    expect([a.phase, a.previousPhase]).toEqual(["paused", "playing"]);
    a.players[0].connected = false;
    resume(a);
    expect(a.phase).toBe("paused");
    a.players[0].out = true;
    resume(a);
    expect(a.phase).toBe("playing");
    // Not paused: nothing to resume.
    a.phase = "lobby";
    resume(a);
    expect(a.phase).toBe("lobby");
  });

  it("locks picks in order, and a 2v2 clash unlocks the later one", () => {
    const a = new Arena("CLASH", "teams");
    const [p1, p2] = [a.add("p1", "Pat"), a.add("p2", "Sam")];
    p2.team = p1.team;
    p1.character = p2.character = "voltkit";
    p1.browse = "pyranda";
    lockPick(a, p1);
    lockPick(a, p2);
    expect([p1.locked, p1.browse, a.lockOrder.get("p1")]).toEqual([
      true,
      undefined,
      1,
    ]);
    p2.ready = true;
    unlockClashes(a);
    expect([p1.locked, p2.locked, p2.ready, a.lockOrder.has("p2")]).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });

  it("on the way back to the pick, resets every pick field and keeps the seats", () => {
    const keepAll = () => true;
    const clean = room();
    const dirtied = room();
    for (const a of [clean, dirtied]) {
      a.chosen.set("p1", "voltkit");
      a.chosen.set("p2", "pyranda");
      a.phase = "finished";
    }
    const seatKeys = fieldsOf(FIGHTER_LIFETIME, ["pick"]);
    for (const p of dirtied.players) dirty(p as unknown as Bag, seatKeys);
    // character is restored from the first picks, not reset.
    dirtied.players.forEach((p) => (p.character = "astrabun"));
    dirty(dirtied as unknown as Bag, fieldsOf(ARENA_LIFETIME, ["pick"]));
    enterLobby(clean, keepAll);
    enterLobby(dirtied, keepAll);
    expect(dirtied.phase).toBe("lobby");
    const left = [
      ...dirtied.players.flatMap((p, i) =>
        leftDirty(
          clean.players[i] as unknown as Bag,
          p as unknown as Bag,
          seatKeys,
          p.id,
        ),
      ),
      ...leftDirty(
        clean as unknown as Bag,
        dirtied as unknown as Bag,
        fieldsOf(ARENA_LIFETIME, ["pick"]),
        "arena",
      ),
    ];
    expect(left).toEqual([]);
    // A seat nobody holds any more goes.
    const gone = room();
    gone.phase = "finished";
    enterLobby(gone, (p) => p.id !== "p2");
    expect(gone.players.map((p) => p.id)).toEqual(["p1"]);
  });

  it("at the start of a match, resets every match and round field", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const clean = room();
    const dirtied = room();
    const lifetimes: Lifetime[] = ["match", "round"];
    const seatKeys = fieldsOf(FIGHTER_LIFETIME, lifetimes);
    const roomKeys = fieldsOf(ARENA_LIFETIME, lifetimes);
    const privateKeys = fieldsOf(ARENA_PRIVATE_LIFETIME, lifetimes);
    for (const p of dirtied.players) dirty(p as unknown as Bag, seatKeys);
    dirty(dirtied as unknown as Bag, [...roomKeys, ...privateKeys]);
    startMatch(clean);
    startMatch(dirtied);
    const left = [
      ...dirtied.players.flatMap((p, i) =>
        leftDirty(
          clean.players[i] as unknown as Bag,
          p as unknown as Bag,
          seatKeys,
          p.id,
        ),
      ),
      ...leftDirty(
        clean as unknown as Bag,
        dirtied as unknown as Bag,
        [...roomKeys, ...privateKeys],
        "arena",
      ),
    ];
    expect(left).toEqual([]);
  });

  it("refuses a handler outside its phases with its own words (the handler table)", () => {
    const a = room();
    a.phase = "playing";
    expect(phaseRefusal(a, "ready")).toBe("The match has already started.");
    a.phase = "lobby";
    expect(phaseRefusal(a, "ready")).toBeUndefined();
    expect(phaseRefusal(a, "lobby")).toBe("Finish the match first.");
    a.phase = "paused";
    expect(phaseRefusal(a, "practice-reset")).toBe(
      "Reset is available only in active solo practice.",
    );
    // Every rule names real phases and has words to refuse with.
    for (const rule of Object.values(HANDLER_PHASES)) {
      expect(rule.in.length).toBeGreaterThan(0);
      expect(
        rule.in.every((p) => (PHASES as readonly string[]).includes(p)),
      ).toBe(true);
      expect(rule.message.length).toBeGreaterThan(10);
    }
  });
});
