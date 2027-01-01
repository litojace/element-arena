import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, oval, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import {
  CROWN,
  HAT_AT,
  isBehind,
  onDome,
  onRim,
  overDome,
  pastShell,
} from "./dome";

const SKY = "#bfe3ff";
const MINT = "#cff5e2";
const LILAC = "#d9c6ff";
/** A pearl: cream, a blush under it, one light. */
const pearl = (p: BodyPaint, r: number, w = 1.4) =>
  `<circle r="${r}" fill="#fffdf8" stroke="${p.line}" stroke-width="${w}"/>` +
  fill(
    `M${f(-r * 0.8)} ${f(r * 0.3)}A${f(r * 0.86)} ${f(r * 0.86)} 0 0 0 ${f(r * 0.8)} ${f(-r * 0.2)}Q${f(r * 0.3)} ${f(r * 0.6)} ${f(-r * 0.8)} ${f(r * 0.3)}Z`,
    "#f0b7d6",
    0.8,
  ) +
  oval(-r * 0.3, -r * 0.34, r * 0.3, r * 0.22, "#fff", 1, -30);
/** The flutes of an oyster, spreading from its hinge at the crest. */
function flutes(p: BodyPaint) {
  const colors = [
    SKY,
    "#fff4fb",
    LILAC,
    "#ffe3ef",
    MINT,
    "#fff4fb",
    SKY,
    "#ffe3ef",
    LILAC,
  ];
  let all = "",
    seams = "";
  colors.forEach((c, i) => {
    const [a, b] = [(i - 4.5) / 4.5, (i - 3.5) / 4.5];
    const side = (n: number) => `Q${f(50 + n * 34)} 42 ${f(50 + n * 34)} 82`;
    all += fill(
      `M50 25${side(a)}H${f(50 + b * 34)}Q${f(50 + b * 34)} 42 50 25Z`,
      c,
    );
    if (i) seams += `M50 25${side(a)}`;
  });
  const lips = [40, 51, 62]
    .map((y) =>
      Array.from({ length: 9 }, (_, i) => {
        const w = 5.2 + (y - 40) * 0.095;
        return `${i ? "" : `M${f(50 - 4.5 * w)} ${f(y - 3)}`}q${f(w / 2)} 4.4 ${f(w)} 0`;
      }).join(""),
    )
    .join("");
  return (
    all +
    stroke(seams, p.c.accent, 1.7, 0.7) +
    stroke(lips, "#fff", 2, 0.85) +
    oval(35, 42, 9, 5, "#fff", 0.55, -30)
  );
}
const BOW: Partial<Record<BodyView, readonly [number, number, number]>> = {
  front: [50, 84.4, 1],
  front3q: [35, 85, 0.95],
  side: [20.8, 72.4, 0.8],
};
/** A ribbon tied under its chin, the great pearl in the middle of it. */
const necklace = (p: BodyPaint) => {
  const silk = "#ff8fb8";
  const loop = "M0 0C-6 -7 -14 -6 -13.6 -0.6C-13.4 4.4 -6 4.6 0 0Z";
  const half =
    fill("M-2 1L-9 7.4L-4.4 6.8L-1 8.8Z", silk) +
    stroke("M-2 1L-9 7.4L-4.4 6.8L-1 8.8", p.line, 1.4) +
    fill(loop, silk) +
    fill(
      "M0 0C-5 2 -11 1.6 -13.6 -0.6C-13.4 4.4 -6 4.6 0 0Z",
      deep(silk),
      0.4,
    ) +
    stroke(loop, p.line, 1.6);
  return half + put(half, 0, 0, { sx: -1, sy: 1 }) + pearl(p, 5.6, 1.7);
};
/** Three small pearls on a comb over its brow, (0, 0) where it sits. */
const comb = (p: BodyPaint) =>
  stroke("M-11 -1Q0 -6 11 -1", p.line, 4) +
  stroke("M-11 -1Q0 -6 11 -1", "#f6cf7a", 2.1) +
  put(pearl(p, 2.9), -7.4, -4.4) +
  put(pearl(p, 2.9), 7.4, -4.4) +
  put(pearl(p, 4), 0, -7);

/** From behind: a pearl in a scallop of its own. */
const setting = (p: BodyPaint) => {
  const d =
    "M-13 -3C-15 -8 -11 -11.6 -8 -10C-7 -14 -2.6 -14.6 0 -12C2.6 -14.6 7 -14 8 -10C11 -11.6 15 -8 13 -3C12 5 6 11 0 11.6C-6 11 -12 5 -13 -3Z";
  return (
    fill(d, p.c.body) +
    stroke(
      "M0 10V-9M-3 10L-8 -7M3 10L8 -7M-6 7.6L-11.4 -3M6 7.6L11.4 -3",
      p.c.accent,
      1.3,
      0.8,
    ) +
    stroke(d, p.line, 1.8) +
    pearl(p, 6.4, 1.8)
  );
};

/** Pearl Belle: an oyster's shell in mother-of-pearl, its great pearl worn. */
const draw: LookDraw = (p, view) => {
  const at = CROWN[view];
  const tie = BOW[view];
  const beads = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9]
    .map((t) => {
      const o = onRim(view, t);
      return put(pearl(p, 2.5, 1.1), o.x, o.y);
    })
    .join("");
  return {
    body: {
      shell: {
        dome: "#fff4fb",
        smooth: true,
        on: overDome(view, flutes(p)),
        rim: mix(p.c.accent, p.c.body, 0.45),
        onRim: beads,
      },
    },
    behind: pastShell(view, comb(p)),
    hat: at && put(comb(p), at.x, at.y + 1, { sx: at.k }),
    on: {
      // From behind a pearl still sits in the shell, at the hinge's foot.
      body: isBehind(view) ? onDome(view, setting(p), 50, 52) : "",
      ...(at &&
        tie && { head: put(necklace(p), tie[0], tie[1], { sx: tie[2] }) }),
    },
  };
};
export const pearlBelle: SkinLook = { draw, hatAt: HAT_AT };
