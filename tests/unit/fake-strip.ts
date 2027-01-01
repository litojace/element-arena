import { STRIP_PAIRS } from "../../apps/client/src/battle/fx-strips";
import type { Placed } from "./fake-image";

/**
 * A stand-in for the strips the effects engine bends pictures into
 * (battle/fx-strips.ts). `place` is told of each as it is shown: its outline,
 * and the colors its fire was given, as for a picture of fire.
 */
export function fakeStrip(place: (placed: Placed) => void): any {
  const now = { texture: "", frame: "", alpha: 1 },
    show = () => {
      const { vertices: v } = strip,
        side = (from: number) =>
          Array.from({ length: STRIP_PAIRS }, (_, i) => ({
            x: v[i * 4 + from],
            y: v[i * 4 + from + 1],
          })),
        [, , ...colors] = now.texture.split("-");
      place({
        ...{ ...now, x: v[0], y: v[1], depth: strip.depth },
        corners: [...side(0), ...side(2).reverse()],
        colors: colors.map((c) => parseInt(c, 16)),
      });
    };
  const strip = {
    depth: 0,
    dirty: true,
    frame: { u0: 0, v0: 0, u1: 1, v1: 1 },
    vertices: new Float32Array(STRIP_PAIRS * 4),
    uv: new Float32Array(STRIP_PAIRS * 4),
    alphas: new Float32Array(STRIP_PAIRS * 2),
    setTexture: (texture: string, frame: string) => (
      Object.assign(now, { texture, frame }),
      strip
    ),
    setAlpha: (alpha: number) => (Object.assign(now, { alpha }), strip),
    setTintFill: () => strip,
    setDepth: (depth: number) => (Object.assign(strip, { depth }), strip),
    setVisible: (visible: boolean) => {
      if (visible) show();
      return strip;
    },
    destroy: () => undefined,
  };
  return strip;
}
