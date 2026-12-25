import { beforeEach, describe, expect, it, vi } from "vitest";
import { NightLight } from "../../apps/client/src/world-light";

/*
 * The Plaza's night: its light map is painted when a light moves, not in
 * every frame of a camera and lamps that stand still (a phone ran hot there).
 */
const camera = { a: 2, b: 0, c: 0, d: 2, e: -300, f: -200 };
let painted = 0,
  shown = 0;
const target = {
  canvas: { width: 1664, height: 768 },
  getTransform: () => ({ ...camera }),
  save() {},
  restore() {},
  setTransform() {},
  drawImage: () => void shown++,
} as unknown as CanvasRenderingContext2D;

beforeEach(() => {
  painted = shown = 0;
  Object.assign(camera, { e: -300, f: -200 });
  vi.stubGlobal("document", {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => ({
        setTransform() {},
        clearRect: () => void painted++,
        fillRect() {},
        createRadialGradient: () => ({ addColorStop() {} }),
      }),
    }),
  });
  return () => vi.unstubAllGlobals();
});

describe("the night's light map", () => {
  const frame = (night: NightLight, dark = 105, orbs: number[] = []) => {
    night.begin(target, [dark, 123, 193]);
    night.follow(target);
    night.light(1350, 1100, 150, 0.5, 0.6);
    for (const x of orbs) night.light(x, 900, 90, 0.5, 0.8);
    night.end(target);
  };

  it("is painted once while nothing moves, and shown in every frame", () => {
    const night = new NightLight();
    for (let i = 0; i < 600; i++) frame(night);
    expect(painted).toBe(1);
    expect(shown).toBe(600);
  });

  it("follows the camera, the hour and every light", () => {
    const night = new NightLight();
    frame(night);
    camera.e -= 1;
    frame(night);
    expect(painted, "the camera moved").toBe(2);
    frame(night, 106);
    expect(painted, "it got lighter").toBe(3);
    frame(night, 106, [1200]);
    expect(painted, "an orb came").toBe(4);
    frame(night, 106, [1201]);
    expect(painted, "the orb moved").toBe(5);
  });

  it("follows a camera that creeps, however slowly", () => {
    const night = new NightLight();
    // A tenth of what counts as moved, each frame: 1.5 map pixels in all.
    for (let i = 0; i < 1500; i++) {
      camera.e -= 0.002;
      frame(night);
    }
    expect(painted).toBeGreaterThan(130);
  });

  it("is painted again after its pixels may have gone", () => {
    const night = new NightLight();
    frame(night);
    night.forget();
    frame(night);
    expect(painted).toBe(2);
  });
});
