import type { BodyPaint } from "../pets/pet-bodies";
import { f, fill, form, lit, oval, soft, stroke, url } from "./kit";

/** What Shellkin's shell and legs are made of, in both directions. */

/**
 * The shell's plates: soft pads on its darker seams, each with its own light
 * along the top edge. `r` rounds their corners.
 */
export const plates = (
  p: BodyPaint,
  all: readonly (readonly (readonly [number, number])[])[],
  r: number,
  puff = 0,
) =>
  all
    .map((pts) => {
      const d = soft(pts, r);
      const x = pts.reduce((s, q) => s + q[0], 0) / pts.length,
        y = pts.reduce((s, q) => s + q[1], 0) / pts.length;
      const inner = soft(
        // Nearer the light than the plate's middle.
        pts.map(
          ([a, b]) =>
            [x - 0.9 + (a - x) * 0.6, y - 1.3 + (b - y) * 0.6] as const,
        ),
        r,
      );
      return (
        fill(d, url(p, "n-tint")) +
        fill(inner, lit(p.c.accent, 0.4), 0.5 + puff)
      );
    })
    .join("");

/** A stubby leg from under the rim, three round toes: its sole at `ground`. */
export function leg(
  p: BodyPaint,
  x: number,
  top: number,
  ground: number,
  w: number,
  { far = false, lean = 0 } = {},
) {
  const h = w / 2,
    foot = x + lean;
  const d = `M${f(x - h * 0.86)} ${top}C${f(x - h * 0.9)} ${f(ground - 12)} ${f(foot - h * 1.12)} ${f(ground - 9)} ${f(foot - h * 1.16)} ${f(ground - 4.6)}Q${f(foot - h * 1.16)} ${ground} ${f(foot - h * 0.4)} ${ground}H${f(foot + h * 0.4)}Q${f(foot + h * 1.16)} ${ground} ${f(foot + h * 1.16)} ${f(ground - 4.6)}C${f(foot + h * 1.12)} ${f(ground - 9)} ${f(x + h * 0.9)} ${f(ground - 12)} ${f(x + h * 0.86)} ${top}Z`;
  const toes = [-0.62, 0, 0.62]
    .map((k) =>
      oval(foot + k * h, ground - 1.1, h * 0.25, 1.9, lit(p.c.belly, 0.4)),
    )
    .join("");
  return (
    form(p, `leg-${Math.round(x)}`, d, url(p, far ? "n-far" : "n-limb"), toes, {
      w: 1.7,
    }) +
    (far
      ? ""
      : stroke(
          `M${f(foot - h * 0.7)} ${f(ground - 9.4)}Q${f(foot - h * 0.86)} ${f(ground - 7)} ${f(foot - h * 0.86)} ${f(ground - 5)}`,
          lit(p.c.body, 0.6),
          1,
          0.7,
        ))
  );
}
