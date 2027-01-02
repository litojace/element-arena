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
  lessonMove,
  listenToGate,
  type Presses,
} from "../../apps/client/src/training/input-gate";

import {
  HELD_MS,
  pushStarts,
  resetPush,
  SEEN_MS,
} from "../../apps/client/src/training/push";
import {
  CARRY_MS,
  heldWayOut,
  LATELY_MS,
  reminded,
  REMINDER_MS,
  resetWayOut,
} from "../../apps/client/src/training/way-out";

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
  dx: 0,
  dy: 0,
  ...what,
});
/** In the ice with its left half open: 4 to 12 of the 16 ways. */
const ICE = {
  dir: 8,
  open: 0b0001_1111_1111_0000,
  ice: { x: 500, y: 450, r: 125 },
};
const started = vi.fn(),
  refused = vi.fn();
beforeEach(() => {
  setMyId("me");
  resetClock();
  resetWayOut();
  resetPush();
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

describe("the walk to the orb", () => {
  it("a fresh push starts time; nothing else does", () => {
    vi.useFakeTimers({ toFake: ["performance"] });
    try {
      room({ step: at("heal"), waiting: true });
      expect(gateInput(press())).toBe(false);
      vi.advanceTimersByTime(SEEN_MS);
      expect(gateInput(press({ dx: 0.1 }))).toBe(false);
      expect(refused).not.toHaveBeenCalled();
      expect(gateInput(press({ dash: true, dx: 0.1 }))).toBe(false);
      expect(refused).toHaveBeenCalledOnce();
      expect(gateInput(press({ dx: -0.6, dy: -0.6 }))).toBe(true);
      expect(started).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });
  it("a push from before the stop has to be let go, or held on a while", () => {
    expect(pushStarts(6, true, 0)).toBe(false);
    expect(pushStarts(6, true, SEEN_MS)).toBe(false);
    expect(pushStarts(6, true, HELD_MS)).toBe(true);
    // Let go meanwhile: the next push is meant.
    expect(pushStarts(7, true, 0)).toBe(false);
    expect(pushStarts(7, false, 100)).toBe(false);
    expect(pushStarts(7, true, SEEN_MS - 1)).toBe(false);
    expect(pushStarts(7, true, SEEN_MS)).toBe(true);
  });
});

describe("the dash out of the ice", () => {
  const stand = () => room({ step: at("dash"), waiting: true, way: ICE });
  const dash = { dash: true };
  it("knows which way is held, and whether it leads out", () => {
    stand();
    expect(gateInput(press())).toBe(false);
    expect(heldWayOut(ICE)).toBeUndefined();
    gateInput(press({ dx: 1 }));
    expect(heldWayOut(ICE)).toBeUndefined();
    gateInput(press({ dx: -0.4 }));
    expect(heldWayOut(ICE)).toBe(8);
    expect(refused).not.toHaveBeenCalled();
  });
  it("goes the player's own way when that leads out", () => {
    stand();
    const up = press({ ...dash, dy: -1 });
    expect(gateInput(up)).toBe(true);
    expect(started).toHaveBeenCalledOnce();
    expect(lessonMove(up)).toMatchObject({ dx: 0, dy: -1 });
  });
  it.each([
    ["with the stick at rest", {}],
    ["further into the ice", { dx: 1 }],
  ])("%s it is told once more, then carried out", (_name, held) => {
    vi.useFakeTimers({ toFake: ["performance"] });
    try {
      stand();
      const wrong = press({ ...dash, ...held });
      expect(gateInput(wrong)).toBe(false);
      expect(reminded()).toBe(true);
      // The same hurried taps don't rush past the reminder.
      vi.advanceTimersByTime(REMINDER_MS - 1);
      expect(gateInput(wrong)).toBe(false);
      expect(refused).toHaveBeenCalledTimes(2);
      vi.advanceTimersByTime(1);
      expect(gateInput(wrong)).toBe(true);
      // Steered until the ice has gone off, or the stick would walk it back.
      for (const input of [wrong, press(held)]) {
        const { dx, dy } = lessonMove(input);
        expect([dx, dy].map(Math.round)).toEqual([-1, 0]);
      }
      vi.advanceTimersByTime(CARRY_MS);
      const after = press(held);
      expect(lessonMove(after)).toBe(after);
    } finally {
      vi.useRealTimers();
    }
  });
  it("takes the way of a thumb that let go a moment before", () => {
    vi.useFakeTimers({ toFake: ["performance"] });
    try {
      stand();
      gateInput(press({ dx: -1 }));
      // A slow phone's next input is a while away, and both are up in it.
      vi.advanceTimersByTime(LATELY_MS * 3);
      expect(gateInput(press(dash))).toBe(true);
      expect(lessonMove(press(dash))).toMatchObject({ dx: -1, dy: 0 });
      expect(reminded()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
  it("doesn't take a way let go of long before", () => {
    vi.useFakeTimers({ toFake: ["performance"] });
    try {
      stand();
      gateInput(press({ dx: -1 }));
      gateInput(press());
      vi.advanceTimersByTime(LATELY_MS);
      expect(gateInput(press(dash))).toBe(false);
      expect(reminded()).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
  it("leaves every other press and room its own way", () => {
    room({ step: at("coals"), waiting: true });
    const skill = press({ skill: 1, dx: 1 });
    expect(lessonMove(skill)).toBe(skill);
    room();
    const free = press({ ...dash, dx: 1 });
    expect(lessonMove(free)).toBe(free);
  });
});
