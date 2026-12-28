/**
 * The Ember Rain's pictures, for the terrace's atlas: the falling coal, the
 * tail of fire behind it, and the burn it leaves (its soot, and the heat in
 * its cracks). ember-rain.ts says when and where each one shows.
 */
import { TAU, rng, type AddPiece, type Ctx } from "./kit";

/** The burn's radius in its picture; a landing scales it to its circle. */
export const MARK_R = 40;

/** A lump of coal, its corners uneven. */
function lump(ctx: Ctx, size: number, seed: number) {
  const r = rng(seed);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = ((i + r() * 0.5) / 8) * TAU,
      d = size * (0.84 + r() * 0.26);
    ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.closePath();
}
/** Char on top, white-hot below where the air feeds it, split by the heat. */
function coal(ctx: Ctx) {
  let g = ctx.createRadialGradient(0, 2, 3, 0, 1, 15);
  g.addColorStop(0, "rgba(255,190,90,0.9)");
  g.addColorStop(0.5, "rgba(255,120,40,0.45)");
  g.addColorStop(1, "rgba(255,80,20,0)");
  ctx.fillStyle = g;
  ctx.fillRect(-16, -16, 32, 32);
  // The char shows on top and the fire below: no dark edge under it.
  lump(ctx, 7.8, 5);
  g = ctx.createLinearGradient(-1, -8, 1, 8);
  g.addColorStop(0, "#5a1c10");
  g.addColorStop(0.3, "#c4400f");
  g.addColorStop(0.58, "#ff9a30");
  g.addColorStop(1, "#fff6cc");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  // Its crust, in plates that the heat has split apart.
  for (const [x, y, s, seed] of [
    [-4.6, -4.2, 3.3, 2],
    [1.2, -5.6, 3.2, 8],
    [5.6, -2, 2.6, 13],
    [-0.6, -0.4, 2.2, 21],
    [-6, 1.6, 1.7, 5],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    lump(ctx, s, seed);
    ctx.fillStyle = "#35130d";
    ctx.fill();
    ctx.translate(-s * 0.2, -s * 0.25);
    lump(ctx, s * 0.5, seed);
    ctx.fillStyle = "rgba(150,96,78,0.5)";
    ctx.fill();
    ctx.restore();
  }
}
/** A tail of fire, widest at the coal and torn into tongues at its end. */
function tail(ctx: Ctx) {
  const tongue = (x: number, w: number, h: number, bend: number) => {
    ctx.moveTo(x - w, 0);
    ctx.bezierCurveTo(
      x - w,
      -h * 0.4,
      x - w * 0.2 + bend,
      -h * 0.6,
      x + bend,
      -h,
    );
    ctx.bezierCurveTo(x + w * 0.3 + bend, -h * 0.55, x + w, -h * 0.4, x + w, 0);
    ctx.bezierCurveTo(x + w, w * 0.9, x - w, w * 0.9, x - w, 0);
  };
  for (const [scale, foot, tip] of [
    [1, "rgba(226,66,18,0.75)", "rgba(200,40,12,0)"],
    [0.72, "rgba(255,132,36,0.9)", "rgba(255,96,24,0)"],
    [0.44, "rgba(255,226,140,1)", "rgba(255,190,80,0)"],
  ] as const) {
    const g = ctx.createLinearGradient(0, 4, 0, -96 * scale);
    g.addColorStop(0, foot);
    g.addColorStop(0.35, foot);
    g.addColorStop(1, tip);
    ctx.fillStyle = g;
    ctx.beginPath();
    tongue(0, 7.4 * scale, 98 * scale, 3 * scale);
    tongue(-3.6 * scale, 4 * scale, 62 * scale, -4 * scale);
    tongue(3.8 * scale, 3.8 * scale, 48 * scale, 5 * scale);
    ctx.fill();
  }
}
/** A crack in the stone: straight breaks, each narrower than the last. */
interface Crack {
  points: [number, number][];
  /** Its width where it starts; it runs out to nothing. */
  w: number;
}
/** The broken stone under the hit, the same in its soot and in its heat: each
 * crack opens at the heart and forks once on its way out. */
const BROKEN: Crack[] = (() => {
  const r = rng(61),
    found: Crack[] = [],
    SPOKES = 6;
  const run = (from: [number, number], a: number, steps: number, w: number) => {
    const points = [from];
    let [x, y] = from;
    for (let i = 0; i < steps; i++) {
      // Stone breaks in straight lines and sharp corners, left then right.
      const turn = (i % 2 ? 1 : -1) * (0.22 + r() * 0.4),
        len = 5 + r() * 4.5;
      x += Math.cos(a + turn) * len;
      y += Math.sin(a + turn) * len;
      points.push([x, y]);
    }
    found.push({ points, w });
    return points;
  };
  for (let i = 0; i < SPOKES; i++) {
    const a = ((i + r() * 0.55) / SPOKES) * TAU;
    const main = run([0, 0], a, i % 2 ? 3 : 4, 4.4);
    run(main[2], a + (i % 2 ? 0.95 : -0.95), 2, 1.7);
  }
  return found;
})();
/** Fill the cracks, `wide` of their width, moved by `dy`. */
function cracks(
  ctx: Ctx,
  wide: number,
  color: string | CanvasGradient,
  dy = 0,
) {
  ctx.fillStyle = color;
  for (const { points, w } of BROKEN) {
    const left: [number, number][] = [],
      right: [number, number][] = [];
    points.forEach(([x, y], i) => {
      const [px, py] = points[Math.max(0, i - 1)],
        [nx, ny] = points[Math.min(points.length - 1, i + 1)],
        a = Math.atan2(ny - py, nx - px) + Math.PI / 2,
        half = (w / 2) * wide * (1 - i / (points.length - 1));
      left.push([x + Math.cos(a) * half, y + Math.sin(a) * half + dy]);
      right.unshift([x - Math.cos(a) * half, y - Math.sin(a) * half + dy]);
    });
    ctx.beginPath();
    for (const [x, y] of [...left, ...right]) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }
}
/** Soot thrown out from the hit: a dark heart, smudges to its edge, crumbs of coal. */
function soot(ctx: Ctx) {
  const r = rng(47);
  ctx.scale(1, 0.8);
  const smudge = (x: number, y: number, size: number, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, `rgba(12,7,6,${alpha})`);
    g.addColorStop(0.55, `rgba(12,7,6,${alpha * 0.7})`);
    g.addColorStop(1, "rgba(12,7,6,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
  };
  smudge(0, 0, MARK_R * 0.8, 0.85);
  // Thrown further one way than another, thinning as it goes.
  const THROWN = 9;
  for (let i = 0; i < THROWN; i++) {
    const a = ((i + r() * 0.7) / THROWN) * TAU,
      reach = MARK_R * (0.5 + r() * 0.24);
    smudge(
      Math.cos(a) * reach,
      Math.sin(a) * reach,
      MARK_R * (0.17 + r() * 0.08),
      0.5,
    );
    smudge(
      Math.cos(a) * reach * 0.66,
      Math.sin(a) * reach * 0.66,
      MARK_R * 0.27,
      0.45,
    );
  }
  // The broken stone: dark gaps, the light on their far edges.
  cracks(ctx, 1.25, "rgba(178,132,108,0.34)", 0.9);
  cracks(ctx, 1.15, "rgba(5,3,3,0.9)");
  for (let i = 0; i < 11; i++) {
    const a = r() * TAU,
      d = MARK_R * (0.25 + r() * 0.5),
      s = 1.4 + r() * 1.6;
    ctx.save();
    ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
    ctx.fillStyle = "rgba(4,2,2,0.7)";
    ctx.beginPath();
    ctx.ellipse(s * 0.35, s * 0.5, s * 1.1, s * 0.8, 0, 0, TAU);
    ctx.fill();
    lump(ctx, s, i + 1);
    ctx.fillStyle = "#3b302c";
    ctx.fill();
    ctx.restore();
  }
}
/** The same burn's heat: its heart and the cracks out of it. */
function heat(ctx: Ctx) {
  ctx.scale(1, 0.8);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, MARK_R * 0.7);
  g.addColorStop(0, "rgba(255,196,96,0.85)");
  g.addColorStop(0.3, "rgba(255,112,34,0.5)");
  g.addColorStop(1, "rgba(220,50,10,0)");
  ctx.fillStyle = g;
  ctx.fillRect(-MARK_R, -MARK_R, MARK_R * 2, MARK_R * 2);
  // Hottest where the stone gapes, dying red toward the tips.
  const run = ctx.createRadialGradient(0, 0, 0, 0, 0, MARK_R * 0.66);
  run.addColorStop(0, "#fff0b4");
  run.addColorStop(0.35, "#ffb040");
  run.addColorStop(0.75, "#ee5716");
  run.addColorStop(1, "rgba(180,34,8,0.5)");
  cracks(ctx, 0.8, run);
}

/** The Ember Rain's pieces. */
export function emberPieces(piece: AddPiece) {
  const centred = (
    name: string,
    w: number,
    h: number,
    foot: number,
    draw: (ctx: Ctx) => void,
  ) =>
    piece(name, w, h, 0.5, foot, (ctx, k) => {
      ctx.scale(k, k);
      ctx.translate(w / 2, h * foot);
      draw(ctx);
    });
  centred("ember", 32, 32, 0.5, coal);
  centred("ember-tail", 32, 112, 0.9, tail);
  centred("ember-mark", 84, 68, 0.5, soot);
  centred("ember-mark-hot", 84, 68, 0.5, heat);
}
