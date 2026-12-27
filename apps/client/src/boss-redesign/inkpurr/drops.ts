// The ink that runs off Inkpurr, picture by picture (runs.ts times them):
// a bead on its neck, the drop it lets go, its splash, and the spot it leaves.
import { alpha, lerp, smooth, tone } from "../kit/color";
import { dot, inside, ribbon, type Ctx, type Node } from "../kit/brush";
import type { PieceSpec } from "../kit/atlas";
import { boundsOf, lightEdges, pour } from "./liquid";
import type { Materials } from "./palette";
import { HANGS, LETS_GO, RECOILS, SPLASHES } from "./runs";

/** A full bead's radius: about five pixels across on the smallest phone. */
const BEAD = 7.6;
/** Its root goes on this far up inside him. */
const ROOT = 7;
const NODES = 40;

/** A bead of ink `length` below its root, on a neck this thin (0: none). */
function paintBead(
  ctx: Ctx,
  length: number,
  r: number,
  neck: number,
  m: Materials,
) {
  const top = neck ? -ROOT : length - r * 2.2,
    bottom = length + r;
  const nodes: Node[] = Array.from({ length: NODES }, (_, i) => {
    // Closer together at the round end.
    const y = lerp(top, bottom, Math.sin(((i / (NODES - 1)) * Math.PI) / 2)),
      under = y > length,
      bead = under
        ? Math.sqrt(Math.max(0, r * r - (y - length) ** 2))
        : r * Math.max(0, 1 - ((length - y) / (r * 2.2)) ** 1.35),
      held = neck && !under ? neck + r * 0.9 * Math.exp(-(y + ROOT) / 5) : 0;
    return { x: 0, y, w: Math.max(0.3, bead, held) };
  });
  const shape = ribbon(nodes),
    b = { ...boundsOf(nodes), x0: -r, x1: r };
  pour(ctx, shape, b, m);
  inside(ctx, shape, () =>
    dot(ctx, r * 0.1, length + r * 0.35, r * 0.75, r * 0.6, tone(m.ink, 0.86)),
  );
  lightEdges(ctx, shape, b, m, 1.25);
  dot(
    ctx,
    -r * 0.34,
    length - r * 0.25,
    r * 0.2,
    r * 0.38,
    alpha(m.gloss, 0.95),
    0.35,
  );
}
/** How it hangs, from its first swell, 0, until it lets go, 1. */
function paintHang(ctx: Ctx, k: number, m: Materials) {
  const r = BEAD * lerp(0.42, 1, smooth(0, 0.6, k)),
    pull = smooth(0.4, 1.05, k);
  paintBead(ctx, lerp(r * 0.2, LETS_GO, pull), r, lerp(r * 0.7, 1, pull), m);
}
/** A drop landing: a crown of beads thrown up, and rings running out. */
function paintSplash(ctx: Ctx, k: number, m: Materials) {
  for (const late of [0.3, 0]) {
    const t = (k - late) / (1 - late);
    if (t < 0) continue;
    const rx = 6 + 21 * t;
    for (const [color, width] of [
      [alpha(m.dark, 0.7 * (1 - t)), 4.6],
      [alpha(late ? m.flow : m.bright, 1 - t * 0.75), 2.6 - 1.2 * t],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, rx * 0.32, 0, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  const up = 4 * k * (1 - k);
  for (const [out, high, r] of [
    [-1, 0.7, 2.9],
    [-0.42, 1, 3.4],
    [0.36, 0.86, 2.7],
    [1, 0.62, 3.1],
  ]) {
    const x = out * (5 + 13 * k),
      y = -3 - 17 * high * up,
      s = r * (1 - 0.45 * k);
    dot(ctx, x, y, s + 1.5, s * 1.15 + 1.5, m.line);
    dot(ctx, x, y, s, s * 1.15, tone(m.ink, 0.7));
    dot(ctx, x - s * 0.3, y - s * 0.35, s * 0.36, s * 0.42, m.gloss);
  }
}
function paintSpot(ctx: Ctx, m: Materials) {
  dot(ctx, 0, 0, 11, 3.6, tone(m.ink, 0.34));
  dot(ctx, 13.5, 1.6, 2.6, 1.2, tone(m.ink, 0.34));
  dot(ctx, -1.5, -0.7, 6.5, 1.5, alpha(m.flow, 0.75));
}

/** Every picture of it. */
export function dropPieces(q: number, m: Materials): PieceSpec[] {
  const outline = { color: m.line, width: 1.8 };
  const one = (
    name: string,
    box: PieceSpec["box"],
    paint: PieceSpec["paint"],
    more: Partial<PieceSpec> = {},
  ): PieceSpec => ({ name, box, q, paint, outline, ...more });
  // It grows out of his hem: no line across its root.
  const rooted = { fades: [-6, 0, 6].map((x) => ({ x, y: -ROOT, r: 7 })) };
  return [
    ...Array.from({ length: HANGS }, (_, i) =>
      one(
        `run_${i}`,
        [-14, -14, 14, 34],
        (c) => paintHang(c, i / (HANGS - 1), m),
        rooted,
      ),
    ),
    ...Array.from({ length: RECOILS }, (_, i) =>
      one(
        `recoil_${i}`,
        [-14, -14, 14, 24],
        (c) => paintBead(c, [9, 3][i], 3, 1.2, m),
        rooted,
      ),
    ),
    one("drop", [-14, -24, 14, 14], (c) => paintBead(c, 0, BEAD, 0, m)),
    ...Array.from({ length: SPLASHES }, (_, i) =>
      one(
        `splash_${i}`,
        [-34, -32, 34, 16],
        (c) => paintSplash(c, (i + 0.5) / SPLASHES, m),
        { outline: undefined },
      ),
    ),
    one("spot", [-18, -9, 22, 9], (c) => paintSpot(c, m), {
      outline: { color: m.line, width: 1.3 },
    }),
  ];
}
