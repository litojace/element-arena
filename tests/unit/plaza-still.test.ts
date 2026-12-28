import { describe, expect, it, vi } from "vitest";
import {
  cheerWearer,
  drawWornBehind,
  wearerSeen,
  drawWornFront,
  greetWearer,
  type Wearer,
} from "../../apps/client/src/plaza/plaza-cosmetics";
import { PlazaHaloMask } from "../../apps/client/src/plaza/halo-mask";
import { recorder } from "./fx-recorder";

/**
 * Reduce motion on the Plaza: a skin's effects, entrances and victories used
 * to be missing. Now each is a still picture, and an entrance or a victory
 * fades in and out (plaza/plaza-still.ts).
 */
const wearer = (extra: Partial<Wearer>): Wearer => ({
  x: 500,
  y: 600,
  z: 0,
  character: "voltkit",
  ...extra,
});
/** What one frame paints, and the strength the canvas was set to. */
function frame(b: Wearer, now: number, low = false) {
  const r = recorder();
  const strengths: number[] = [];
  const ctx = new Proxy(r.ctx, {
    set(target, key, v) {
      if (key === "globalAlpha") strengths.push(v as number);
      return Reflect.set(target, key, v);
    },
    get: (target, key) =>
      key === "globalAlpha" ? 1 : Reflect.get(target, key),
  });
  const o = { now, reduced: true, low, full: true };
  drawWornBehind(ctx, b, o);
  drawWornFront(ctx, b, o);
  return { calls: r.calls, strength: Math.max(0, ...strengths) };
}
const frames = (b: Wearer, ms: number) =>
  Array.from({ length: Math.ceil(ms / 16) }, (_, i) => frame(b, 1000 + i * 16));

describe("Plaza with Reduce motion", () => {
  it("shows a skin's effects, the same every frame", () => {
    for (const skin of [
      { skin: "voltkit-goldmend", stage: 3 },
      { skin: "voltkit-stormcrown", stage: 1 },
    ]) {
      const all = frames(wearer({ skin }), 400);
      expect(all[0].calls.length, skin.skin).toBeGreaterThan(0);
      expect(all.at(-1)!.calls, skin.skin).toEqual(all[0].calls);
    }
  });

  // Shed by luck, it was sometimes empty (rig-still.test.ts).
  it("holds a Stage I knight's smoke however the dice fall", () => {
    const dice = vi.spyOn(Math, "random").mockReturnValue(0.999);
    const b = wearer({
      skin: { skin: "voltkit-stormcrown", stage: 1 },
      face: 1,
    });
    expect(frame(b, 1000).calls.length).toBeGreaterThan(0);
    dice.mockRestore();
  });

  it.each(["entrance", "victory"] as const)(
    "an %s fades in, holds and fades out",
    (slot) => {
      const b = wearer({
        entrance: "galaxy-entrance",
        victory: "meteor-finale",
      });
      if (slot === "entrance") greetWearer(b);
      else cheerWearer(b, 1000);
      const strength = frames(b, 4000).map((f) => f.strength);
      expect(Math.max(...strength)).toBe(1);
      expect(strength[0]).toBeLessThan(0.1);
      expect(strength.at(-1)).toBe(0);
      for (let i = 1; i < strength.length; i++)
        expect(Math.abs(strength[i] - strength[i - 1])).toBeLessThan(0.09);
    },
  );

  it("shows a skin's own landing, under the entrance worn too, and its victory", () => {
    for (const [slot, skin, worn] of [
      ["entrance", "voltkit-hua-yun", undefined],
      ["entrance", "voltkit-hua-yun", "galaxy-entrance"],
      ["victory", "voltkit-alma-mexicana", undefined],
    ] as const) {
      const at = (skin: string | null, ms: number) => {
        const b = wearer({ skin: skin ? { skin, stage: 1 } : null });
        b[slot] = worn;
        if (slot === "entrance") greetWearer(b);
        else cheerWearer(b, 1000);
        frame(b, 1000);
        return frame(b, 1000 + ms);
      };
      const label = `${skin} with ${worn}`,
        during = at(skin, 900),
        after = at(skin, 4000),
        alone = worn ? at(null, 900).calls.length : 0;
      expect(during.strength, label).toBe(1);
      // Its own moment, the piece worn, and its standing effects.
      expect(during.calls.length, label).toBeGreaterThan(
        after.calls.length + alone,
      );
      expect(after.strength, label).toBe(0);
    }
  });

  it("hides a Goldmend in its jar when moving, never when still", () => {
    const least = (reduced: boolean) => {
      const b = wearer({ skin: { skin: "voltkit-goldmend", stage: 1 } });
      greetWearer(b);
      return Math.min(
        ...Array.from({ length: 100 }, (_, i) => {
          const now = 1000 + i * 16;
          drawWornBehind(recorder().ctx, b, { now, reduced, full: true });
          return wearerSeen(b);
        }),
      );
    };
    expect(least(false)).toBe(0);
    expect(least(true)).toBe(1);
  });

  it.each([
    ["Mythical's halo", "voltkit-goldmend"],
    ["Void Knight's seal", "voltkit-stormcrown"],
  ])("draws a %s over its own still scene", (_, skin) => {
    /** How much is painted before the halo's far side, `ms` into a win. */
    const beforeHalo = (ms: number) => {
      const b = wearer({ skin: { skin, stage: 3 } });
      cheerWearer(b, 1000);
      frame(b, 1000);
      const r = recorder(),
        painted: number[] = [];
      const spy = vi
        .spyOn(PlazaHaloMask.prototype, "drawHalo")
        .mockImplementation((_g, _owner, draw) => {
          painted.push(r.calls.length);
          const halo = recorder();
          draw(halo.ctx);
          expect(halo.calls.length, "the halo's own layer").toBeGreaterThan(0);
        });
      drawWornBehind(r.ctx, b, { now: 1000 + ms, reduced: true, full: true });
      spy.mockRestore();
      return painted[0];
    };
    expect(beforeHalo(900)).toBeGreaterThan(beforeHalo(4000) + 50);
  });
});
