/**
 * A garment cut's outline as points, for placing ornament by its edge in
 * any view (fashion-fits.ts cuts: M, L, H, V, Q and Z, absolute).
 */
export type Pt = { x: number; y: number };

/** The cut's outline as points, moved right by `bx` (the view's body x). */
export function cutPoints(d: string, bx: number): Pt[] {
  const pts: Pt[] = [];
  let cur: Pt = { x: 0, y: 0 };
  for (const [, cmd, args] of d.matchAll(/([MLQHVZ])([^MLQHVZ]*)/gi)) {
    const n = (args.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const c = cmd.toUpperCase();
    if (c === "M" || c === "L") cur = { x: n[0], y: n[1] };
    else if (c === "H") cur = { x: n[0], y: cur.y };
    else if (c === "V") cur = { x: cur.x, y: n[0] };
    else if (c === "Q") {
      const [qx, qy, x, y] = n;
      for (let i = 1; i < 6; i++) {
        const t = i / 6,
          u = 1 - t;
        pts.push({
          x: u * u * cur.x + 2 * u * t * qx + t * t * x,
          y: u * u * cur.y + 2 * u * t * qy + t * t * y,
        });
      }
      cur = { x, y };
    } else continue;
    pts.push(cur);
  }
  return pts.map((p) => ({ x: p.x + bx, y: p.y }));
}

/** The outline moved `d` inward at every corner (along the corner's bisector). */
export function inset(pts: Pt[], d: number): Pt[] {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[i],
      b = pts[(i + 1) % n];
    area += a.x * b.y - b.x * a.y;
  }
  const s = area > 0 ? 1 : -1;
  const normal = (a: Pt, b: Pt) => {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      l = Math.hypot(dx, dy) || 1;
    return { x: (-dy / l) * s, y: (dx / l) * s };
  };
  return pts.map((p, i) => {
    const n0 = normal(pts[(i - 1 + n) % n], p),
      n1 = normal(p, pts[(i + 1) % n]);
    const mx = n0.x + n1.x,
      my = n0.y + n1.y,
      l = Math.hypot(mx, my) || 1;
    const cos = Math.max(0.5, (mx / l) * n1.x + (my / l) * n1.y);
    return { x: p.x + (mx / l) * (d / cos), y: p.y + (my / l) * (d / cos) };
  });
}

/** Points every `step` along the closed outline, each with its direction `a`. */
export function along(pts: Pt[], step: number) {
  const out: (Pt & { a: number })[] = [];
  let carry = step / 2;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length];
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    for (let t = carry; t < l; t += step)
      out.push({
        x: a.x + ((b.x - a.x) * t) / l,
        y: a.y + ((b.y - a.y) * t) / l,
        a: ang,
      });
    carry = (((carry - l) % step) + step) % step;
  }
  return out;
}

/** Whether p lies inside the closed outline (even-odd). */
export function inside(pts: Pt[], p: Pt) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i],
      b = pts[j];
    if (
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
    )
      hit = !hit;
  }
  return hit;
}
