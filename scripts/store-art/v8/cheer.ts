/**
 * Manga cheering for the v8 store art: the marks comics draw round a crowd
 * that is shouting. Bursts of short lines off a head, hearts and sparkles
 * floating up towards the stage, confetti in the air. No words: only marks.
 * Drawn in the game's ink and tokens; positions and sizes in px.
 */
import { INK, PAPER, star } from "../v7/kit";
import { token } from "../../app-store/compose";

const n = (v: number) => v.toFixed(0);

/** A shout: short tapered lines bursting up and out from (x, y), r long, fanned round an angle. */
export function shout(
  x: number,
  y: number,
  r: number,
  lean: number,
  colour = PAPER,
) {
  return [-34, -12, 12, 34]
    .map((a, i) => {
      const t = ((a + lean - 90) * Math.PI) / 180;
      const near = r * 0.45;
      const far = r * (i % 2 ? 1 : 0.8);
      const d = `M${n(x + Math.cos(t) * near)} ${n(y + Math.sin(t) * near)} L${n(x + Math.cos(t) * far)} ${n(y + Math.sin(t) * far)}`;
      return `<path d="${d}" stroke="${INK}" stroke-width="${n(r * 0.2)}" stroke-linecap="round"/><path d="${d}" stroke="${colour}" stroke-width="${n(r * 0.11)}" stroke-linecap="round"/>`;
    })
    .join("");
}

/** A heart centred at (x, y), r across, tipped by tilt degrees. */
export function heart(x: number, y: number, r: number, tilt: number) {
  return `<path transform="rotate(${tilt} ${n(x)} ${n(y)})" d="M${n(x)} ${n(y + r * 0.9)} C${n(x - r * 1.5)} ${n(y - r * 0.1)} ${n(x - r * 0.7)} ${n(y - r * 1.1)} ${n(x)} ${n(y - r * 0.35)} C${n(x + r * 0.7)} ${n(y - r * 1.1)} ${n(x + r * 1.5)} ${n(y - r * 0.1)} ${n(x)} ${n(y + r * 0.9)}Z" fill="${token("hot")}" stroke="${INK}" stroke-width="${n(r * 0.16)}" stroke-linejoin="round"/><ellipse cx="${n(x - r * 0.42)}" cy="${n(y - r * 0.3)}" rx="${n(r * 0.2)}" ry="${n(r * 0.13)}" fill="#fff" fill-opacity=".8" transform="rotate(${tilt - 30} ${n(x)} ${n(y)})"/>`;
}

/**
 * The cheering over a crowd W wide whose heads top out near y: shouts off
 * the heads, hearts and sparkles rising for `rise` px above them.
 */
export function cheering(
  W: number,
  y: number,
  rise: number,
  unit: number,
  colours: string[],
) {
  const marks: string[] = [];
  const count = Math.round(W / (unit * 0.62));
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count) * W + Math.sin(i * 2.4) * unit * 0.12;
    const up = ((i * 0.618034) % 1) * rise;
    const kind = i % 4;
    if (kind === 0)
      marks.push(shout(x, y - up * 0.25, unit * 0.2, Math.sin(i) * 18));
    else if (kind === 1)
      marks.push(
        heart(
          x,
          y - unit * 0.1 - up,
          unit * (0.045 + 0.02 * (i % 3)),
          Math.sin(i * 1.7) * 20,
        ),
      );
    else if (kind === 2)
      marks.push(
        star(
          x,
          y - unit * 0.08 - up,
          unit * (0.05 + 0.025 * (i % 2)),
          colours[i % colours.length],
          "spark",
          i * 19,
        ),
      );
    else
      marks.push(
        shout(
          x,
          y - up * 0.2,
          unit * 0.15,
          Math.sin(i * 3) * 24,
          colours[i % colours.length],
        ),
      );
  }
  return marks.join("");
}

/** Confetti in the air over a stage: paper strips tumbling in a band W wide from y = top down to y = bottom. */
export function confetti(
  W: number,
  top: number,
  bottom: number,
  size: number,
  colours: string[],
) {
  return Array.from({ length: 90 }, (_, i) => {
    const x = ((i * 0.618034 + 0.07) % 1) * W;
    const y = top + ((i * 0.754877 + 0.31) % 1) * (bottom - top);
    const w = size * (0.7 + 0.5 * (i % 3));
    return `<rect x="${n(x - w / 2)}" y="${n(y - size * 0.22)}" width="${n(w)}" height="${n(size * 0.44)}" rx="${n(size * 0.08)}" transform="rotate(${(i * 47) % 180} ${n(x)} ${n(y)})" fill="${colours[i % colours.length]}" fill-opacity=".9"/>`;
  }).join("");
}
