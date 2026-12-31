/**
 * The swell in a court's round ponds (Lily Marsh): a few small patches that
 * rise and sink in turn. They come from the layout's own pools, so a layout
 * without ponds has none. Each is cut round the lily pads and keeps off the
 * rim, which stays as painted: it is the hazard's edge.
 */
import type { Hazard } from "@arena/shared";
import type { CourtWater, Swell } from "./court-water";
import { paintSwellPatch } from "./swell-patch";

/** What floats on a pond (world px): the swell passes round it. */
export interface Afloat {
  x: number;
  y: number;
  rx: number;
  ry: number;
}
/** Where they rise, from a pond's middle, in its radii: neighbours in turn
 * are never neighbours in place. */
const PLACES = [
  [-0.28, -0.52],
  [0.3, 0.3],
  [-0.4, 0.12],
  [0.38, -0.3],
  [-0.12, 0.58],
  [0.04, -0.1],
] as const;
/** A patch and the swell's tile, in pond radii. */
const PATCH = { w: 1, h: 0.33 } as const,
  TILE = { w: 1.9, h: 0.62 } as const;
/** Seconds a patch is out, and round the whole pond. */
const LASTS = 5.2,
  EVERY = 12;
const STRONG = 0.75;
/** How far out a swell may reach, in pond radii. */
const REACH = 0.94;
/** The pond's own greens in the swell's blues. */
const TINT = "rgba(150,205,180,0.3)";

/** The water of a layout's ponds; undefined when it has none. */
export function pondSwell(
  pools: readonly Hazard[],
  afloatIn: (index: number) => readonly Afloat[],
): CourtWater | undefined {
  if (!pools.length) return undefined;
  const n = PLACES.length,
    radius = Math.max(...pools.map((p) => p.radius)),
    size = {
      w: Math.ceil(radius * PATCH.w),
      h: Math.ceil(radius * PATCH.h),
    };
  const place = (i: number) => {
    const pool = pools[Math.floor(i / n)]!,
      [u, v] = PLACES[i % n]!;
    return { pool, x: pool.x + u * pool.radius, y: pool.y + v * pool.radius };
  };
  return {
    frame: size,
    frames: pools.length * n,
    columns: 2,
    paint(c, i) {
      const { pool, x, y } = place(i);
      paintSwellPatch(c, {
        size,
        tile: { w: radius * TILE.w, h: radius * TILE.h },
        tint: TINT,
        id: i,
        cut(q) {
          q.save();
          q.translate(size.w / 2 - x, size.h / 2 - y);
          q.beginPath();
          for (const a of afloatIn(Math.floor(i / n))) {
            q.moveTo(a.x + a.rx, a.y);
            q.ellipse(a.x, a.y, a.rx, a.ry, 0, 0, Math.PI * 2);
          }
          q.fill();
          // Past the reach: everything outside that circle.
          q.beginPath();
          q.rect(x - size.w, y - size.h, size.w * 2, size.h * 2);
          q.arc(pool.x, pool.y, pool.radius * REACH, 0, Math.PI * 2, true);
          q.fill("evenodd");
          q.restore();
        },
      });
    },
    swells: Array.from({ length: pools.length * n }, (_, i): Swell => ({
      frame: i,
      ...place(i),
      every: EVERY,
      from: ((i % n) / n + Math.floor(i / n) / (n * 2)) * EVERY,
      lasts: LASTS,
      strong: STRONG,
    })),
  };
}
