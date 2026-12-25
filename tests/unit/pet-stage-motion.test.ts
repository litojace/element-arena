import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createPetFidget,
  FIDGET_CLASS,
  FIDGET_EVERY_MS,
  FIDGET_MS,
} from "../../apps/client/src/screens/pet-stage-motion";

// The Shop pet's fidgets (pet-stage-motion.ts): one about every 5 s while a
// pet is on the stage, at once for a newly shown skin, none while nothing
// should move, and no clock at all without a pet.

const pet = (skin: string) => {
  const names = new Set<string>();
  return {
    isConnected: true,
    names,
    getAttribute: (name: string) => (name === "data-pet-skin" ? skin : null),
    classList: {
      add: (name: string) => void names.add(name),
      remove: (name: string) => void names.delete(name),
    },
  };
};
const FRAME_MS = 16;
const setup = (first: ReturnType<typeof pet> | null) => {
  /** `frames`: how late each next frame comes (ms), then FRAME_MS. */
  const state = {
    still: false,
    painting: false,
    pet: first,
    frames: [] as number[],
  };
  const fidget = createPetFidget({
    pet: () => state.pet,
    still: () => state.still,
    painting: () => state.painting,
    setTimeout: (run, ms) => setTimeout(run, ms),
    clearTimeout: (handle) =>
      clearTimeout(handle as ReturnType<typeof setTimeout>),
    frame: (run) => setTimeout(run, state.frames.shift() ?? FRAME_MS),
  });
  return { state, fidget };
};

describe("the Shop pet's fidgets", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("fidgets at once, rests, and again about every 5 s", () => {
    const a = pet("pet-quillpup-dj");
    const { fidget } = setup(a);
    fidget.sync();
    vi.advanceTimersByTime(20);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
    vi.advanceTimersByTime(FIDGET_MS);
    expect(a.names.has(FIDGET_CLASS)).toBe(false);
    // (The next one counts from the frame this one began on, then takes a
    // frame of its own.)
    vi.advanceTimersByTime(FIDGET_EVERY_MS - FIDGET_MS + FRAME_MS);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
    // The same pet drawn again keeps its clock (no extra fidget).
    fidget.sync();
    expect(vi.getTimerCount()).toBe(2);
  });

  // A slow device draws a newly picked skin for over a second before its
  // next frame. The next fidget used to count from the pick, not from that
  // frame: it cut the first fidget short and began at once, no rest at all
  // (a CI runner's stage never stood still: pets.spec.ts, 19 Dec).
  it("plays a fidget whole and rests after it, however late its frame came", () => {
    const a = pet("pet-quillpup-cometking");
    const { state, fidget } = setup(a);
    const late = 1500;
    state.frames = [late];
    fidget.sync();
    vi.advanceTimersByTime(late);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
    // Whole: still fidgeting just before its end…
    vi.advanceTimersByTime(FIDGET_MS - 1);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
    vi.advanceTimersByTime(1);
    expect(a.names.has(FIDGET_CLASS)).toBe(false);
    // …then at rest for all of the time between two fidgets…
    vi.advanceTimersByTime(FIDGET_EVERY_MS - FIDGET_MS - 1);
    expect(a.names.has(FIDGET_CLASS)).toBe(false);
    // …and off again.
    vi.advanceTimersByTime(1 + FRAME_MS);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
  });

  it("starts over for another skin, and stops without a pet", () => {
    const a = pet("pet-quillpup-dj"),
      b = pet("pet-quillpup-cometking");
    const { state, fidget } = setup(a);
    fidget.sync();
    vi.advanceTimersByTime(1000);
    state.pet = b;
    fidget.sync();
    vi.advanceTimersByTime(20);
    expect(b.names.has(FIDGET_CLASS)).toBe(true);
    state.pet = null;
    fidget.sync();
    vi.advanceTimersByTime(FIDGET_EVERY_MS * 3);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stands still while its parts are painted, then fidgets at once", () => {
    const a = pet("pet-sproutling-worldseed");
    const { state, fidget } = setup(a);
    state.painting = true;
    fidget.sync();
    // (Longer than a fidget's own clock: a slow phone.)
    vi.advanceTimersByTime(FIDGET_EVERY_MS + 1000);
    expect(a.names.has(FIDGET_CLASS)).toBe(false);
    state.painting = false;
    fidget.painted();
    vi.advanceTimersByTime(FRAME_MS);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
    // Whole, then its clock goes on as ever.
    vi.advanceTimersByTime(FIDGET_MS - 1);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
    vi.advanceTimersByTime(1);
    expect(a.names.has(FIDGET_CLASS)).toBe(false);
    vi.advanceTimersByTime(FIDGET_EVERY_MS - FIDGET_MS + FRAME_MS);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
  });

  it("stays still while nothing should move, then wakes", () => {
    const a = pet("pet-shellkin-nebula");
    const { state, fidget } = setup(a);
    state.still = true;
    fidget.sync();
    vi.advanceTimersByTime(FIDGET_EVERY_MS * 2 + 20);
    expect(a.names.has(FIDGET_CLASS)).toBe(false);
    state.still = false;
    vi.advanceTimersByTime(FIDGET_EVERY_MS);
    vi.advanceTimersByTime(20);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
    fidget.stop();
    expect(a.names.has(FIDGET_CLASS)).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });
});
