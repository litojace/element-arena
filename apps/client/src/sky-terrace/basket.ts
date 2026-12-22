/** The fire basket: flat iron straps rising from a ring, past the rim, into claws. */
import { TAU, type Ctx } from "./kit";
import type { Rim } from "./iron";

type Point = [number, number];
/** The ring the straps are riveted to. */
export interface Ring {
  y: number;
  w: number;
}
const STRAPS = 10;
/** Where each strap stands round the basket: a quarter turn is the front. */
const course = Array.from(
  { length: STRAPS },
  (_, i) => ((i + 0.5) / STRAPS) * TAU,
);

/** Points along a bent strap: up the basket's belly, over the rim, out. */
function strapLine(rim: Rim, ring: Ring, a: number) {
  const at = (rx: number, ry: number, y: number): Point => [
    Math.cos(a) * rx,
    y + Math.sin(a) * ry,
  ];
  const bend = (p: Point, q: Point, s: Point, n: number) =>
    Array.from({ length: n + 1 }, (_, i): Point => {
      const t = i / n,
        u = 1 - t;
      return [
        u * u * p[0] + 2 * u * t * q[0] + t * t * s[0],
        u * u * p[1] + 2 * u * t * q[1] + t * t * s[1],
      ];
    });
  const lip = at(rim.rx + 0.5, rim.ry + 0.5, rim.y + 1);
  const claw = bend(
    lip,
    at(rim.rx - 1, rim.ry - 1, rim.y - 8),
    at(rim.rx + 6, rim.ry + 2.5, rim.y - 13),
    10,
  );
  const belly = bend(
    at(ring.w, ring.w * 0.3, ring.y),
    at(rim.rx + 1, rim.ry + 1, rim.y + 14),
    lip,
    12,
  );
  return [...belly, ...claw.slice(1)];
}
/** A band along a line, `wide` at its foot, narrowing to a point over its last part. */
function band(ctx: Ctx, line: Point[], wide: number, claw: number) {
  const left: Point[] = [],
    right: Point[] = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      toTip = line.length - 1 - i,
      w = (wide / 2) * Math.min(1, 0.12 + toTip / claw),
      nx = (-(b[1] - a[1]) / d) * w,
      ny = ((b[0] - a[0]) / d) * w;
    left.push([p[0] + nx, p[1] + ny]);
    right.push([p[0] - nx, p[1] - ny]);
  });
  ctx.beginPath();
  [...left, ...right.reverse()].forEach(([x, y], i) =>
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y),
  );
  ctx.closePath();
}

/** The straps on one side of the basket. */
export function straps(
  ctx: Ctx,
  rim: Rim,
  ring: Ring,
  side: "back" | "front",
  hot: boolean,
) {
  ctx.save();
  ctx.lineJoin = "round";
  for (const a of course) {
    if (Math.sin(a) > 0 !== (side === "front")) continue;
    const line = strapLine(rim, ring, a);
    band(ctx, line, 5.4, 9);
    ctx.fillStyle = "#0d0b0e";
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#0d0b0e";
    ctx.stroke();
    // Its face: the light's side brighter; by fire, a back strap faces the
    // flames and glows, a front one stands dark against them.
    const lit = Math.cos(a) < 0.1;
    band(ctx, line, 4, 9);
    ctx.fillStyle =
      side === "back"
        ? hot
          ? "#8f4a26"
          : "#3a383e"
        : hot
          ? "#3b2a28"
          : lit
            ? "#69676e"
            : "#403e45";
    ctx.fill();
    // One worn edge.
    ctx.save();
    ctx.clip();
    ctx.translate(-1.3, -0.2);
    ctx.beginPath();
    line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = hot
      ? side === "back"
        ? "rgba(255,190,110,0.9)"
        : "rgba(255,140,60,0.75)"
      : lit
        ? "rgba(226,224,230,0.6)"
        : "rgba(226,224,230,0.22)";
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
/** What shows between the straps: the coals' dark, or their glow. */
export function basketDepth(ctx: Ctx, rim: Rim, ring: Ring, hot: boolean) {
  ctx.beginPath();
  ctx.moveTo(-rim.rx + 1, rim.y);
  ctx.quadraticCurveTo(-rim.rx, rim.y + 14, -ring.w, ring.y);
  ctx.ellipse(0, ring.y, ring.w, ring.w * 0.3, 0, Math.PI, 0, true);
  ctx.quadraticCurveTo(rim.rx, rim.y + 14, rim.rx - 1, rim.y);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, rim.y, 0, ring.y + 4);
  g.addColorStop(0, hot ? "#ffb23f" : "#1d1817");
  g.addColorStop(0.6, hot ? "#e2520f" : "#120e0e");
  g.addColorStop(1, hot ? "#5e1607" : "#080606");
  ctx.fillStyle = g;
  ctx.fill();
}
