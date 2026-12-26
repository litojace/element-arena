/**
 * The party in the air of the v8 store art: a little confetti over the
 * stage. No words: only paper. Positions and sizes in px.
 */

const n = (v: number) => v.toFixed(0);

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
