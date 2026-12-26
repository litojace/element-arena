import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setState } from "../../apps/client/src/app/app-state";
import {
  KNOCKOUT_PAUSE_MS,
  RITE_GUARD_MS,
  bindKnockoutPause,
  endedByKnockout,
  knockoutPaused,
  riteChoiceOpen,
} from "../../apps/client/src/battle/knockout-pause";
import type { Snapshot } from "../../packages/shared/src/index";

const fighter = (id: string, hp: number, team = 0) => ({ id, hp, team });
const ko = (id: number, at = 60) => ({ id, kind: "hit", ko: true, at });
/** A duel's snapshot, only what the pause reads. */
const snap = (over: object = {}) =>
  ({
    code: "ROOM",
    round: 1,
    phase: "playing",
    mode: "duel",
    time: 60,
    events: [{ id: 4, kind: "hit", at: 59.8 }],
    players: [fighter("a", 100), fighter("b", 20)],
    ...over,
  }) as unknown as Snapshot;
const fallen = (over: object = {}) =>
  snap({
    phase: "intermission",
    events: [{ id: 4, kind: "hit", at: 59.8 }, ko(5)],
    players: [fighter("a", 100), fighter("b", 0)],
    ...over,
  });

describe("which endings wait (LEAD's rule, 22 Dec 2026)", () => {
  it("a knockout that ends the round or the match", () => {
    expect(endedByKnockout(snap(), fallen())).toBe(true);
    expect(endedByKnockout(snap(), fallen({ phase: "finished" }))).toBe(true);
    // Both down at once: a drawn round is a knockout too.
    const both = { players: [fighter("a", 0), fighter("b", 0)] };
    expect(endedByKnockout(snap(), fallen(both))).toBe(true);
  });

  it("a team whose last fighter falls, not a team with one still up", () => {
    const team = (b: number, d: number) => ({
      mode: "teams",
      players: [
        fighter("a", 9, 0),
        fighter("c", 9, 0),
        fighter("b", b, 1),
        fighter("d", d, 1),
      ],
    });
    expect(endedByKnockout(snap(team(0, 9)), fallen(team(0, 0)))).toBe(true);
    expect(endedByKnockout(snap(team(9, 9)), fallen(team(0, 9)))).toBe(false);
  });

  it("not the time running out, a forfeit, or a knockout from before", () => {
    const standing = [fighter("a", 100), fighter("b", 20)];
    expect(
      endedByKnockout(snap(), fallen({ events: [], players: standing })),
    ).toBe(false);
    // A forfeit: the rival is out, with no knockout.
    const left = [fighter("a", 100), { ...fighter("b", 20), out: true }];
    expect(endedByKnockout(snap(), fallen({ events: [], players: left }))).toBe(
      false,
    );
    // Already seen in the last snapshot, or long ago.
    expect(endedByKnockout(snap({ events: [ko(5)] }), fallen())).toBe(false);
    expect(endedByKnockout(snap(), fallen({ time: 64 }))).toBe(false);
  });

  it("not a story stage, a raid, the Spire or solo practice", () => {
    for (const mode of [{ story: {} }, { raid: {} }, { practice: true }])
      expect(endedByKnockout(snap(mode), fallen(mode))).toBe(false);
  });

  it("not a room joined after the knockout, nor another room", () => {
    expect(endedByKnockout(undefined, fallen())).toBe(false);
    expect(endedByKnockout(fallen(), fallen())).toBe(false);
    expect(endedByKnockout(snap({ code: "OTHER" }), fallen())).toBe(false);
  });
});

describe("the wait", () => {
  const classes = new Set<string>();
  const redraw = vi.fn();
  let stop = () => {};
  beforeEach(() => {
    vi.useFakeTimers();
    classes.clear();
    redraw.mockClear();
    vi.stubGlobal("document", {
      body: {
        classList: {
          add: (c: string) => classes.add(c),
          remove: (c: string) => classes.delete(c),
        },
      },
    });
    setState(undefined);
    stop = bindKnockoutPause(redraw);
    setState(snap());
    setState(fallen());
  });
  afterEach(() => {
    setState(undefined);
    stop();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("holds the screen for 1.1 s, then draws it without another snapshot", () => {
    expect(knockoutPaused()).toBe(true);
    vi.advanceTimersByTime(KNOCKOUT_PAUSE_MS - 1);
    setState(fallen());
    expect(knockoutPaused()).toBe(true);
    expect(redraw).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(knockoutPaused()).toBe(false);
    expect(redraw).toHaveBeenCalledTimes(1);
  });

  it("lets no rite be picked by a press from before the cards had come in", () => {
    const open = performance.now() + KNOCKOUT_PAUSE_MS + RITE_GUARD_MS;
    expect(riteChoiceOpen()).toBe(false);
    vi.advanceTimersByTime(KNOCKOUT_PAUSE_MS + RITE_GUARD_MS + 500);
    // Held since the fight, released on a card: still the old press.
    expect(riteChoiceOpen(open - 1)).toBe(false);
    expect(riteChoiceOpen(open)).toBe(true);
    expect(riteChoiceOpen()).toBe(true);
  });

  it("keeps the touch controls aside until the next round", () => {
    expect(classes.has("knockout-end")).toBe(true);
    vi.advanceTimersByTime(5000);
    expect(classes.has("knockout-end")).toBe(true);
    setState(snap({ phase: "countdown", round: 2 }));
    expect(classes.has("knockout-end")).toBe(false);
    expect(riteChoiceOpen()).toBe(true);
  });

  it("ends at once on a forfeit during it, or on leaving the room", () => {
    setState(fallen({ phase: "finished" }));
    expect(knockoutPaused()).toBe(false);
    expect(classes.has("knockout-end")).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(redraw).not.toHaveBeenCalled();
  });
});
