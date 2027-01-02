// Background work waits for a match's results to have come in, whatever was
// played (results/screen/entrance.ts, app/between-matches.ts).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";
import { setState } from "../../apps/client/src/app/app-state";
import { betweenMatches } from "../../apps/client/src/app/between-matches";
import {
  resultsComeIn,
  resultsEntered,
} from "../../apps/client/src/results/screen/entrance";

/** An animation the test ends, or takes off the page; `loops` never ends. */
class Run {
  playState = "running";
  private end = Promise.withResolvers<void>();
  finished = this.end.promise;
  effect: { getComputedTiming: () => { endTime: number } };
  constructor(loops = false) {
    this.effect = {
      getComputedTiming: () => ({ endTime: loops ? Infinity : 900 }),
    };
  }
  finish() {
    this.playState = "finished";
    this.end.resolve();
  }
  cancel() {
    this.playState = "idle";
    this.end.reject(new DOMException("", "AbortError"));
  }
}
let runs: Run[] = [];
const root = { getAnimations: () => runs } as unknown as Element;
const comeIn = (over: { saving?: boolean; stageRestsAt?: number } = {}) =>
  resultsComeIn(root, { saving: false, stageRestsAt: 0, ...over });
const phase = (to: Snapshot["phase"]) => setState({ phase: to } as Snapshot);
const later = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

/** Background work asks whether it may go on; `went` says it was let. */
function ask() {
  const work = { went: false };
  void betweenMatches().then(() => (work.went = true));
  return work;
}

beforeEach(() => {
  vi.useFakeTimers();
  runs = [];
  phase("playing");
});
afterEach(() => {
  setState(undefined);
  vi.useRealTimers();
});

it("waits from the end of play until the last of them has come in", async () => {
  const work = ask();
  phase("finished");
  await later(3000);
  expect(work.went, "the results aren't up yet").toBe(false);
  const star = new Run(),
    glow = new Run();
  runs = [star, new Run(true)];
  comeIn();
  runs.push(glow);
  star.finish();
  await later();
  expect(work.went, "the glow starts as the star lands").toBe(false);
  glow.finish();
  await later();
  expect(work.went, "what loops forever holds nothing").toBe(true);
  const next = ask();
  await later();
  expect(next.went, "and once they are in, at once").toBe(true);
});

it("waits for the winner's celebration", async () => {
  phase("finished");
  const work = ask();
  comeIn({ stageRestsAt: performance.now() + 4000 });
  await later(3900);
  expect(work.went).toBe(false);
  await later(200);
  expect(work.went).toBe(true);
});

it("waits for the saving, and for what comes in with it", async () => {
  phase("finished");
  const work = ask();
  comeIn({ saving: true });
  await later(5000);
  expect(work.went, "being saved").toBe(false);
  const star = new Run();
  runs = [star];
  comeIn();
  await later(5000);
  expect(work.went, "its star").toBe(false);
  star.finish();
  await later();
  expect(work.went).toBe(true);
  // Coins that come late hold the next of it back again.
  runs = [new Run()];
  comeIn();
  const next = ask();
  await later(1000);
  expect(next.went).toBe(false);
});

it("goes on when the results are left in the middle", async () => {
  phase("finished");
  const work = ask(),
    star = new Run();
  runs = [star];
  comeIn();
  setState(undefined);
  await later();
  expect(work.went).toBe(true);
  runs = [];
  star.cancel();
  await later();
});

it("asks anew at every match's end", async () => {
  phase("finished");
  comeIn();
  await later();
  expect(resultsEntered()).toBe(true);
  phase("briefing");
  phase("playing");
  const work = ask();
  phase("finished");
  await later(1000);
  expect(work.went, "the next match's aren't up yet").toBe(false);
  // The one before is still being watched as the next ends: it says nothing.
  const star = new Run();
  runs = [star];
  comeIn();
  phase("playing");
  phase("finished");
  star.finish();
  await later(1000);
  expect(work.went).toBe(false);
});
