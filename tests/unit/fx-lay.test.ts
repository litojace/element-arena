import { describe, expect, it } from "vitest";
import { Fx } from "../../apps/client/src/fx-engine";

/** A stand-in scene that records every filled star, and fires its frames. */
function stage() {
  const handlers = new Map<string, (...a: number[]) => void>();
  const drawn: { alpha: number; x: number; y: number }[] = [];
  const graphics = (): any => {
    let alpha = 0;
    const g: any = new Proxy(
      {},
      {
        get:
          (_t, key) =>
          (...args: any[]) => {
            if (key === "fillStyle") alpha = args[1];
            if (key === "fillPoints")
              drawn.push({ alpha, x: args[0][0].x, y: args[0][0].y });
            return g;
          },
      },
    );
    return g;
  };
  const scene: any = {
    add: { graphics, image: graphics },
    textures: { exists: () => true },
    events: {
      on: (name: string, fn: any, ctx: any) => handlers.set(name, fn.bind(ctx)),
      off() {},
      once() {},
    },
    cameras: { main: { zoom: 1, shake() {} } },
    scale: { width: 1000, height: 500 },
  };
  let now = 0;
  const frame = () => {
    now += 16;
    handlers.get("preupdate")!(now, 16);
    handlers.get("postupdate")!(now, 16);
  };
  return { fx: new Fx(scene), drawn, frame };
}

describe("pieces laid in place (Fx.lay)", () => {
  it("fade in, hold still and fade out, never at full in one frame", () => {
    const { fx, drawn, frame } = stage();
    fx.lay({
      token: "star",
      at: [{ x: 40, y: 60, turn: 0.3 }],
      colors: [0xffffff],
      size: 5,
      life: 0.7,
    });
    for (let i = 0; i < 60; i++) frame();
    const alphas = drawn.map((d) => d.alpha);
    expect(alphas.length).toBeGreaterThan(30);
    expect(Math.max(...alphas)).toBe(1);
    for (const end of [alphas[0], alphas.at(-1)!])
      expect(end).toBeLessThan(0.1);
    for (let i = 1; i < alphas.length; i++)
      expect(Math.abs(alphas[i] - alphas[i - 1])).toBeLessThan(0.2);
    expect(new Set(drawn.map((d) => `${d.x},${d.y}`)).size).toBe(1);
  });
});
