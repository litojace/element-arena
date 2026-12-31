import { describe, expect, it } from "vitest";
import {
  ARENA_WAIT_MAX_MS,
  ARENA_WAIT_TOTAL_MAX_MS,
  ArenaWait,
} from "../../apps/client/src/arena-wait";

describe("how long a match's loading screen waits", () => {
  it("holds while things keep coming in, past the 20 s it once stopped at", () => {
    // A slow phone: something more is in every 2 s, for 40 s.
    const wait = new ArenaWait();
    for (let t = 0; t <= 40_000; t += 2000)
      expect(wait.holds(1000 + t, `layers ${t / 2000}`), `at ${t} ms`).toBe(
        true,
      );
    expect(wait.waiting).toBe(true);
  });

  it("lets go once nothing new has loaded for 20 s (art that never loads)", () => {
    const wait = new ArenaWait();
    expect(wait.holds(1000, "3 of 4")).toBe(true);
    expect(wait.holds(1000 + ARENA_WAIT_MAX_MS - 1, "3 of 4")).toBe(true);
    expect(wait.holds(1000 + ARENA_WAIT_MAX_MS, "3 of 4")).toBe(false);
    // Counted from the last thing that came in, not from the start.
    const late = new ArenaWait();
    late.holds(1000, "1 of 4");
    late.holds(16_000, "3 of 4");
    expect(late.holds(1000 + ARENA_WAIT_MAX_MS + 5000, "3 of 4")).toBe(true);
    expect(late.holds(16_000 + ARENA_WAIT_MAX_MS, "3 of 4")).toBe(false);
  });

  it("lets go after a minute whatever is still coming in", () => {
    const wait = new ArenaWait();
    let held = true;
    for (let t = 0; t <= ARENA_WAIT_TOTAL_MAX_MS; t += 1000)
      held = wait.holds(1000 + t, `files ${t}`);
    expect(held).toBe(false);
  });

  it("never lets go without a court to stand on", () => {
    // A modeled court's pictures on a slow connection (picture-download.ts).
    const wait = new ArenaWait();
    const late = 1000 + ARENA_WAIT_TOTAL_MAX_MS + 5000;
    wait.holds(1000, "1 of 7", false);
    expect(wait.holds(late, "1 of 7", false)).toBe(true);
    // In, or given up on (its plain colors): the usual limits again.
    expect(wait.holds(late + 1, "7 of 7", true)).toBe(false);
  });

  it("stays open once it has let go: I'm ready never closes again", () => {
    const wait = new ArenaWait();
    wait.holds(1000, "3 of 4");
    expect(wait.holds(1000 + ARENA_WAIT_MAX_MS, "3 of 4")).toBe(false);
    // The last fighter's art arrives after all.
    expect(wait.holds(1500 + ARENA_WAIT_MAX_MS, "4 of 4")).toBe(false);
    // Still loading, for what works on behind the open button.
    expect(wait.waiting).toBe(true);
  });

  it("starts afresh for the next match", () => {
    const wait = new ArenaWait();
    wait.holds(1000, "a");
    wait.holds(1000 + ARENA_WAIT_MAX_MS, "a");
    wait.done();
    expect(wait.waiting).toBe(false);
    expect(wait.holds(90_000, "a")).toBe(true);
    expect(wait.holds(90_000 + ARENA_WAIT_MAX_MS - 1, "a")).toBe(true);
  });
});
