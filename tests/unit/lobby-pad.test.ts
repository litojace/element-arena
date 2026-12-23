import { describe, expect, it } from "vitest";
import {
  SIGNATURE_ENTRANCES,
  SIGNATURE_VICTORIES,
} from "../../apps/client/src/skins/signature/index";
import {
  SELECTION_PREVIEW,
  lobbyFraming,
  lobbyPad,
} from "../../apps/client/src/shop-preview-layout";
import { recorder } from "./fx-recorder";

// The Lobby's canvas makes room for what its fighter does (owner, 5 Dec:
// no detail cut while moving): your fighter's tap moves, a friend's
// greeting, the entrance either wears.
describe("lobbyPad", () => {
  it("gives your tappable fighter more room than a friend's seat", () => {
    const seat = lobbyPad(),
      you = lobbyPad({}, true);
    expect(you.top).toBeGreaterThan(seat.top);
    expect(you.x).toBeGreaterThan(seat.x);
  });

  it("makes room for the larger of the moves and the entrance, side by side", () => {
    const wide = lobbyPad({ entrance: "rainbow-entrance" }, true),
      you = lobbyPad({}, true),
      arch = lobbyPad({ entrance: "rainbow-entrance" });
    expect(wide.x).toBe(Math.max(you.x, arch.x));
    expect(wide.top).toBe(Math.max(you.top, arch.top));
    expect(wide.bottom).toBe(Math.max(you.bottom, arch.bottom));
    // An entrance nobody measured still gets the entrances' room.
    expect(
      lobbyPad({ entrance: "an-entrance-from-tomorrow" }).top,
    ).toBeGreaterThan(lobbyPad().top);
  });

  it("fits a signature scene's own reach, and a victory only where a tap plays it", () => {
    const { width, scale } = SELECTION_PREVIEW,
      half = (pad: { x: number }) => (width / 2 + pad.x) / scale,
      tunnel = "galaxy-entrance",
      whale = "season-tide-victory";
    expect(half(lobbyPad({ entrance: tunnel }))).toBeGreaterThanOrEqual(
      SIGNATURE_ENTRANCES[tunnel].reach.w / 2,
    );
    expect(half(lobbyPad({ victory: whale }, true))).toBeGreaterThanOrEqual(
      SIGNATURE_VICTORIES[whale].reach.w / 2,
    );
    expect(lobbyPad({ victory: whale })).toEqual(lobbyPad());
  });

  it("leaves air between every signature scene and the canvas's edge", () => {
    const worn = [
      ...Object.entries(SIGNATURE_ENTRANCES).map(
        ([id, scene]) => [id, scene, lobbyFraming({ entrance: id })] as const,
      ),
      ...Object.entries(SIGNATURE_VICTORIES).map(
        ([id, scene]) =>
          [id, scene, lobbyFraming({ victory: id }, true)] as const,
      ),
    ];
    const touching = worn.flatMap(([id, scene, f]) => {
      const r = recorder();
      for (let t = 0; t <= scene.length; t += 0.04)
        scene.draw(r.g as never, f.x, f.y, f.scale, t);
      const ink = r.bounds(),
        air = Math.min(
          ink.minX + f.pad.x,
          SELECTION_PREVIEW.width + f.pad.x - ink.maxX,
          ink.minY + f.pad.top,
          SELECTION_PREVIEW.height + f.pad.bottom - ink.maxY,
        );
      return air >= 4 ? [] : [`${id}: ${air.toFixed(1)} px`];
    });
    expect(touching).toEqual([]);
  }, 30_000);

  it("keeps the fighter where the selection framing stands it", () => {
    const f = lobbyFraming(true);
    expect(f.pad).toEqual(lobbyPad({}, true));
    expect(f.x).toBe(SELECTION_PREVIEW.x);
    expect(f.y).toBe(SELECTION_PREVIEW.y);
    expect(f.scale).toBe(SELECTION_PREVIEW.scale);
    // The camera sees from -pad.top to 500 + pad.bottom.
    expect(f.cameraY - f.height / 2).toBe(-f.pad.top);
    expect(f.cameraY + f.height / 2).toBe(
      SELECTION_PREVIEW.height + f.pad.bottom,
    );
    expect(f.width).toBe(SELECTION_PREVIEW.width + 2 * f.pad.x);
  });
});
