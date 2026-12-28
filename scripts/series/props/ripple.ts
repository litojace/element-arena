/** One ring on water: thin slices of a picture, each bent its own way, with
 *  the light on the side that faces it and shade on the other. */
export interface Ripple {
  /** Where it started, how flat it lies, how far out its outer edge is, and
   *  how wide it is. */
  at: { x: number; y: number };
  flat: number;
  out: number;
  wide: number;
  /** How many waves it is made of. */
  waves: number;
  /** How far its steepest slope pushes the picture, in pixels, across and up.
   *  (Less than a sixth of a wave's width, or the picture folds over.) */
  pushes: { x: number; y: number };
  /** How strong its light and its shade are, 0 to 1. */
  light: number;
  shade: number;
  /** It thins out toward its outer edge. */
  thins?: boolean;
}
const SLICES = 44;
/** Up on each wave's inner half, down on its outer one, and calm at both
 *  edges of the ring. */
const slopeAt = (share: number, waves: number) =>
  Math.sin(share * Math.PI * 2 * waves) * Math.sin(share * Math.PI);

/** Of the light on it, from its inner edge to its outer one. */
const STOPS = 40;

export function ovalAt({ at, flat }: Ripple, r: number): Path2D {
  const path = new Path2D(),
    rx = Math.max(0, r);
  path.ellipse(at.x, at.y, rx, rx * flat, 0, 0, 7);
  return path;
}
/** `under` draws the picture that is seen in it. */
export function drawRipple(
  c: CanvasRenderingContext2D,
  ripple: Ripple,
  under: () => void,
) {
  const { at, flat, out, wide, waves, pushes, thins } = ripple;
  if (out <= 0) return;
  const start = out - wide,
    whole = c.globalAlpha;
  for (let i = 0; i < SLICES; i++) {
    const inner = start + (i / SLICES) * wide,
      outer = inner + wide / SLICES;
    if (outer <= 0) continue;
    const share = (i + 0.5) / SLICES,
      slope = slopeAt(share, waves),
      r = Math.max(wide / 4, (inner + outer) / 2);
    const band = ovalAt(ripple, outer + 0.7);
    band.addPath(ovalAt(ripple, inner));
    c.save();
    c.clip(band, "evenodd");
    c.globalAlpha = whole * (thins ? 1 - share : 1);
    c.translate(at.x, at.y);
    c.scale(1 + (pushes.x * slope) / r, 1 + (pushes.y * slope) / (r * flat));
    c.translate(-at.x, -at.y);
    under();
    c.restore();
  }
  // Its light and shade in one go: slice by slice they would show seams.
  c.save();
  c.translate(at.x, at.y);
  c.scale(1, flat);
  const g = c.createRadialGradient(0, 0, Math.max(0, start), 0, 0, out);
  const from = Math.max(0, -start / wide);
  for (let i = 0; i <= STOPS; i++) {
    const share = from + (i / STOPS) * (1 - from),
      slope = slopeAt(share, waves);
    g.addColorStop(
      i / STOPS,
      slope >= 0
        ? `rgba(255,252,236,${ripple.light * slope})`
        : `rgba(44,62,54,${-ripple.shade * slope})`,
    );
  }
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, out, 0, 7);
  if (start > 0) c.arc(0, 0, start, 0, 7);
  c.fill("evenodd");
  c.restore();
}
