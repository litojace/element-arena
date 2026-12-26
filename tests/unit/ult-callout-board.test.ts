import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CALLOUT_TIMER_SLACK_MS,
  CalloutBoard,
  type ShownCallout,
} from "../../apps/client/src/battle/ult-callout-board";

/*
 * The ultimates' names go after their own time on the real clock
 * (battle/ult-callout-board.ts). They used to go by the scene's clock, which
 * a slow renderer counts short: on CI about twenty names piled up in one
 * fight (match-flow-budget, the page grew by 100 elements; #1415's run).
 */
const LIFE = 1180;

function callout(at = 1, mine = false) {
  const log = { placed: 0, removed: 0, under: [] as number[] };
  const shown: ShownCallout = {
    mine,
    lifeMs: LIFE,
    element: {} as Element,
    place: (names) => {
      log.placed++;
      log.under = names.map((b) => b.right);
    },
    box: () => ({ left: 0, top: 0, right: at, bottom: 1 }),
    remove: () => log.removed++,
  };
  return { shown, log };
}

describe("the ultimates' names on show", () => {
  afterEach(() => vi.useRealTimers());

  it("go after their time on the real clock, however few frames come", () => {
    let now = 0;
    const board = new CalloutBoard(() => now);
    const a = callout();
    board.show("p1", a.shown);
    expect(a.log.placed).toBe(1);
    // Frames a second and more apart, as on a slow renderer: the scene's
    // clock would have counted each as a few dozen ms.
    now = 900;
    board.frame();
    expect(a.log).toMatchObject({ placed: 2, removed: 0 });
    now = LIFE;
    board.frame();
    expect(a.log.removed).toBe(1);
    expect(board.size).toBe(0);
  });

  it("go when no frame comes at all", () => {
    vi.useFakeTimers();
    const board = new CalloutBoard(() => 0);
    const a = callout();
    board.show("p1", a.shown);
    vi.advanceTimersByTime(LIFE + CALLOUT_TIMER_SLACK_MS - 1);
    expect(a.log.removed).toBe(0);
    vi.advanceTimersByTime(1);
    expect(a.log.removed).toBe(1);
    expect(board.size).toBe(0);
  });

  it("show one name per caster: a new ultimate's replaces the last", () => {
    vi.useFakeTimers();
    let now = 0;
    const board = new CalloutBoard(() => now);
    const first = callout(),
      second = callout(),
      other = callout();
    board.show("p1", first.shown);
    board.show("p2", other.shown);
    now = 300;
    vi.advanceTimersByTime(300);
    board.show("p1", second.shown);
    expect(first.log.removed).toBe(1);
    expect(board.size).toBe(2);
    // When the first name would have timed out, the second stays: it has
    // its own time.
    vi.advanceTimersByTime(LIFE + CALLOUT_TIMER_SLACK_MS - 300);
    expect(second.log.removed).toBe(0);
    expect(first.log.removed).toBe(1);
    vi.advanceTimersByTime(300);
    expect(second.log.removed).toBe(1);
  });

  it("all go with the scene, once each", () => {
    vi.useFakeTimers();
    const board = new CalloutBoard(() => 0);
    const a = callout(),
      b = callout();
    board.show("p1", a.shown);
    board.show("p2", b.shown);
    board.clear();
    vi.advanceTimersByTime(10 * LIFE);
    expect([a.log.removed, b.log.removed]).toEqual([1, 1]);
    expect(board.size).toBe(0);
  });

  it("place yours first, then the others as they were cast", () => {
    vi.useFakeTimers();
    const board = new CalloutBoard(() => 0);
    const first = callout(10),
      second = callout(20),
      yours = callout(30, true);
    board.show("p1", first.shown);
    board.show("p2", second.shown);
    board.show("me", yours.shown);
    // Each is told of the names on the lines under it.
    expect(yours.log.under).toEqual([]);
    expect(first.log.under).toEqual([30]);
    expect(second.log.under).toEqual([30, 10]);
    board.clear();
  });

  it("the scene ends its names through the board, not its own clock", () => {
    const show = readFileSync(
      new URL("../../apps/client/src/battle/ult-name/show.ts", import.meta.url),
      "utf8",
    );
    expect(show).toContain("scene.callouts.show(");
    expect(show).not.toMatch(/scene\.time\b/);
  });
});
