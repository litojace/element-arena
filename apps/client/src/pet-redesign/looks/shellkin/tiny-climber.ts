import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { roundDome } from "./around-dome";
import {
  CROWN,
  domeOf,
  HAT_AT,
  isBehind,
  onDome,
  overDome,
  pastShell,
} from "./dome";

const FELT = "#5f9e6e";
const ROPE = "#f4d9a0";
const LEATHER = "#a5663a";
/** A felt hat with a dent, a cord and a feather, (0, 0) where it sits. */
const felt = (p: BodyPaint, view: BodyView) => {
  const quill = "M9 -7C10 -16 15 -21.6 21 -23C22.4 -17 19 -9.6 12 -5.4Z";
  return (
    fill(quill, p.c.trim) +
    stroke("M10.4 -6.4Q14 -15 20 -21.6", deep(p.c.trim), 1.2) +
    stroke(quill, p.line, 1.6) +
    form(
      p,
      `felt-${view}`,
      "M-12.6 -2C-13 -10 -10 -16.6 -5 -17.4Q-1 -14.6 3 -17.2C9 -16.8 12.6 -10 12.6 -2Q0 2 -12.6 -2Z",
      FELT,
      shade([-4, -10, 14, 13], deep(FELT), 0.6) +
        stroke("M-13 -4Q0 -0.4 13 -4", p.line, 5) +
        stroke("M-13 -4Q0 -0.4 13 -4", p.c.accent, 3),
      { w: 1.8 },
    ) +
    form(
      p,
      `brim-${view}`,
      "M-20 -2.6C-20 -6 -14 -5.4 -11 -3.4Q0 0 11 -3.4C14 -5.4 20 -6 20 -2.6C19 2.6 8 3.8 0 3.8C-8 3.8 -19 2.6 -20 -2.6Z",
      lit(FELT, 0.2),
      stroke("M-17 -1.8Q0 4.4 17 -1.8", lit(FELT, 0.8), 1.2, 0.7),
      { w: 1.8 },
    )
  );
};
/** The rolled mat on top: across its back, so its end shows from the side. */
const MAT: Record<BodyView, { half: number; end: number }> = {
  front: { half: 19, end: 0 },
  front3q: { half: 14.6, end: 1 },
  side: { half: 0, end: 1 },
  back3q: { half: 14.6, end: -1 },
  back: { half: 19, end: 0 },
};
function mat(p: BodyPaint, view: BodyView) {
  const c = "#ff8f6b";
  const { half: h, end } = MAT[view];
  const roll = `M${-h - 3} -11H${h + 3}Q${h + 7} -11 ${h + 7} -5Q${h + 7} 1 ${h + 3} 1H${-h - 3}Q${-h - 7} 1 ${-h - 7} -5Q${-h - 7} -11 ${-h - 3} -11Z`;
  const face =
    `<circle r="7" fill="${lit(c, 0.55)}" stroke="${p.line}" stroke-width="1.8"/>` +
    stroke(
      "M0.4 0.4C1.8 -0.8 0 -2.4 -1.6 -1.2C-4 0.8 -1.4 4 1.4 3C5 1.6 4.4 -4 0 -4.6",
      deep(c),
      1.4,
    );
  return (
    (h
      ? form(
          p,
          "mat",
          roll,
          c,
          fill(`M${-h - 8} -4H${h + 8}V2H${-h - 8}Z`, deep(c), 0.5) +
            stroke(`M${-h} -8.4H${h}`, lit(c, 0.8), 1.6, 0.8),
          { w: 1.9 },
        ) +
        [-0.56, 0.56]
          .map((k) => {
            const d = `M${f(k * h)} -11V1`;
            return stroke(d, p.line, 5) + stroke(d, LEATHER, 2.8);
          })
          .join("")
      : "") + (end ? put(face, end * h, -5, { sx: h ? 0.8 : 1, sy: 1 }) : "")
  );
}
/** The coil, as big as it is: loops of rope tied in the middle, (0, 0). */
const coil = (p: BodyPaint) => {
  const loop = (r: number) =>
    `M0 ${-r}C${f(r * 1.06)} ${-r} ${f(r * 0.94)} ${f(r * 1.1)} 0 ${f(r * 1.1)}C${f(-r * 0.94)} ${f(r * 1.1)} ${f(-r * 1.06)} ${-r} 0 ${-r}Z`;
  const ropes = [13.4, 9.6]
    .map(
      (r) =>
        stroke(loop(r), p.line, 5.4) +
        stroke(loop(r), ROPE, 3.2) +
        `<path d="${loop(r)}" fill="none" stroke="${deep(ROPE)}" stroke-width="3" stroke-dasharray="1.1 3.1" opacity=".8"/>`,
    )
    .join("");
  return (
    ropes +
    `<rect x="-4.6" y="-16.4" width="9.2" height="9.4" rx="2.4" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.6"/>` +
    stroke("M-4 -13.4H4M-4 -10.2H4", deep(p.c.trim), 1.2)
  );
};
const buckle = (p: BodyPaint) =>
  `<rect x="-3.6" y="-3.2" width="7.2" height="6.4" rx="1.6" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.6"/>` +
  stroke("M0 -1.4V1.6", p.line, 1.3);

/** Tiny Climber: its shell is the pack, the mat on top, the coil at its side. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const at = CROWN[view];
  const canvas = p.c.accent;
  const flap = "M8 20H92V47Q84 55 74 51Q62 58 50 54.6Q38 58 26 51Q16 55 8 47Z";
  const strap = (d: string) => stroke(d, p.line, 6.4) + stroke(d, LEATHER, 4);
  const coils = roundDome(view, [
    {
      lon: 90,
      down: 19,
      out: 0.96,
      flat: true,
      size: 0.94,
      draw: () => coil(p),
    },
  ]);
  return {
    body: {
      shell: {
        dome: mix(canvas, p.c.body, 0.16),
        smooth: true,
        on:
          overDome(
            view,
            stroke("M50 56V80M10 64Q50 72 90 64", deep(canvas), 1.7, 0.6) +
              fill(flap, mix(canvas, p.c.body, 0.5)) +
              oval(37, 38, 12, 6, "#fff", 0.3, -20) +
              stroke(flap, p.line, 1.9) +
              `<path d="${flap}" transform="translate(0 -3.4)" fill="none" stroke="${lit(p.c.body, 0.6)}" stroke-width="1.2" stroke-dasharray="3 2.6"/>` +
              strap("M33 24Q28 42 28 80") +
              strap("M67 24Q72 42 72 80"),
          ) +
          onDome(view, buckle(p), 28.6, 55) +
          onDome(view, buckle(p), 71.4, 55),
        rim: LEATHER,
      },
    },
    behind: pastShell(view, felt(p, view), 6),
    hat:
      at && put(felt(p, view), at.x, at.y - 1, { turn: -5, sx: at.k * 0.96 }),
    on: {
      body:
        // From behind the coil hangs over the middle of the pack.
        (isBehind(view)
          ? onDome(view, coil(p), 50, 56, { size: 0.86 })
          : coils.near) + put(mat(p, view), x, top + 2.6),
    },
  };
};
export const shellkinClimber: SkinLook = { draw, hatAt: HAT_AT };
