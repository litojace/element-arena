/**
 * Night on Inkpurr's yard: what the Spire's floor 30 paints once over the
 * raid's stone (spire-court-art.ts, paintLanternSummitGrade). The yard's own
 * slate is gray-blue, and a tint alone left it gray: here the whole floor
 * turns violet and keeps its light, with a few stains and some grain. The
 * slabs and their seams are the yard's own picture: no grid is laid over
 * them. Warnings are drawn live on top, so they keep their colors.
 */
import { RULES } from "@arena/shared";
import { rng } from "../lagoon/brush";
import type { Ctx } from "../raid-map-atlas";

const { width: W, height: H } = RULES;

/** What the years left on the slabs: soft stains and grain. */
function wear(c: Ctx) {
  const rnd = rng(3001);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W,
      y = rnd() * H,
      r = 40 + rnd() * 80,
      color = rnd() < 0.5 ? "24,16,58" : "168,156,226",
      g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${color},0.15)`);
    g.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 5200; i++) {
    c.fillStyle =
      rnd() < 0.55 ? "rgba(18,12,46,0.3)" : "rgba(206,198,246,0.24)";
    const size = 1.2 + rnd() * 2;
    c.fillRect(rnd() * W, rnd() * H, size, size);
  }
}

export function violetNight(c: Ctx) {
  c.globalCompositeOperation = "color";
  c.fillStyle = "rgba(100,84,166,0.74)";
  c.fillRect(0, 0, W, H);
  // The night's own shade, even over every slab.
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "rgba(20,12,52,0.14)";
  c.fillRect(0, 0, W, H);
  wear(c);
}
