import { describe, expect, it, vi } from "vitest";
import { createFishing } from "../../apps/client/src/plaza/plaza-fishing";
import { PLAZA_FISHING } from "../../packages/shared/src/plaza";

// The fishing mode in the browser, its server played by the test.
function waiting() {
  const fishing = createFishing({
    socket: {
      timeout: () => ({
        emit: (_event, _data, ack) => ack(null, { ok: true }),
      }),
      emit: vi.fn(),
    },
    toast: vi.fn(),
    low: () => false,
    changed: vi.fn(),
    isNew: () => true,
    caught: vi.fn(),
  });
  fishing.enter();
  fishing.act();
  for (let i = 0; i < 60 && fishing.phase !== "wait"; i++) fishing.update(0.05);
  expect(fishing.phase).toBe("wait");
  return fishing;
}
/** Whether the "!" is drawn now. */
function signUp(fishing: ReturnType<typeof createFishing>) {
  const fill = vi.fn(),
    g = new Proxy({ fill } as Record<string, unknown>, {
      get: (on, key: string) => on[key] ?? (() => {}),
    });
  fishing.drawSignal(g as unknown as CanvasRenderingContext2D, {
    x: 0,
    y: 0,
    z: 0,
  });
  return fill.mock.calls.length > 0;
}

describe("the bite's sign", () => {
  it.each([1 / 60, 0.25, 0.5, 1])(
    "is up for its whole window, drawing a frame every %f s",
    (frame) => {
      const fishing = waiting();
      expect(signUp(fishing)).toBe(false);
      fishing.onNote({ state: "bite" });
      let shown = 0;
      for (let i = 0; i < 200; i++) {
        fishing.update(frame);
        if (!signUp(fishing)) break;
        // Each frame stays on the screen until the next.
        shown += frame;
      }
      const window = PLAZA_FISHING.windowMs / 1000;
      expect(shown).toBeGreaterThanOrEqual(window - 1e-6);
      expect(shown).toBeLessThan(window + frame + 1e-6);
    },
  );
});
