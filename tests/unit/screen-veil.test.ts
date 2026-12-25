import { describe, expect, it, vi } from "vitest";
import {
  ScreenVeil,
  veilAt,
  veilPixels,
} from "../../apps/client/src/battle/screen-veil";

const SIZE = 256;
const pixels = veilPixels();
const straight = (stops: number[][], t: number) => {
  const i = Math.max(
    1,
    stops.findIndex(([at]) => t <= at),
  );
  const [[a, from], [b, to]] = [stops[i - 1], stops[i]];
  return from + ((to - from) * Math.max(0, t - a)) / (b - a);
};

/** The two layers it stands for, as they were drawn before it: the dim, then
 * the wash's light added to it. `out`: 1 is the edge of the view. */
function twoLayers(under: number, light: number, out: number, k: number) {
  const shown = k < 0.12 ? k / 0.12 : k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5,
    dim = straight(
      [
        [0, 0],
        [60, 0],
        [60 + 0.55 * 122, 0.35],
        [182, 1],
      ],
      (out / 1.15) * 128,
    ),
    wash =
      out >= 1.3
        ? 0
        : straight(
            [
              [0, 1],
              [0.18, 0.75],
              [0.45, 0.22],
              [1, 0],
            ],
            out / 1.3,
          );
  return (
    under * (1 - dim * 0.5 * shown) + light * wash * 0.22 * shown * (1 - k)
  );
}
/** The one picture over the same pixel, drawn as WebGL blends it. */
function oneLayer(under: number, color: number, x: number, k: number) {
  const at = ((SIZE / 2) * SIZE + x) * 4,
    { alpha, tint } = veilAt(k, color, false);
  return (
    under * (1 - (pixels[at + 3] / 255) * alpha) +
    (pixels[at] / 255) * (tint & 255) * alpha
  );
}

describe("the veil an ultimate lays over the view", () => {
  it("is the dim and the wash it replaced, within a step of 255", () => {
    for (const k of [0.05, 0.12, 0.3, 0.5, 0.8, 0.97])
      for (const light of [0, 90, 255])
        for (const under of [0, 120, 255])
          for (let x = SIZE / 2; x < SIZE; x += 3) {
            // From the middle to the edge of the view, along its own row.
            const out =
              (Math.hypot(x + 0.5 - SIZE / 2, 0.5) / (SIZE / 2)) * 1.15;
            if (out > 1) continue;
            expect(
              Math.abs(
                oneLayer(under, light, x, k) - twoLayers(under, light, out, k),
              ),
              `${k} ${light} ${under} ${x}`,
            ).toBeLessThan(1);
          }
  });

  it("only dims for a shadow move, and more", () => {
    expect(veilAt(0.3, 0xffffff, true)).toEqual({ alpha: 0.75, tint: 0 });
    expect(veilAt(0.3, 0xffffff, false).alpha).toBe(0.5);
  });

  it("fades in and out", () => {
    expect(veilAt(0, 0xff8800, false).alpha).toBe(0);
    expect(veilAt(1, 0xff8800, false).alpha).toBe(0);
  });

  it("lays one picture over the view, whatever the zoom", () => {
    const image = Object.fromEntries(
        [
          "setScrollFactor",
          "setDepth",
          "setVisible",
          "setPosition",
          "setScale",
          "setTint",
          "setAlpha",
        ].map((name) => [name, vi.fn(() => image)]),
      ) as Record<string, ReturnType<typeof vi.fn>>,
      add = vi.fn(() => image),
      scene = {
        add: { image: add },
        cameras: { main: { width: 844, height: 390, zoom: 2 } },
        textures: { exists: () => true },
      },
      veil = new ScreenVeil(scene as never);
    veil.show(0.2, 0xff8800, false);
    veil.show(0.4, 0xff8800, false);
    expect(add).toHaveBeenCalledTimes(1);
    const [wide, high] = image.setScale.mock.lastCall as number[];
    expect(wide * SIZE * 2).toBeCloseTo(844 * 1.15);
    expect(high * SIZE * 2).toBeCloseTo(390 * 1.15);
  });

  it("is the dim and the wash apart where there is no WebGL to blend them", () => {
    const layers: Record<string, ReturnType<typeof vi.fn>>[] = [],
      keys: string[] = [],
      image = (_x: number, _y: number, key: string) => {
        const layer = Object.fromEntries(
          [
            "setScrollFactor",
            "setDepth",
            "setBlendMode",
            "setVisible",
            "setPosition",
            "setScale",
            "setTint",
            "setAlpha",
          ].map((name) => [name, vi.fn(() => layer)]),
        ) as Record<string, ReturnType<typeof vi.fn>>;
        keys.push(key);
        layers.push(layer);
        return layer;
      },
      veil = new ScreenVeil({
        add: { image },
        cameras: { main: { width: 844, height: 390, zoom: 1 } },
        textures: { exists: () => false },
      } as never);
    expect(keys).toEqual(["fx-veil-dim", "fx-glow"]);
    veil.show(0.3, 0xff8800, false);
    const strength = () =>
      layers.map((layer) => (layer.setAlpha.mock.lastCall as number[])[0]);
    expect(strength()[0]).toBeCloseTo(0.5);
    expect(strength()[1]).toBeCloseTo(0.22 * 0.7);
    // A shadow move: the lights go out instead.
    veil.show(0.3, 0xff8800, true);
    expect(strength()).toEqual([0.75, 0]);
  });
});
