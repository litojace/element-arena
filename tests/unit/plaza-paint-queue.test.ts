import { describe, expect, it, vi } from "vitest";
import {
  PaintQueue,
  type Lane,
  type PaintJob,
  type QuietMoment,
} from "../../apps/client/src/plaza/plaza-paint-queue";

/** Quiet moments the test hands out itself. */
function moments() {
  let ask: { run(m: QuietMoment): void; patience?: number } | undefined;
  return {
    wait: (run: (m: QuietMoment) => void, patience?: number) => {
      const mine = { run, patience };
      ask = mine;
      return () => {
        if (ask === mine) ask = undefined;
      };
    },
    patience: () => (ask ? (ask.patience ?? "patient") : "not asked"),
    async give(left: number, forced = false) {
      const { run } = ask!;
      ask = undefined;
      run({ forced, left: () => left });
      await new Promise((done) => setTimeout(done, 5));
    },
  };
}
/** A job of `n` steps, each noted, each taking `ms`. */
const job = (log: string[], name: string, n: number, ms = 0) =>
  (async function* (): PaintJob {
    for (let i = 1; i <= n; i++) {
      const until = performance.now() + ms;
      while (performance.now() < until);
      log.push(`${name}${i}`);
      if (i < n) yield;
    }
  })();

const at = (lane: Lane, away = 0) => ({ lane, away });

describe("painting in quiet moments", () => {
  it("does one step at a time where a step uses the moment up", async () => {
    const quiet = moments(),
      log: string[] = [],
      queue = new PaintQueue(undefined, quiet.wait);
    queue.add({}, at("near"), job(log, "a", 3, 8));
    // A busy page: the moment is taken from it, and one step is all it gets.
    await quiet.give(0, true);
    expect(log).toEqual(["a1"]);
    await quiet.give(0, true);
    expect(log).toEqual(["a1", "a2"]);
  });

  it("finishes one look before the next, what is waited for first", async () => {
    const quiet = moments(),
      log: string[] = [],
      queue = new PaintQueue(undefined, quiet.wait),
      far = {},
      near = {};
    queue.add(far, at("ahead"), job(log, "far", 2));
    queue.add(near, at("near"), job(log, "near", 2));
    queue.add({}, at("now"), job(log, "now", 1));
    await quiet.give(50);
    expect(log).toEqual(["now1", "near1", "near2", "far1", "far2"]);
    expect(queue.length).toBe(0);
  });

  it("paints yours, then who emotes, then the nearest; one begun is finished", async () => {
    const quiet = moments(),
      log: string[] = [],
      queue = new PaintQueue(undefined, quiet.wait),
      walker = {};
    queue.add({}, at("near", 300), job(log, "far", 2, 8));
    await quiet.give(0, true);
    queue.add({}, at("near", 90), job(log, "close", 1));
    queue.add(walker, at("near", 200), job(log, "walker", 1));
    queue.add({}, at("now", 400), job(log, "emotes", 1));
    queue.add({}, at("yours"), job(log, "you", 1));
    // They walked up to you meanwhile.
    queue.hurry(walker, at("near", 40));
    await quiet.give(50);
    await quiet.give(50);
    expect(log).toEqual([
      "far1",
      "you1",
      "emotes1",
      "far2",
      "walker1",
      "close1",
    ]);
  });

  it("paints no further what is dropped", async () => {
    const quiet = moments(),
      log: string[] = [],
      queue = new PaintQueue(undefined, quiet.wait),
      bare = {};
    queue.add(bare, at("yours"), job(log, "bare", 3, 8));
    queue.add({}, at("yours"), job(log, "dressed", 1));
    await quiet.give(0, true);
    queue.drop(bare);
    await quiet.give(50);
    expect(log).toEqual(["bare1", "dressed1"]);
  });

  it("paints ahead only in time the frames leave over", async () => {
    const quiet = moments(),
      log: string[] = [],
      queue = new PaintQueue(undefined, quiet.wait),
      who = {};
    queue.add(who, at("ahead"), job(log, "a", 2));
    // Asked without a time limit: a page with no quiet moment never pays.
    expect(quiet.patience()).toBe("patient");
    await quiet.give(1);
    expect(log).toEqual([]);
    // They come near: asked for again, and soon.
    queue.hurry(who, at("near"));
    expect(quiet.patience()).toBe(120);
    await quiet.give(1, true);
    expect(log).toEqual(["a1", "a2"]);
  });

  it("holds a lane while it must wait, and goes on by itself", async () => {
    vi.useFakeTimers();
    try {
      const quiet = moments();
      let held = true;
      const queue = new PaintQueue(
        (lane: Lane) => held && lane !== "now",
        quiet.wait,
      );
      queue.add({}, at("near"), job([], "a", 1));
      expect(quiet.patience()).toBe("not asked");
      held = false;
      vi.advanceTimersByTime(200);
      expect(quiet.patience()).toBe(120);
    } finally {
      vi.useRealTimers();
    }
  });

  it("goes on past a look that can't be painted", async () => {
    const quiet = moments(),
      log: string[] = [],
      warn = vi.spyOn(console, "warn").mockImplementation(() => {}),
      queue = new PaintQueue(undefined, quiet.wait);
    queue.add(
      {},
      at("near"),
      // eslint-disable-next-line require-yield
      (async function* (): PaintJob {
        throw new Error("no canvas");
      })(),
    );
    queue.add({}, at("near"), job(log, "b", 1));
    await quiet.give(50);
    expect(log).toEqual(["b1"]);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it("forgets the rest when it stops", async () => {
    const quiet = moments(),
      log: string[] = [],
      queue = new PaintQueue(undefined, quiet.wait);
    queue.add({}, at("near"), job(log, "a", 2));
    queue.stop();
    expect(quiet.patience()).toBe("not asked");
    queue.run();
    expect(queue.length).toBe(0);
  });
});
