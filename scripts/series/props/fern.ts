/** A fern: fronds that rise from one spot and bow over, a leaflet on each side
 *  of the rib, smaller and smaller. */
import {
  css,
  hex,
  inkCss,
  mix,
  pen,
  rng,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";

const GREEN = {
  deep: hex("#5b7d40"),
  mid: hex("#7fa34f"),
  lit: hex("#bdd27a"),
};

function frond(
  c: CanvasRenderingContext2D,
  long: number,
  bows: number,
  light: number,
) {
  const N = 11;
  const at = (k: number) =>
    [bows * long * k * k, -long * (k - 0.42 * k * k * Math.abs(bows))] as const;
  const color = mix(GREEN.deep, light > 0.5 ? GREEN.lit : GREEN.mid, light);
  // Its rim first, then the frond.
  for (const rim of [pen(0.9), 0]) {
    c.fillStyle = rim ? inkCss(0.35) : css(color);
    for (let i = 1; i <= N; i++) {
      const k = i / N,
        [x, y] = at(k),
        [bx, by] = at(k - 0.04),
        along = Math.atan2(y - by, x - bx),
        leaf = long * 0.2 * Math.sin(Math.PI * (0.14 + 0.82 * k)) + 0.6;
      for (const side of [-1, 1]) {
        const a = along + side * 1.05;
        c.beginPath();
        c.ellipse(
          x + Math.cos(a) * leaf * 0.5,
          y + Math.sin(a) * leaf * 0.5,
          leaf * 0.56 + rim,
          long * 0.03 * Math.sin(Math.PI * (0.2 + 0.7 * k)) + rim,
          ...([a, 0, 7] as const),
        );
        c.fill();
      }
    }
  }
  c.beginPath();
  c.moveTo(0, 0);
  for (let i = 1; i <= N; i++) c.lineTo(...at(i / N));
  c.lineWidth = Math.max(0.5, long * 0.014);
  c.strokeStyle = css(mix(color, GREEN.lit, 0.5));
  c.stroke();
}
export function paintFern(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seed: number,
) {
  const luck = rng(seed);
  c.save();
  c.translate(x, y);
  c.fillStyle = "rgba(48,40,24,.28)";
  c.beginPath();
  c.ellipse(size * 0.12, 0, size * 0.62, size * 0.09, 0, 0, 7);
  c.fill();
  const bows = [-1.05, 1, -0.6, 0.58, -0.12];
  for (const [i, bow] of bows.entries())
    frond(
      c,
      size * (0.72 + 0.3 * luck() + 0.03 * i),
      bow + (luck() - 0.5) * 0.12,
      // The west ones have the sun.
      Math.min(1, Math.max(0.1, 0.55 - bow * 0.4)),
    );
  c.restore();
}
