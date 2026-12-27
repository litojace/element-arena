// Furious, the wool along his back stands on end: long locks in a crest from
// the neck to the rump, and shorter rows down each side of it.
import type { Ctx } from "../kit/brush";
import { paintLock, paintLockRim, type Lock } from "../kit/lock";
import { unit, vec, type Vec, type View } from "../kit/view";
import { lightOf, type Coat } from "./coat";
import type { Materials } from "./palette";

/** How far round from the spine (radians), how long, how wide. */
const ROWS = [
  { round: 0, length: 56, width: 23, count: 6 },
  { round: 0.62, length: 48, width: 22, count: 5 },
  { round: -0.62, length: 48, width: 22, count: 5 },
  { round: 1.15, length: 42, width: 20, count: 4 },
  { round: -1.15, length: 42, width: 20, count: 4 },
];
/** Along the coat (1 its front end, −1 the rump): from where the horns leave it clear. */
const ALONG = [0.46, -0.86];

interface Hackle {
  root: Vec;
  grows: Vec;
  n: Vec;
  length: number;
  width: number;
}
function layHackles({ center, size }: Coat): Hackle[] {
  return ROWS.flatMap(({ round, length, width, count }, row) =>
    Array.from({ length: count }, (_, i) => {
      const z =
          ALONG[0] +
          ((ALONG[1] - ALONG[0]) * (i + (row % 2) * 0.4)) / (count - 0.6),
        ring = Math.sqrt(Math.max(0.08, 1 - z * z)),
        x = Math.sin(round) * ring,
        y = Math.cos(round) * ring;
      return {
        root: vec(
          center.x + x * size.x * 0.96,
          center.y + y * size.y * 0.96,
          center.z + z * size.z,
        ),
        n: unit(vec(x / size.x, y / size.y, z / size.z)),
        // Up and out of the coat, swept back a little.
        grows: unit(vec(x * 0.95, y + 0.35, z * 0.35 - 0.42)),
        length: length * (i % 2 ? 0.86 : 1.08),
        width,
      };
    }),
  );
}

/** The hackles on the far side of the coat, or those on ours. */
export function paintHackles(
  ctx: Ctx,
  view: View,
  coat: Coat,
  m: Materials,
  far: boolean,
) {
  const locks = layHackles(coat)
    .filter(({ n }) => view.turn(n).z < 0 === far)
    .map((h) => ({ h, at: view.at(h.root), way: view.turn(h.grows) }))
    .sort((a, b) => a.at.z - b.at.z)
    .map(({ h, at, way }, i): Lock => {
      const angle = Math.atan2(-way.y, way.x);
      return {
        // Its root is in the coat, not on it.
        at: { x: at.x - Math.cos(angle) * 9, y: at.y - Math.sin(angle) * 9 },
        angle,
        length: h.length * (0.55 + 0.45 * Math.hypot(way.x, way.y)),
        width: h.width,
        curl: (way.x < 0 ? -1 : 1) * (i % 3 ? 0.2 : 0.08),
        light: Math.min(0.92, lightOf(view, h.n) + 0.1),
        strands: 2,
      };
    });
  for (const lock of locks) paintLockRim(ctx, lock, m.line, 2.3);
  for (const lock of locks) paintLock(ctx, lock, m.fleece, m.shade);
}
