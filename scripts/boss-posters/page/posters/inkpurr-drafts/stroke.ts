// One stroke of a wet brush: solid where it is loaded, dry and split into its
// hairs where it runs out.
type Pen = CanvasRenderingContext2D;
export interface Knot {
  x: number;
  y: number;
  /** Half its width there. */
  r: number;
}
const HAIRS = 90;
/** The stretches of it that shine. */
const WET = [
  [0.05, 0.2],
  [0.23, 0.27],
  [0.36, 0.42],
  [0.47, 0.6],
  [0.62, 0.66],
] as const;
const chance = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
/** Smoothly through the knots, `steps` to a stretch, with the way across it. */
export function along(knots: readonly Knot[], steps = 40) {
  const at = (i: number) => knots[Math.max(0, Math.min(knots.length - 1, i))],
    spots: Knot[] = [];
  for (let i = 0; i < knots.length - 1; i++)
    for (let s = 0; s < steps; s++) {
      const t = s / steps,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
        of = (k: keyof Knot) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      spots.push({ x: of("x"), y: of("y"), r: of("r") });
    }
  return spots.map((spot, i) => {
    const before = spots[Math.max(0, i - 1)],
      after = spots[Math.min(spots.length - 1, i + 1)],
      far = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    return {
      ...spot,
      across: [
        -(after.y - before.y) / far,
        (after.x - before.x) / far,
      ] as const,
    };
  });
}
type Spots = ReturnType<typeof along>;
/** From share `from` to share `to` of the stroke; from `dries` on its hairs lift off one by one. */
export function paintStroke(
  c: Pen,
  spots: Spots,
  { from = 0, to = 1, dries = 0.8 },
) {
  const [start, end] = [from, to].map((k) =>
      Math.round(k * (spots.length - 1)),
    ),
    line = (side: number, first: number, last: number) => {
      c.beginPath();
      for (let i = first; i <= last; i++) {
        const { x, y, r, across } = spots[i],
          far = side * r * (0.96 + 0.04 * Math.sin(i * 0.21 + side * 5));
        c.lineTo(x + across[0] * far, y + across[1] * far);
      }
      c.stroke();
    };
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  const wide = Math.max(...spots.map((s) => s.r));
  for (let h = 0; h < HAIRS; h++) {
    const side = ((h + 0.5) / HAIRS) * 2 - 1,
      lifts = dries + (1 - dries) * (0.15 + 0.85 * chance(h + 3)),
      last = Math.min(end, Math.round(lifts * (spots.length - 1))),
      tone = chance(h * 3 + 1);
    if (last <= start) continue;
    c.lineWidth = ((wide * 2) / HAIRS) * 1.9;
    c.strokeStyle =
      Math.abs(side) > 0.93
        ? "#0a0620"
        : tone < 0.62
          ? "#150b38"
          : tone < 0.9
            ? "#1f1150"
            : "#33207f";
    line(side, start, last);
  }
  // The wet on it: long lights on its upper side, broken where it turns.
  for (const [side, w, color, alpha] of [
    [-0.5, 0.075, "#7d62dc", 0.7],
    [-0.6, 0.03, "#e9e2ff", 0.85],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide * w;
    c.globalAlpha = alpha;
    for (const [a, b] of WET) {
      const first = Math.max(start, Math.round(a * (spots.length - 1))),
        last = Math.min(end, Math.round(b * (spots.length - 1)));
      if (last > first) line(side, first, last);
    }
  }
  c.restore();
}
/** What it flicks off as it turns: drops beside it, small ones further out. */
export function splatter(c: Pen, spots: Spots, from: number, to: number) {
  c.save();
  c.fillStyle = "#150b38";
  for (let i = 0; i < 46; i++) {
    const k = from + (to - from) * chance(i + 11),
      { x, y, r, across } = spots[Math.round(k * (spots.length - 1))],
      // Off the outside of the turn.
      out = -r * (1.15 + 1.1 * chance(i + 31) ** 2),
      size = r * (0.03 + 0.11 * chance(i + 53) ** 3);
    c.beginPath();
    c.ellipse(
      x + across[0] * out,
      y + across[1] * out,
      size * 1.5,
      size,
      Math.atan2(across[1], across[0]),
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.restore();
}
