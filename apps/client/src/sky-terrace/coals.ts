/**
 * A brazier's coals: lumps heaped in its mouth, back to front. Cold they are
 * charred, with a little light on top; hot, the same lumps lie on a bed of
 * heat that shows in the gaps between them, under a skin of ash.
 */
import { TAU, ellipsePath, rng, type Ctx } from "./kit";

/** The opening the coals lie in. */
export interface Mouth {
  y: number;
  rx: number;
  ry: number;
}
interface Lump {
  x: number;
  y: number;
  s: number;
  /** Its corners, as shares of its size. */
  corners: [number, number][];
}

/** The heap: rows from the back, higher in the middle, each lump its own shape. */
export function heap(mouth: Mouth, seed: number): Lump[] {
  const r = rng(seed);
  const found: Lump[] = [];
  const ROWS = 5;
  for (let row = 0; row < ROWS; row++) {
    const v = -0.66 + (row / (ROWS - 1)) * 1.44;
    const half = mouth.rx * Math.sqrt(1 - v * v) * 0.94;
    const n = Math.max(3, Math.round((half * 2) / 6.8));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * 2 - 1;
      const sides = 6;
      found.push({
        x: u * half + (r() - 0.5) * 2.4,
        y:
          mouth.y +
          v * mouth.ry -
          3.6 * (1 - u * u) * (1 - v * v) +
          (r() - 0.5) * 1.2,
        s: 3.7 + r() * 1.1,
        corners: Array.from({ length: sides }, (_, k) => {
          const a = ((k + r() * 0.6) / sides) * TAU,
            d = 0.82 + r() * 0.3;
          return [Math.cos(a) * d, Math.sin(a) * d * 0.78];
        }),
      });
    }
  }
  return found;
}
function lumpPath(ctx: Ctx, l: Lump, grow: number, dx = 0, dy = 0) {
  ctx.beginPath();
  l.corners.forEach(([x, y], i) => {
    const px = l.x + dx + x * l.s * grow,
      py = l.y + dy + y * l.s * grow;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  });
  ctx.closePath();
}

/** Draw the heap in its mouth. */
export function coalBed(ctx: Ctx, mouth: Mouth, seed: number, hot: boolean) {
  ctx.save();
  ellipsePath(ctx, 0, mouth.y, mouth.rx, mouth.ry);
  ctx.clip();
  bed(ctx, mouth, hot);
  lumps(ctx, mouth, heap(mouth, seed), hot);
  walls(ctx, mouth, hot);
  ctx.restore();
}
/** Only the nearest burning lumps, drawn over the fire's foot: it rises from
 * among the coals. */
export function nearCoals(ctx: Ctx, mouth: Mouth, seed: number) {
  ctx.save();
  ellipsePath(ctx, 0, mouth.y, mouth.rx, mouth.ry);
  ctx.clip();
  const near = heap(mouth, seed).filter((l) => l.y > mouth.y + mouth.ry * 0.36);
  lumps(ctx, mouth, near, true);
  ctx.restore();
}
/** What lies under the coals. */
function bed(ctx: Ctx, mouth: Mouth, hot: boolean) {
  const under = ctx.createRadialGradient(0, mouth.y, 1, 0, mouth.y, mouth.rx);
  for (const [at, color] of hot
    ? ([
        [0, "#fff3b8"],
        [0.35, "#ffb53e"],
        [0.75, "#f0641a"],
        [1, "#a82c0c"],
      ] as const)
    : ([
        [0, "#14100f"],
        [1, "#080606"],
      ] as const))
    under.addColorStop(at, color);
  ctx.fillStyle = under;
  ctx.fillRect(-mouth.rx, mouth.y - mouth.ry, mouth.rx * 2, mouth.ry * 2);
}
function lumps(ctx: Ctx, mouth: Mouth, heaped: Lump[], hot: boolean) {
  for (const l of heaped) {
    const far = Math.hypot(l.x / mouth.rx, (l.y - mouth.y) / mouth.ry);
    if (hot) {
      // Lit from below: its foot burns, its top is char under ash.
      const g = ctx.createLinearGradient(
        0,
        l.y - l.s * 0.8,
        0,
        l.y + l.s * 0.8,
      );
      g.addColorStop(0, far < 0.6 ? "#6b2a16" : "#3c1a12");
      g.addColorStop(0.5, far < 0.6 ? "#c2410f" : "#7a240c");
      g.addColorStop(1, far < 0.6 ? "#ffb347" : "#ef6d1d");
      lumpPath(ctx, l, 0.84);
      ctx.fillStyle = g;
      ctx.fill();
      lumpPath(ctx, l, 0.42, -0.5, -l.s * 0.3);
      ctx.fillStyle = "rgba(196,176,164,0.5)";
      ctx.fill();
    } else {
      lumpPath(ctx, l, 1, 0.5, 0.9);
      ctx.fillStyle = "#070505";
      ctx.fill();
      const g = ctx.createLinearGradient(
        l.x - l.s,
        l.y - l.s,
        l.x + l.s,
        l.y + l.s,
      );
      g.addColorStop(0, "#6a625e");
      g.addColorStop(0.45, "#38322f");
      g.addColorStop(1, "#1a1615");
      lumpPath(ctx, l, 0.92);
      ctx.fillStyle = g;
      ctx.fill();
      lumpPath(ctx, l, 0.4, -l.s * 0.2, -l.s * 0.28);
      ctx.fillStyle = "rgba(214,206,200,0.24)";
      ctx.fill();
    }
  }
}
/** The far wall over the coals: in its own shade, or lit by them. */
function walls(ctx: Ctx, mouth: Mouth, hot: boolean) {
  const shade = ctx.createLinearGradient(
    0,
    mouth.y - mouth.ry,
    0,
    mouth.y + mouth.ry,
  );
  shade.addColorStop(0, hot ? "rgba(255,170,80,0.35)" : "rgba(0,0,0,0.5)");
  shade.addColorStop(0.3, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(-mouth.rx, mouth.y - mouth.ry, mouth.rx * 2, mouth.ry * 2);
}
