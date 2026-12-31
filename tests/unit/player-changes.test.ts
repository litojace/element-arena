import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PlayerChanges } from "../../apps/server/src/player-changes";

let told: [string, string | undefined][];
let changes: PlayerChanges;
beforeEach(() => {
  vi.useFakeTimers();
  told = [];
  changes = new PlayerChanges((id, what) => told.push([id, what]), 1000);
});
afterEach(() => void vi.useRealTimers());

it("tells one change at once, and a run of them as two", () => {
  for (let i = 0; i < 18; i++) changes.changed("one", "worn");
  changes.changed("two");
  expect(told).toEqual([
    ["one", "worn"],
    ["two", undefined],
  ]);
  vi.advanceTimersByTime(1000);
  expect(told).toEqual([
    ["one", "worn"],
    ["two", undefined],
    ["one", "worn"],
  ]);
  // Quiet again: nothing more to tell, and the next one is told at once.
  vi.advanceTimersByTime(5000);
  expect(told).toHaveLength(3);
  changes.changed("one", "bought");
  expect(told.at(-1)).toEqual(["one", "bought"]);
});

it("different changes together are told as anything", () => {
  changes.changed("one", "worn");
  changes.changed("one", "worn");
  changes.changed("one", "bought");
  changes.changed("one", "bought");
  vi.advanceTimersByTime(1000);
  expect(told).toEqual([
    ["one", "worn"],
    ["one", undefined],
  ]);
});
