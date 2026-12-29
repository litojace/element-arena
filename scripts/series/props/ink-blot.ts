/**
 * The ink on the branch: a stain that runs along the bark, then a wet blot
 * with runs, a thin cool light along its upper edge, and now and then a drop
 * that stretches before it falls. Drawn in frame pixels, near the lens.
 */
import { shadopusRedesign } from "../../../apps/client/src/champion-redesign/shadopus";
import { mixHex } from "../../../apps/client/src/champion-markings";
import { clamp, ease } from "../engine/time";

const { light, mid, accent } = shadopusRedesign.palette!;
/** The sky's light on what is wet. */
const WET = "#cfe0ff";

export interface Blot {
  x: number;
  y: number;
  /** The eye's half width: everything is measured by it. */
  eye: number;
  /** How the branch it is on rises to the right, in radians. */
  bark: number;
}
export interface Soaking {
  /** From when the bark is stained; the blot comes a moment after. */
  soaks: number;
  /** When a drop lets go, and of which run. */
  drops: readonly { run: number; at: number }[];
}

/** The runs down the bark, by the eye: where, how long, how wide. */
const RUNS = [
  [-1.5, 1.6, 0.16],
  [-0.5, 2.1, 0.2],
  [0.7, 1.8, 0.15],
  [1.6, 1.4, 0.13],
] as const;
/** A drop swells and stretches for so long before it lets go; the run it hung
 *  from draws back in so long. */
const SWELLS_S = 1.1,
  DRAWS_BACK_S = 0.35;
/** Frame pixels in a second, each second. */
const FALLS = 3400;

const drawnIn = (c: CanvasRenderingContext2D, draw: () => void) => {
  c.save();
  draw();
  c.restore();
};
/** How far the blot's edge is from its middle that way, by the eye. */
const edgeAt = (a: number): readonly [number, number] => {
  const r = 1.7 + 0.14 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7);
  return [Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.82];
};
function edge(
  c: CanvasRenderingContext2D,
  from: number,
  to: number,
  size: number,
) {
  const N = 160;
  c.beginPath();
  for (let i = 0; i <= N; i++) {
    const [x, y] = edgeAt(from + (i / N) * (to - from));
    if (i) c.lineTo(x * size, y * size);
    else c.moveTo(x * size, y * size);
  }
}

/** The dark wet along the bark, ahead of the blot. */
function drawStain(c: CanvasRenderingContext2D, b: Blot, ran: number) {
  if (ran <= 0) return;
  drawnIn(c, () => {
    c.translate(b.x, b.y - b.eye * 0.45);
    c.rotate(-b.bark);
    c.fillStyle = accent;
    c.globalAlpha = 0.6;
    // Each vein of the bark takes it a way of its own.
    for (const [up, back, on, high] of [
      [-0.34, 2.1, 2.3, 0.1],
      [-0.08, 3.1, 2.7, 0.13],
      [0.2, 2.5, 3, 0.11],
    ]) {
      const left = back * b.eye * ran,
        right = on * b.eye * ran;
      c.beginPath();
      c.ellipse(
        (right - left) / 2,
        up * b.eye,
        (left + right) / 2,
        high * b.eye * Math.min(1, ran * 3),
        ...([0, 0, 7] as const),
      );
      c.fill();
    }
  });
}
/** A drop as wide as `wide`, `long` times as long as that, its foot at `y`. */
function teardrop(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  wide: number,
  long: number,
) {
  const top = y - wide * 2 * long;
  c.beginPath();
  c.moveTo(x, top);
  c.bezierCurveTo(x + wide * 0.3, y - wide * 1.9, x + wide, y - wide, x, y);
  c.bezierCurveTo(x - wide, y - wide, x - wide * 0.3, y - wide * 1.9, x, top);
  c.fill();
}
/** How far down the blot's edge is, that far to its side, by the eye. */
const underEdge = (side: number) => {
  let lowest = 0;
  for (let a = 0; a <= Math.PI; a += 0.02) {
    const [x, y] = edgeAt(a);
    if (Math.abs(x - side) < 0.06) lowest = Math.max(lowest, y);
  }
  return lowest;
};
interface Drip {
  x: number;
  /** Where it leaves the blot, and the middle of the bead at its end. */
  from: number;
  /** How high the blot's own edge is, so far to the left or right of x. */
  edge: (off: number) => number;
  foot: number;
  /** Half as broad as it is there, along it, and at its end. */
  half: number;
  neck: number;
  bead: number;
}
/** Wide where it leaves the blot, drawn out thin, and round into its bead:
 *  one line all round. */
function drip(
  c: CanvasRenderingContext2D,
  { x, from, edge, foot, half, neck, bead }: Drip,
) {
  const long = foot - from;
  if (long <= 0) return;
  const shoulder = from + Math.max(0.4 * long, long - bead * 2.6),
    root = half * 2.6;
  // It begins inside the blot on both sides, however the edge slopes there.
  const into = (off: number) => edge(off) - half * 0.5;
  c.beginPath();
  c.moveTo(x - root, into(-root));
  c.bezierCurveTo(
    ...([x - neck * 1.2, from + 0.05 * long] as const),
    ...([x - neck, from + 0.2 * long, x - neck, shoulder] as const),
  );
  c.bezierCurveTo(
    ...([x - neck, foot - bead * 1.3, x - bead, foot - bead] as const),
    ...([x - bead, foot] as const),
  );
  c.arc(x, foot, bead, Math.PI, 0, true);
  c.bezierCurveTo(
    ...([x + bead, foot - bead, x + neck, foot - bead * 1.3] as const),
    ...([x + neck, shoulder] as const),
  );
  c.bezierCurveTo(
    ...([x + neck, from + 0.2 * long] as const),
    ...([x + neck * 1.2, from + 0.05 * long, x + root, into(root)] as const),
  );
  c.closePath();
  c.fill();
}
/** One run, and the drop that hangs from it or falls. */
function drawRun(
  c: CanvasRenderingContext2D,
  b: Blot,
  t: number,
  i: number,
  { drops }: Soaking,
  shown: number,
) {
  const [side, reach, broad] = RUNS[i];
  const x = side * b.eye,
    half = (broad * b.eye) / 2,
    long = b.eye * reach * shown;
  const drop = drops.find((it) => it.run === i);
  const since = drop ? t - drop.at : -Infinity;
  const hangs = since < 0 ? clamp(1 + since / SWELLS_S) ** 2 : 0,
    drawsBack = since < 0 ? 0 : 1 - ease(since, 0, DRAWS_BACK_S);
  const foot = long + b.eye * 0.62 * Math.max(hangs, drawsBack * 0.8);
  // Thin where it is pulled, a bead at its end.
  const neck = half * (0.66 - 0.3 * hangs),
    bead = half * 1.3 * (1 + 0.3 * hangs);
  const edge = (off: number) => underEdge(side + off / b.eye) * b.eye;
  drip(c, { x, from: edge(0), edge, foot, half, neck, bead });
  if (since >= 0)
    teardrop(
      c,
      x,
      long + b.eye * 0.8 + 0.5 * FALLS * since * since,
      half * 1.7,
      1.5 + 1.4 * clamp(since / 0.4),
    );
  // Its own small light, once it is out of the blot.
  drawnIn(c, () => {
    c.fillStyle = WET;
    c.globalAlpha *= 0.55 * clamp((shown - 0.8) / 0.2);
    c.beginPath();
    c.ellipse(
      x - bead * 0.38,
      foot - bead * 0.3,
      bead * 0.16,
      bead * 0.32,
      ...([0.2, 0, 7] as const),
    );
    c.fill();
  });
}
/** The light along its upper edge, thin, and broken where the edge dips. */
function drawWetEdge(c: CanvasRenderingContext2D, b: Blot) {
  drawnIn(c, () => {
    c.strokeStyle = WET;
    c.lineCap = "round";
    for (const [from, to, wide, shows] of [
      [3.5, 4.42, 0.055, 0.8],
      [4.56, 5.2, 0.04, 0.62],
      [5.32, 5.6, 0.03, 0.42],
    ]) {
      c.globalAlpha = shows;
      c.lineWidth = b.eye * wide;
      edge(c, from, to, b.eye * 0.955);
      c.stroke();
    }
    c.fillStyle = mixHex(mid, light, 0.2);
    c.globalAlpha = 0.4;
    c.beginPath();
    c.ellipse(
      -b.eye * 0.8,
      -b.eye * 0.92,
      b.eye * 0.62,
      b.eye * 0.1,
      ...([-0.3, 0, 7] as const),
    );
    c.fill();
  });
}
/** All of it at `t`. The blot grows out of a speck, dark from the start: faded
 *  in, its overlapping strokes would show. */
export function drawBlot(
  c: CanvasRenderingContext2D,
  b: Blot,
  t: number,
  when: Soaking,
) {
  drawStain(c, b, ease(t, when.soaks, when.soaks + 1.3));
  const shown = ease(t, when.soaks + 0.15, when.soaks + 1.05);
  if (shown <= 0) return;
  drawnIn(c, () => {
    c.translate(b.x, b.y);
    c.globalAlpha = Math.min(1, shown * 20);
    const grown = 0.04 + 0.96 * shown;
    c.scale(grown, grown);
    c.fillStyle = accent;
    c.strokeStyle = accent;
    c.lineJoin = "round";
    c.lineWidth = 16;
    edge(c, 0, Math.PI * 2, b.eye);
    c.stroke();
    c.fill();
    RUNS.forEach((_, i) => drawRun(c, b, t, i, when, shown));
    drawWetEdge(c, b);
  });
}
