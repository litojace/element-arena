/**
 * Rooftop, painted (docs/lobby-dens.md, "Painted layers"): the night sky
 * over the city (owner, 8 Dec: paint every den's scenery like the
 * Clubhouse's). Deep blue overhead to a violet, then a warm city glow at
 * the horizon; the Milky Way's soft band across it; the moon's wide halo;
 * a few night clouds lit on their moon side. The skyline, its windows, the
 * moon, the twinkling stars, the plane and the shooting star stay drawn.
 */
import { ROOF_SKY } from "../dens/roof";
import type { DenPaint } from "../paint-kit";
import { blob, cumulus, fbm, hex, sky, texture, type Ctx } from "../scenery";

const MX = 1385,
  MY = 170;

function night(c: Ctx) {
  const { x, y, w, h } = ROOF_SKY;
  sky(c, x, y, w, h, [
    [0, "#0b0d24"],
    [0.55, "#1c1a45"],
    [0.8, "#3b2a63"],
    [0.93, "#7a4a78"],
    [1, "#c8706a"],
  ]);
  // The Milky Way: a soft band of light, dust lanes through it.
  texture(c, x, y, w, h * 0.8, 4, (tx, ty) => {
    const along = ty - y - (tx - x) * 0.18 - 40;
    const band = Math.exp(-((along / 110) ** 2));
    const dust = fbm(tx / 70, ty / 50, 51, 4);
    const lane = Math.max(0, fbm(tx / 40, ty / 25, 52, 3) - 0.55) * 2.4;
    const a = band * Math.max(0, dust - 0.3) * 150 * (1 - lane * 0.8);
    return [200, 196, 255, Math.min(150, a)];
  });
  // The moon's wide halo.
  blob(c, MX, MY, 300, 260, hex("#c9c4ff"), 0.22);
  // Night clouds, dark, lit on the moon's side.
  for (const [cx, cy, sz, seed] of [
    [180, 210, 22, 3],
    [760, 150, 16, 7],
    [1680, 236, 20, 11],
  ] as const)
    cumulus(c, cx, cy, sz, seed, {
      lit: hex("#8d86c4"),
      shade: hex("#4a4278"),
      belly: hex("#2e2a55"),
    });
  // The city's glow along the horizon.
  blob(c, 800, 430, 1300, 90, hex("#ff9a6a"), 0.3);
}

const ROOF: DenPaint = {
  sky: { ...ROOF_SKY, soft: true, paint: night },
};
export default ROOF;
