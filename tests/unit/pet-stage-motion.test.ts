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
const setup = (first: ReturnType<typeof pet> | null) => {
  const state = { still: false, pet: first };
  const fidget = createPetFidget({
    pet: () => state.pet,
    still: () => state.still,
    setTimeout: (run, ms) => setTimeout(run, ms),
    clearTimeout: (handle) =>
      clearTimeout(handle as ReturnType<typeof setTimeout>),
    frame: (run) => setTimeout(run, 16),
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
    vi.advanceTimersByTime(FIDGET_EVERY_MS - FIDGET_MS);
    expect(a.names.has(FIDGET_CLASS)).toBe(true);
    // The same pet drawn again keeps its clock (no extra fidget).
    fidget.sync();
    expect(vi.getTimerCount()).toBe(2);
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
