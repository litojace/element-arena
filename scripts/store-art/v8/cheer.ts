/**
 * Manga cheering for the v8 store art: the marks comics draw round a crowd
 * that is shouting: a fan of short lines over a head, and a little
 * confetti in the air. No words: only marks.
 * Drawn in the game's ink and tokens; positions and sizes in px.
 */
import { GOLD, INK } from "../v7/kit";

const n = (v: number) => v.toFixed(0);

/**
 * A shout over a head at (x, y): three short lines fanned up and out, r
 * long, in gold with an ink edge, as comics draw a cheer. Its own layer at
 * z, so it sits with the row of the fan who shouts.
 */
export function shout(
  x: number,
  y: number,
  r: number,
  lean: number,
  z: number,
) {
  const lines = [-32, 0, 32]
    .map((a, i) => {
      const t = ((a + lean - 90) * Math.PI) / 180;
      const near = r * 0.3;
      const far = r * (i === 1 ? 1 : 0.8);
      const d = `M${n(x + Math.cos(t) * near)} ${n(y + Math.sin(t) * near)} L${n(x + Math.cos(t) * far)} ${n(y + Math.sin(t) * far)}`;
      return `<path d="${d}" stroke="${INK}" stroke-width="${n(r * 0.3)}" stroke-linecap="round"/><path d="${d}" stroke="${GOLD}" stroke-width="${n(r * 0.17)}" stroke-linecap="round"/>`;
    })
    .join("");
  return `<svg style="position:absolute;inset:0;width:100%;height:100%;z-index:${z};overflow:visible">${lines}</svg>`;
}

/** Confetti in the air over a stage: paper strips tumbling in a band W wide from y = top down to y = bottom. */
export function confetti(
  W: number,
  top: number,
  bottom: number,
  size: number,
  colours: string[],
) {
  return Array.from({ length: 30 }, (_, i) => {
    const x = ((i * 0.618034 + 0.07) % 1) * W;
    const y = top + ((i * 0.754877 + 0.31) % 1) * (bottom - top);
    const w = size * (0.7 + 0.5 * (i % 3));
    return `<rect x="${n(x - w / 2)}" y="${n(y - size * 0.22)}" width="${n(w)}" height="${n(size * 0.44)}" rx="${n(size * 0.08)}" transform="rotate(${(i * 47) % 180} ${n(x)} ${n(y)})" fill="${colours[i % colours.length]}" fill-opacity=".9"/>`;
  }).join("");
}
