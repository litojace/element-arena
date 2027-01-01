import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TRAINING_STEPS } from "../../packages/shared/src/training";
import type { Snapshot } from "../../packages/shared/src/index";
import { setMyId, setState } from "../../apps/client/src/app/app-state";
import {
  PRESS_ANSWER_MS,
  resetClock,
  setHold,
  timeStopped,
} from "../../apps/client/src/training/clock";
import {
  gateInput,
  lessonAim,
  listenToGate,
  type Presses,
} from "../../apps/client/src/training/input-gate";

// While time stands still in the training match only the lit control answers
// (training/input-gate.ts), on this device as in the server's room.
const at = (id: string) => TRAINING_STEPS.findIndex((s) => s.id === id);
const room = (lesson?: object, phase = "playing") =>
  setState({
    phase,
    players: [
      { id: "me", x: 500, y: 450 },
      { id: "rival", x: 760, y: 430 },
    ],
    ...(lesson && {
      training: { step: 0, waiting: false, held: false, ...lesson },
    }),
  } as unknown as Snapshot);
const press = (what: Partial<Presses> = {}): Presses => ({
  skill: -1,
  dash: false,
  jump: false,
  basic: false,
  basicNow: false,
  ...what,
});
const started = vi.fn(),
  refused = vi.fn();
beforeEach(() => {
  setMyId("me");
  resetClock();
  started.mockClear();
  refused.mockClear();
  listenToGate({ started, refused });
});
afterEach(() => setState(undefined));

describe("the stop in time", () => {
  it("is only the training's, and only in its fight", () => {
    room();
    expect(timeStopped()).toBe(false);
    setHold("menu", true);
    expect(timeStopped()).toBe(false);
    resetClock();
    room({ waiting: true }, "finished");
    expect(timeStopped()).toBe(false);
    room({ waiting: true });
    expect(timeStopped()).toBe(true);
  });
  it("stops again when the server never heard the press", () => {
    vi.useFakeTimers({ toFake: ["performance"] });
    try {
      room({ step: at("coals"), waiting: true });
      expect(gateInput(press({ skill: 1 }))).toBe(true);
      expect(timeStopped()).toBe(false);
      vi.advanceTimersByTime(PRESS_ANSWER_MS + 1);
      expect(timeStopped()).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the gate", () => {
  it("lets everything through while time runs, and in every other room", () => {
    room();
    expect(gateInput(press({ skill: 2 }))).toBe(true);
    room({ step: at("coals") });
    expect(gateInput(press({ skill: 2 }))).toBe(true);
    expect(started).not.toHaveBeenCalled();
  });
  it("starts time for the awaited press alone, and answers any other", () => {
    room({ step: at("coals"), waiting: true });
    expect(gateInput(press())).toBe(false);
    expect(refused).not.toHaveBeenCalled();
    for (const other of [{ skill: 0 }, { dash: true }, { basicNow: true }])
      expect(gateInput(press(other))).toBe(false);
    expect(refused).toHaveBeenCalledTimes(3);
    expect(gateInput(press({ skill: 1 }))).toBe(true);
    expect(started).toHaveBeenCalledOnce();
  });
  it("lets nothing through behind the skip question", () => {
    room({ step: at("dash"), waiting: true });
    setHold("ask", true);
    expect(gateInput(press({ dash: true }))).toBe(false);
    setHold("ask", false);
    expect(gateInput(press({ dash: true }))).toBe(true);
  });
  it("aims the awaited press at the rival, but never the dash", () => {
    room({ step: at("coals"), waiting: true });
    expect(lessonAim(press({ skill: 1 }))).toEqual({ x: 760, y: 430 });
    expect(lessonAim(press({ skill: 0 }))).toBeUndefined();
    room({ step: at("dash"), waiting: true });
    expect(lessonAim(press({ dash: true }))).toBeUndefined();
    room({ step: at("coals") });
    expect(lessonAim(press({ skill: 1 }))).toBeUndefined();
  });
});
