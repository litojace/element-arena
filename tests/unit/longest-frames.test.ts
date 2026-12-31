import { describe, expect, it } from "vitest";
import type {
  LongFrame,
  observeLongFrames,
} from "../../apps/client/src/perf/long-frames";
import {
  LongestFrames,
  frameSplit,
} from "../../apps/client/src/perf/longest-frames";

const entry = (
  startTime: number,
  duration: number,
  scripts: [start: number, ms: number, kind?: string][],
  styleAndLayoutStart = 0,
  blockingDuration = Math.max(0, duration - 50),
): LongFrame => ({
  startTime,
  duration,
  blockingDuration,
  styleAndLayoutStart,
  scripts: scripts.map(([start, ms, invokerType = "user-callback"]) => ({
    startTime: start,
    duration: ms,
    invokerType,
  })),
});

describe("what a long frame was made of", () => {
  it("our script", () => {
    expect(
      frameSplit([entry(1000, 400, [[1005, 380]], 1390)], 990, 1405),
    ).toEqual({
      main: 400,
      blocked: 350,
      script: 380,
      render: 10,
      by: "user-callback",
    });
  });
  it("the graphics side: the page was free", () => {
    expect(frameSplit([], 1000, 1400)).toEqual({
      main: 0,
      blocked: 0,
      script: 0,
      render: 0,
      by: undefined,
    });
  });
  it("waiting: the entry covers the whole frame, and nothing held the page", () => {
    // As Chromium gave it with the page idle and the compositor busy.
    expect(
      frameSplit([entry(1072, 579, [], 1650, 0)], 1052, 1650),
    ).toMatchObject({ main: 578, blocked: 0, script: 0 });
  });
  it("counts only what fell inside the frame, and names the longest script", () => {
    const entries = [
      entry(900, 200, [[900, 150]]), // half of it before
      entry(1100, 100, [
        [1100, 20, "event-listener"],
        [1120, 70, "module-script"],
      ]),
      entry(5000, 300, [[5000, 300]]), // another moment
    ];
    expect(frameSplit(entries, 1000, 1200)).toEqual({
      main: 200,
      blocked: 150,
      script: 140,
      render: 0,
      by: "module-script",
    });
  });
  it("calls a kind of script it does not know other", () => {
    expect(frameSplit([entry(0, 60, [[0, 60, "new-in-2027"]])], 0, 60).by).toBe(
      "other",
    );
  });
});

describe("listening to the browser", () => {
  /** A browser that hands over entries when told to. */
  function fakeBrowser() {
    const state = { listening: 0, pending: [] as LongFrame[] };
    let send: (frames: readonly LongFrame[]) => void = () => {};
    const observe: typeof observeLongFrames = (onFrames) => {
      state.listening++;
      send = onFrames;
      return {
        flush: () => onFrames(state.pending.splice(0)),
        stop: () => void state.listening--,
      };
    };
    return { state, observe, send: (f: LongFrame[]) => send(f) };
  }
  it("only from a match's first live frame to its report", () => {
    const { state, observe } = fakeBrowser();
    const longest = new LongestFrames(observe);
    expect(state.listening).toBe(0);
    longest.start();
    longest.start();
    expect(state.listening).toBe(1);
    longest.reset();
    expect(state.listening).toBe(0);
  });
  it("reads what the browser had not handed over yet", () => {
    const { state, observe } = fakeBrowser();
    const longest = new LongestFrames(observe);
    longest.start();
    longest.add(1405, 415, 2.04, "hit", 390);
    state.pending = [entry(1000, 400, [[1005, 380]])];
    expect(longest.report()).toEqual([
      {
        at: 2,
        ms: 415,
        near: "hit",
        work: 390,
        main: 400,
        blocked: 350,
        script: 380,
        render: 0,
        by: "user-callback",
      },
    ]);
  });
  it("keeps the freeze's entry through a match of many long frames", () => {
    const { observe, send } = fakeBrowser();
    const longest = new LongestFrames(observe);
    longest.start();
    longest.add(1400, 400, 1, "neither");
    send([entry(1000, 400, [[1000, 390]])]);
    for (let i = 0; i < 5000; i++) send([entry(2000 + i * 60, 55, [[0, 0]])]);
    expect(longest.report()![0]).toMatchObject({ main: 400, script: 390 });
  });
});
