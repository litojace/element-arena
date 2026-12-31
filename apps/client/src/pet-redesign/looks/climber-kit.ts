import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import { deep, f, fill, form, lit, shade, stroke } from "../kit";
import { put } from "./around";

/** What every Tiny Climber packs (Shellkin, Sproutling, Quillpup). */
const FELT = "#5f9e6e";
const ROPE = "#f4d9a0";
export const LEATHER = "#a5663a";
/** A felt hat with a dent, a cord and a feather, (0, 0) where it sits. */
export const felt = (p: BodyPaint, view: BodyView) => {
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
export function mat(p: BodyPaint, view: BodyView) {
  const c = "#ff8f6b";
  const { half: h, end } = MAT[view];
  const roll = `M${-h - 3} -11H${h + 3}Q${h + 7} -11 ${h + 7} -5Q${h + 7} 1 ${h + 3} 1H${-h - 3}Q${-h - 7} 1 ${-h - 7} -5Q${-h - 7} -11 ${-h - 3} -11Z`;
  // End on, its strap goes round it and down to the pack.
  const bound = h
    ? ""
    : [
        [p.line, 1.6],
        [LEATHER, 0],
      ]
        .map(
          ([c, w]) =>
            `<circle r="${9 + Number(w) / 2}" fill="${c}"/>` +
            stroke("M0 7V13", String(c), 5 + Number(w)),
        )
        .join("");
  const face =
    bound +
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
export const coil = (p: BodyPaint) => {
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
export const buckle = (p: BodyPaint) =>
  `<rect x="-3.6" y="-3.2" width="7.2" height="6.4" rx="1.6" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.6"/>` +
  stroke("M0 -1.4V1.6", p.line, 1.3);
/** Where its pack is in each view, how wide, and where the coil hangs on it. */
export interface Pack {
  x: number;
  half: number;
  top: number;
  foot: number;
  coil: { x: number; y: number; sx: number };
}
/** A pack: a flap, straps, the mat on top, the coil bigger than it needs. */
export function pack(
  p: BodyPaint,
  view: BodyView,
  { x, half: h, top, foot, coil: at }: Pack,
) {
  const COIL = 1.42;
  const c = mix(p.c.accent, "#2c8f8a", 0.55);
  const bag = `M${-h + 3} ${top}H${h - 3}Q${h} ${top} ${h} ${top + 5}L${h + 1} ${foot - 7}Q${h + 1} ${foot} ${h - 6} ${foot}H${-h + 6}Q${-h - 1} ${foot} ${-h - 1} ${foot - 7}L${-h} ${top + 5}Q${-h} ${top} ${-h + 3} ${top}Z`;
  const flap = `M${-h - 2} ${top - 2}H${h + 2}V${top + 14}Q${f(h * 0.5)} ${top + 20} 0 ${top + 19}Q${f(-h * 0.5)} ${top + 20} ${-h - 2} ${top + 14}Z`;
  const strap = (k: number) => {
    const d = `M${f(h * k)} ${top}V${foot}`;
    return stroke(d, p.line, 5.4) + stroke(d, LEATHER, 3.2);
  };
  return put(
    form(
      p,
      "pack",
      bag,
      c,
      fill(
        `M${f(h * 0.3)} ${top}H${h + 4}V${foot + 2}H${f(h * 0.5)}Z`,
        deep(c),
        0.45,
      ) +
        stroke(
          `M${-h} ${foot - 9}Q0 ${foot - 5} ${h} ${foot - 9}`,
          deep(c),
          1.6,
          0.7,
        ) +
        fill(flap, lit(c, 0.34)) +
        stroke(flap, p.line, 1.8) +
        stroke(
          `M${-h} ${top + 11}Q${f(-h * 0.5)} ${top + 17} 0 ${top + 16}Q${f(h * 0.5)} ${top + 17} ${h} ${top + 11}`,
          lit(c, 0.8),
          1.1,
          0.8,
        ) +
        strap(-0.56) +
        strap(0.56),
      { w: 2 },
    ) +
      [-0.56, 0.56]
        .map((k) => put(buckle(p), h * k, top + 21, { sx: 0.86 }))
        .join("") +
      put(mat(p, view), 0, top - 1.4) +
      put(coil(p), at.x - x, at.y, { sx: at.sx * COIL, sy: COIL }),
    x,
    0,
  );
}
