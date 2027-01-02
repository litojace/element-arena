/**
 * The Dojo's strip of garden (dojo.ts), between its fence and its deck:
 * raked gravel, moss, clipped azaleas and a few old stones, lit from the
 * east.
 */
import { blob, clamp01, fbm, mix, texture, type Ctx } from "./brush";
import { PROM } from "./promenade-palette";

/** The Atrium's light over the roofs: a bloom round its dome, faint rays. */
export function eastGlow(c: Ctx, w: number, h: number) {
  const cx = 800,
    cy = 330;
  texture(c, 0, 0, w, h, 4, (x, y) => {
    const far = Math.hypot((x - cx) / 720, (y - cy) / 330);
    const turn = Math.atan2(y - cy, x - cx);
    const ray = clamp01(fbm(turn * 5.5 + 20, 3, 141, 2) * 2 - 0.72);
    // (Up into the sky: none falls back over the roof.)
    const up = clamp01((cy - y) / 60);
    const a = clamp01(1 - far) ** 1.7 * (0.5 + ray * up * 0.5);
    return [
      ...mix(PROM.goldLit, PROM.white, clamp01(1.25 - far * 1.4)),
      255 * clamp01(a),
    ];
  });
  blob(c, cx, cy, 330, 190, PROM.white, 0.5);
}
