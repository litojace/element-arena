/**
 * Night on Inkpurr's yard: what the Spire's floor 30 paints once over the
 * raid's stone (spire-court-art.ts, paintLanternSummitGrade). The yard's own
 * slate is gray-blue, and a tint alone left it gray: here the whole floor
 * turns violet and keeps its light, and its slabs show their wear: seams,
 * chipped corners and grain. Warnings are drawn live on top, so they keep
 * their colors.
 */
import { RULES } from "@arena/shared";
import type { Ctx } from "../raid-map-atlas";

const { width: W, height: H } = RULES;
/** The yard's slabs (scripts/court-blender/raid_lantern_yard/). */
const SLAB = { wide: 200, tall: 180 };

/** The same numbers every time: a floor is painted once and never changes. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

/** A worn seam from one slab's corner to the next: dark, its lower lip lit. */
function seam(
  c: Ctx,
  rnd: () => number,
  [x, y]: [number, number],
  [dx, dy]: [number, number],
) {
  const steps = 9,
    points = Array.from({ length: steps + 1 }, (_, i) => {
      const off = i % steps ? (rnd() - 0.5) * 3 : 0;
      return [
        x + (dx * i) / steps + (dy ? off : 0),
        y + (dy * i) / steps + (dx ? off : 0),
      ] as const;
    });
  for (const [shift, width, color] of [
    [1, 15, "rgba(20,12,48,0.16)"],
    [4, 2.5, "rgba(190,178,240,0.28)"],
    [0, 6, "rgba(18,10,44,0.58)"],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [i, [px, py]] of points.entries())
      if (i) c.lineTo(px + shift, py + shift);
      else c.moveTo(px + shift, py + shift);
    c.stroke();
  }
}

/** Moss where the slabs meet, in small round tufts lit from above. */
function moss(c: Ctx, rnd: () => number, x: number, y: number) {
  const across = rnd() < 0.5;
  for (let i = 0; i < 16; i++) {
    const out = (rnd() - 0.5) * 64,
      off = (rnd() - 0.5) * 9,
      px = x + (across ? out : off),
      py = y + (across ? off : out),
      r = 2 + rnd() * 3.4;
    for (const [lift, size, color] of [
      [0, r, "rgba(34,46,62,0.6)"],
      [1.2, r * 0.62, "rgba(104,134,126,0.55)"],
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(px, py - lift, size, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/** What the years left on the slabs: soft stains, chips at corners, grain. */
function wear(c: Ctx) {
  const rnd = rng(3001);
  c.globalCompositeOperation = "source-over";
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
  // Each slab a tone of its own, only ever darker: who stands on it still shows.
  for (let x = 0; x < W; x += SLAB.wide)
    for (let y = 0; y < H; y += SLAB.tall) {
      c.fillStyle = `rgba(20,12,52,${0.28 * rnd()})`;
      c.fillRect(x, y, SLAB.wide, SLAB.tall);
    }
  for (let x = 0; x <= W; x += SLAB.wide)
    for (let y = 0; y <= H; y += SLAB.tall) {
      if (x < W) seam(c, rnd, [x, y], [SLAB.wide, 0]);
      if (y < H) seam(c, rnd, [x, y], [0, SLAB.tall]);
      // Now and then a corner is chipped.
      if (rnd() < 0.55) {
        const size = 7 + rnd() * 10,
          right = rnd() < 0.5 ? 1 : -1,
          down = rnd() < 0.5 ? 1 : -1;
        c.fillStyle = "rgba(22,14,52,0.42)";
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + right * size, y);
        c.lineTo(x + right * size * 0.55, y + down * size * 0.4);
        c.lineTo(x, y + down * size * 0.9);
        c.fill();
      } else moss(c, rnd, x, y);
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
  wear(c);
}
