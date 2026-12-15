import { describe, expect, it, vi } from "vitest";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";

// What the Plaza hands a skin's effects as its facing (owner, 15 Dec: a
// Goldmend's halo stood edge-on beside Astrabun standing to face the camera
// in the Plaza: the facing came from the sprite's left/right mirror, 0 or
// π, not the front view the Plaza drew).
const seen: FxContext[] = [];
vi.mock("../../apps/client/src/skins/skin-fx", async (importOriginal) => {
  const real =
    await importOriginal<
      typeof import("../../apps/client/src/skins/skin-fx")
    >();
  return {
    ...real,
    drawSkinFx: (ctx: FxContext, ...rest: unknown[]) => {
      seen.push(ctx);
      return (real.drawSkinFx as (...a: unknown[]) => unknown)(ctx, ...rest);
    },
  };
});

const { drawWornBehind } =
  await import("../../apps/client/src/plaza/plaza-cosmetics");
const { plazaFxAngle, shownView } =
  await import("../../apps/client/src/plaza/plaza-view");

/** A canvas that ignores every call. */
const canvas = new Proxy({} as Record<string, unknown>, {
  get: (t, k: string) =>
    k in t
      ? t[k]
      : k === "createLinearGradient" || k === "createRadialGradient"
        ? () => ({ addColorStop() {} })
        : () => {},
  set: (t, k: string, v) => ((t[k] = v), true),
}) as unknown as CanvasRenderingContext2D;

type View = "down" | "up" | "left";
function facingIn(view: View, face: number, shown?: View) {
  seen.length = 0;
  drawWornBehind(
    canvas,
    {
      x: 500,
      y: 600,
      z: 0,
      character: "astrabun",
      skin: { skin: "astrabun-goldmend", stage: 3 },
      view,
      face,
      shown,
    },
    { now: 1000, reduced: false, low: false, full: true },
  );
  expect(seen.length).toBeGreaterThan(0);
  return seen[seen.length - 1].angle;
}

describe("Plaza: skin effects face the way the art does", () => {
  it("faces the camera standing in front view, whichever way the sprite mirrors", () => {
    for (const face of [-1, 1])
      expect(Math.sin(facingIn("down", face)), `face ${face}`).toBeGreaterThan(
        0.9,
      );
  });
  it("faces away from behind, and across in profile, mirrored by face", () => {
    expect(Math.sin(facingIn("up", 1))).toBeLessThan(-0.9);
    expect(Math.cos(facingIn("left", 1))).toBeGreaterThan(0.9);
    expect(Math.cos(facingIn("left", -1))).toBeLessThan(-0.9);
  });
  // LEAD's review, 15 Dec: walking up, the ring was drawn over a face still
  // shown, while the back's own picture was not painted yet.
  it("follows the view actually drawn, not the one turned to", () => {
    expect(Math.sin(facingIn("up", 1, "down"))).toBeGreaterThan(0.9);
    expect(Math.sin(facingIn("up", 1, "up"))).toBeLessThan(-0.9);
    expect(Math.sin(facingIn("left", 1, "down"))).toBeGreaterThan(0.9);
  });
  it("shows the front until a turned view's own art is drawn", () => {
    expect(shownView("up", false)).toBe("down");
    expect(shownView("up", true)).toBe("up");
    expect(shownView("left", true)).toBe("left");
    expect(shownView("down", true)).toBe("down");
    expect(shownView(undefined, true)).toBe("down");
  });
  it("plazaFxAngle follows the battle rig's convention", () => {
    expect(plazaFxAngle("down", -1)).toBeCloseTo(Math.PI / 2);
    expect(plazaFxAngle("up", -1)).toBeCloseTo(-Math.PI / 2);
  });
});
