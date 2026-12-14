import { describe, expect, it, vi } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  LEGEND_TOUCH,
  legendTouchOf,
} from "../../apps/client/src/skins/legend-touch";
import { legendHit } from "../../apps/client/src/battle/legend-hit";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): a Legendary's cast
 * flourish and hit motes, from one table by collection.
 */
function frame(ambient: boolean, extra: Partial<FxContext> = {}) {
  const g: any = new Proxy({}, { get: () => () => g });
  const emit = vi.fn();
  const ctx = {
    g,
    under: g,
    emit,
    chance: () => false,
    x: 200,
    y: 174,
    headX: 200,
    headY: 120,
    sc: 1,
    now: 50_000,
    dt: 1 / 60,
    angle: 0,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: false,
    ambient,
    ...extra,
  } as FxContext;
  return { ctx, emit };
}

describe("Legendary touch (prototype)", () => {
  it("has a touch for every Legendary collection, and none for other tiers", () => {
    const collections = new Set(
      CHAMPION_SKINS.filter((s) => s.rarity === "legendary").map(
        (s) => s.collection!,
      ),
    );
    expect([...collections].sort()).toEqual(Object.keys(LEGEND_TOUCH).sort());
    for (const s of CHAMPION_SKINS)
      expect(!!legendTouchOf(s.id), s.id).toBe(s.rarity === "legendary");
  });

  it("throws the collection's particles on a cast: 6 with the ambient budget, 3 without", () => {
    for (const skin of ["voltkit-sky-pirates", "tidefin-hon-viet"]) {
      const shape = legendTouchOf(skin)!.shape;
      for (const [ambient, n] of [
        [true, 6],
        [false, 3],
      ] as const) {
        const quiet = frame(ambient);
        drawSkinFx(quiet.ctx, SKIN_ART[skin], 1);
        const cast = frame(ambient, { cast: true });
        drawSkinFx(cast.ctx, SKIN_ART[skin], 1);
        const extra = cast.emit.mock.calls
          .map(([p]) => p)
          .filter((p) => p.shape === shape);
        const before = quiet.emit.mock.calls.filter(
          ([p]) => p.shape === shape,
        ).length;
        expect(extra.length - before, `${skin} ${ambient}`).toBe(n);
        for (const p of extra)
          expect(Number.isFinite(p.x + p.y + p.vx + p.vy), skin).toBe(true);
      }
    }
  });

  it("gives an Epic's cast nothing", () => {
    const { ctx, emit } = frame(true, { cast: true });
    drawSkinFx(ctx, SKIN_ART["voltkit-hero-squad"], 1);
    expect(emit).not.toHaveBeenCalled();
  });

  it("throws hit sparks only when the effects engine is lavish, and only for a Legendary", () => {
    const burst = vi.fn();
    const owner = (skin: string) => ({
      character: "voltkit",
      championLooks: { voltkit: { skin } },
    });
    legendHit(
      { lavish: false, burst } as any,
      owner("voltkit-sky-pirates"),
      0,
      0,
      1,
    );
    legendHit(
      { lavish: true, burst } as any,
      owner("voltkit-hero-squad"),
      0,
      0,
      1,
    );
    legendHit({ lavish: true, burst } as any, undefined, 0, 0, 1);
    expect(burst).not.toHaveBeenCalled();
    legendHit(
      { lavish: true, burst } as any,
      owner("voltkit-sky-pirates"),
      0,
      0,
      1,
    );
    expect(burst).toHaveBeenCalledTimes(1);
    expect(burst.mock.calls[0][0]).toMatchObject({ count: 6, kind: "spark" });
  });
});
