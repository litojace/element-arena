import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  QUIET_MS,
  createQuietQueue,
} from "../../apps/client/src/art/quiet-queue";

/** art/quiet-queue.ts: painting waits for the swipe to end. */
beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function job(name: string, log: string[], wanted = () => true, steps = 2) {
  return {
    name,
    wanted,
    steps: (function* () {
      for (let i = 1; i <= steps; i++) {
        log.push(`${name}${i}`);
        yield;
      }
    })(),
  };
}

it("starts nothing while jobs keep coming, and drops the ones swiped past", async () => {
  const log: string[] = [],
    queue = createQuietQueue();
  let shown = "";
  for (const name of ["a", "b", "c"]) {
    shown = name;
    queue.add(job(name, log, () => shown === name));
    await vi.advanceTimersByTimeAsync(QUIET_MS - 50);
    expect(log).toEqual([]);
  }
  await vi.advanceTimersByTimeAsync(QUIET_MS);
  expect(log).toEqual(["c1", "c2"]);
});

it("stops between two steps when the next swipe comes", async () => {
  const log: string[] = [],
    queue = createQuietQueue();
  queue.add({
    name: "a",
    wanted: () => true,
    steps: (function* () {
      log.push("a1");
      // The next swipe lands during the first step.
      queue.add(job("b", log));
      yield;
      log.push("a2");
    })(),
  });
  await vi.advanceTimersByTimeAsync(QUIET_MS + 60);
  expect(log).toEqual(["a1"]);
  await vi.advanceTimersByTimeAsync(QUIET_MS + 100);
  expect(log).toEqual(["a1", "a2", "b1", "b2"]);
});

it("finish() does everything at once, behind the loading curtain", async () => {
  const log: string[] = [],
    queue = createQuietQueue();
  queue.add(job("a", log));
  queue.add(job("b", log));
  const done = queue.finish();
  await vi.advanceTimersByTimeAsync(60);
  await done;
  expect(log).toEqual(["a1", "a2", "b1", "b2"]);
  await queue.finish();
});

it("finish() cuts short a wait for an idle moment already under way", async () => {
  // A phone still starting up is never idle: a queue asked to hurry while it
  // waits for that held the loading curtain for seconds.
  vi.stubGlobal("requestIdleCallback", () => 0);
  const log: string[] = [],
    queue = createQuietQueue();
  queue.add(job("a", log));
  await vi.advanceTimersByTimeAsync(QUIET_MS + 100);
  expect(log).toEqual([]);
  const done = queue.finish();
  await vi.advanceTimersByTimeAsync(0);
  expect(log).toEqual(["a1", "a2"]);
  await done;
});

it("onHurry() calls once finish() asks, at once while it does, never after it is taken back", async () => {
  const log: string[] = [],
    queue = createQuietQueue();
  queue.onHurry(() => log.push("waiting"));
  queue.onHurry(() => log.push("taken back"))();
  queue.add(job("a", log));
  expect(log).toEqual([]);
  const done = queue.finish();
  queue.onHurry(() => log.push("late"));
  expect(log.slice(0, 2)).toEqual(["waiting", "late"]);
  await vi.advanceTimersByTimeAsync(60);
  await done;
  queue.onHurry(() => log.push("next time"));
  expect(log).toEqual(["waiting", "late", "a1", "a2"]);
});

it("goes on with the next job when one fails, and says which", async () => {
  const log: string[] = [],
    queue = createQuietQueue();
  const said = vi.spyOn(console, "error").mockImplementation(() => {});
  queue.add({
    name: "broken",
    wanted: () => true,
    steps: (function* (): Generator<void, void> {
      throw new Error("no canvas");
    })(),
  });
  queue.add(job("b", log));
  await vi.advanceTimersByTimeAsync(QUIET_MS + 100);
  expect(said.mock.calls[0]?.[0]).toContain("broken");
  expect(log).toEqual(["b1", "b2"]);
  said.mockRestore();
});
