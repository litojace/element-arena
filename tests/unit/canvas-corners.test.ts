import { expect, it, vi } from "vitest";
import { roundStrokeCorners } from "../../apps/client/src/animation/canvas-corners";

/**
 * A canvas runs a sharp corner's edge on into a long spike: Trail's End's
 * broken shell stuck one out past the Lobby's canvas (22 Dec 2026).
 */
it("rounds a menu stage's corners before every frame, after a resize too", () => {
  const context = { lineJoin: "miter" },
    on = vi.fn();
  roundStrokeCorners({
    game: { context, renderer: { on } },
  } as unknown as Parameters<typeof roundStrokeCorners>[0]);
  const [event, beforeFrame] = on.mock.calls[0];
  expect(event).toBe("prerender");
  beforeFrame();
  expect(context.lineJoin).toBe("round");
  // Resizing a canvas resets its context.
  context.lineJoin = "miter";
  beforeFrame();
  expect(context.lineJoin).toBe("round");
});
