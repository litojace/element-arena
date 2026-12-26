import { hash, type G } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { outTo, torn } from "./shapes";

/** Something thin that settled on the floor, in patches with floor between. */

/** The ground it settled on: all round (0, 0), or a cone from there. */
export interface Ground {
  r: number;
  angle: number;
  /** How far to either side of `angle` (radians); 0 is all round. */
  spread: number;
}
/** One patch: its outline, and how far out it lies (0 to 1). */
export interface Patch {
  outline: Pt[];
  far: number;
}
/** Swept out along the way it came: this much longer, and narrower. */
const SWEPT = { along: 1.3, across: 0.75 };
/**
 * `count` patches on `ground`, inside it: large and close together where it
 * came from, small and far apart where it ran out. `scale` them for flecks.
 */
export function patchesOn(
  { r, angle, spread }: Ground,
  seed: number,
  count: number,
  scale = 1,
): Patch[] {
  const wide = spread || Math.PI;
  return Array.from({ length: count }, (_, i) => {
    const far = (i + 0.5 + 0.6 * (hash(seed + i * 3) - 0.5)) / count,
      out = r * (0.08 + 0.84 * far),
      // No larger than what is left of the ground on any side of it.
      size = Math.min(
        scale * r * (0.115 - 0.06 * far) * (0.75 + 0.5 * hash(seed + i * 7)),
        0.6 * out * Math.sin(Math.min(wide, Math.PI / 2)),
        (r - out) / SWEPT.along,
      ),
      room = wide - (spread ? Math.asin(size / out) : 0),
      // Side to side in golden steps, so no two in a row lie together.
      way = angle + room * (2 * ((i * 0.618 + hash(seed)) % 1) - 1),
      at = outTo(0, 0, out, way),
      cos = Math.cos(way),
      sin = Math.sin(way);
    return {
      far,
      outline: torn(size, seed + i * 11, 0.6, 16).map((p) => {
        const along = p.x * SWEPT.along,
          across = p.y * SWEPT.across;
        return {
          x: at.x + along * cos - across * sin,
          y: at.y + along * sin + across * cos,
        };
      }),
    };
  });
}

/** Lays them: pale on top, with their own thickness in the shade below. */
export function drawPatches(
  g: G,
  patches: Patch[],
  { pale, shade }: { pale: number; shade: number },
  alpha: number,
) {
  g.fillStyle(shade, 0.22 * alpha);
  for (const { outline } of patches)
    g.fillPoints(
      outline.map((p) => ({ x: p.x, y: p.y + 1.6 })),
      true,
    );
  for (const { outline, far } of patches)
    g.fillStyle(pale, (0.44 - 0.16 * far) * alpha).fillPoints(outline, true);
}
