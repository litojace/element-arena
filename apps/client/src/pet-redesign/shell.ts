import type { BodyPaint } from "../pets/pet-bodies";
import { mix } from "../pets/pet-colour";
import { f, fill, form, lit, oval, soft, stroke, url } from "./kit";
import type { ShellMake } from "./registry";

/** What Shellkin's shell and legs are made of, in both directions. */

/** What the padded rim is made of. */
export const rimPaint = (p: BodyPaint, make: ShellMake = {}) =>
  make.rim ?? lit(piping(p), 0.2);
export const piping = (p: BodyPaint) => mix(p.c.belly, p.c.trim, 0.4);

/**
 * The shell's plates: soft pads on its darker seams, each lit on its own
 * upper left. `r` rounds their corners.
 */
export const plates = (
  p: BodyPaint,
  all: readonly (readonly (readonly [number, number])[])[],
  r: number,
) =>
  all
    .map((pts) => {
      const [xs, ys] = [pts.map((q) => q[0]), pts.map((q) => q[1])];
      const [x0, x1] = [Math.min(...xs), Math.max(...xs)],
        [y0, y1] = [Math.min(...ys), Math.max(...ys)];
      return (
        fill(soft(pts, r), url(p, "n-tint")) +
        oval(
          x0 + (x1 - x0) * 0.42,
          y0 + (y1 - y0) * 0.27,
          (x1 - x0) * 0.24,
          (y1 - y0) * 0.13,
          "#fff",
          0.3,
          -12,
        )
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
