/** One ring on water: thin slices of a picture, each bent its own way, with
 *  the light on the side that faces it and shade on the other. */
export interface Ripple {
  /** Where it started, how flat it lies, how far out its outer edge is, and
   *  how wide it is. */
  at: { x: number; y: number };
  flat: number;
  out: number;
  wide: number;
  /** How much its slopes bend the picture, across and up. */
  bends: { x: number; y: number };
  /** How strong its light and its shade are, 0 to 1. */
  light: number;
  shade: number;
  /** It thins out toward its outer edge. */
  thins?: boolean;
}
const SLICES = 30;
/** Up on its inner half, down on its outer one. */
const slopeAt = (share: number) => Math.sin(share * Math.PI * 2);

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
  const { at, flat, out, wide, bends, thins } = ripple;
  if (out <= 0) return;
  const start = out - wide,
    whole = c.globalAlpha;
  for (let i = 0; i < SLICES; i++) {
    const inner = start + (i / SLICES) * wide,
      outer = inner + wide / SLICES;
    if (outer <= 0) continue;
    const share = (i + 0.5) / SLICES,
      slope = slopeAt(share);
    const band = ovalAt(ripple, outer + 0.7);
    band.addPath(ovalAt(ripple, inner));
    c.save();
    c.clip(band, "evenodd");
    c.globalAlpha = whole * (thins ? 1 - share : 1);
    c.translate(at.x, at.y);
    c.scale(1 + bends.x * slope, 1 + bends.y * slope);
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
  for (let i = 0; i <= 16; i++) {
    const share = from + (i / 16) * (1 - from),
      slope = slopeAt(share);
    g.addColorStop(
      i / 16,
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
