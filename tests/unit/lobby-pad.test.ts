import { describe, expect, it } from "vitest";
import {
  SELECTION_PREVIEW,
  lobbyFraming,
  lobbyPad,
} from "../../apps/client/src/shop-preview-layout";

// The Lobby's canvas makes room for what its fighter does (owner, 5 Dec:
// no detail cut while moving): your fighter's tap moves, a friend's
// greeting, the entrance either wears.
describe("lobbyPad", () => {
  it("gives your tappable fighter more room than a friend's seat", () => {
    const seat = lobbyPad(null),
      you = lobbyPad(null, true);
    expect(you.top).toBeGreaterThan(seat.top);
    expect(you.x).toBeGreaterThan(seat.x);
  });

  it("makes room for the larger of the moves and the entrance, side by side", () => {
    const wide = lobbyPad("rainbow-entrance", true),
      you = lobbyPad(null, true),
      arch = lobbyPad("rainbow-entrance");
    expect(wide.x).toBe(Math.max(you.x, arch.x));
    expect(wide.top).toBe(Math.max(you.top, arch.top));
    expect(wide.bottom).toBe(Math.max(you.bottom, arch.bottom));
    // An entrance nobody measured still gets the entrances' room.
    expect(lobbyPad("an-entrance-from-tomorrow").top).toBeGreaterThan(
      lobbyPad(null).top,
    );
  });

  it("keeps the fighter where the selection framing stands it", () => {
    const f = lobbyFraming("borealis-entrance", true);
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
