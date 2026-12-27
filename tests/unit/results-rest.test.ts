import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setState } from "../../apps/client/src/app/app-state";
import {
  REST_AFTER_MS,
  bindResultsRest,
  courtResting,
} from "../../apps/client/src/battle/results-rest";
import type { Snapshot } from "../../packages/shared/src/index";

const snap = (phase: string, code = "ROOM") =>
  ({ code, phase }) as unknown as Snapshot;

describe("the court behind the results", () => {
  const body = { dataset: {} as Record<string, string> };
  let page: EventTarget & { hidden: boolean; body: typeof body };
  const sync = vi.fn();
  let stop = () => {};
  beforeEach(() => {
    vi.useFakeTimers();
    sync.mockClear();
    body.dataset = {};
    page = Object.assign(new EventTarget(), { hidden: false, body });
    vi.stubGlobal("document", page);
    vi.stubGlobal("window", new EventTarget());
    setState(undefined);
    stop = bindResultsRest(sync);
    setState(snap("playing"));
  });
  afterEach(() => {
    setState(undefined);
    stop();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  const finish = () => {
    setState(snap("finished"));
    body.dataset.battleOverlay = "sheet";
  };

  it("rests once the results have come in, however many snapshots follow", () => {
    finish();
    vi.advanceTimersByTime(REST_AFTER_MS - 1);
    setState(snap("finished"));
    expect(courtResting()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(courtResting()).toBe(true);
    setState(snap("finished"));
    expect(courtResting()).toBe(true);
    expect(sync).toHaveBeenCalledTimes(1);
  });

  it("wakes for the rematch, or the way out, before anything is painted", async () => {
    for (const next of [snap("briefing"), undefined]) {
      finish();
      vi.advanceTimersByTime(REST_AFTER_MS);
      sync.mockClear();
      const seen: unknown[] = [];
      sync.mockImplementationOnce(() => seen.push(courtResting()));
      setState(next);
      // (Not while the snapshot is still being handed round.)
      expect(sync).not.toHaveBeenCalled();
      await Promise.resolve();
      expect(seen).toEqual([false]);
      vi.advanceTimersByTime(REST_AFTER_MS * 3);
      expect(courtResting()).toBe(false);
    }
  });

  it("never rests in a fight, a break, or under a watcher's small card", () => {
    body.dataset.battleOverlay = "sheet";
    setState(snap("intermission"));
    vi.advanceTimersByTime(60_000);
    delete body.dataset.battleOverlay;
    setState(snap("finished"));
    vi.advanceTimersByTime(60_000);
    expect(courtResting()).toBe(false);
    expect(sync).not.toHaveBeenCalled();
  });

  it("is awake to mend its canvas after the background, then rests again", () => {
    finish();
    vi.advanceTimersByTime(REST_AFTER_MS);
    page.dispatchEvent(new Event("visibilitychange"));
    expect(courtResting()).toBe(false);
    vi.advanceTimersByTime(REST_AFTER_MS);
    expect(courtResting()).toBe(true);
  });
});
