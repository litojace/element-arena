import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { CROWN, domeOf, onRim, HAT_AT, pastShell } from "./dome";

const GOLD = "#ffd24a";
const WATER = "#5fd0ec";
const star = (r: number, color: string) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36) * (Math.PI / 180),
      q = i % 2 ? r * 0.5 : r;
    return `${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`;
  });
  return `<path d="M${pts.join("L")}Z" fill="${color}" stroke="${color}" stroke-width="${f(r * 0.24)}" stroke-linejoin="round"/>`;
};
/** A soap bubble: clear, a colored edge, one light. */
const bubble = (x: number, y: number, r: number) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#ffffff" fill-opacity=".34" stroke="#ffffff" stroke-width="1.3"/>` +
  stroke(
    `M${f(x + r * 0.66)} ${f(y - r * 0.2)}Q${f(x + r * 0.6)} ${f(y + r * 0.6)} ${f(x - r * 0.1)} ${f(y + r * 0.7)}`,
    "#ff9ad5",
    1.3,
    0.85,
  ) +
  oval(x - r * 0.36, y - r * 0.4, r * 0.28, r * 0.2, "#fff", 1, -35);
/** Bubbles in its glass: across, how high over the rim, how big. */
const RISING = [
  [-0.62, 12, 4.4],
  [-0.24, 7, 2.6],
  [0.12, 15, 6.4],
  [0.62, 10, 3.6],
  [0.52, 21, 4.4],
  [-0.4, 24, 5.6],
  [0.04, 28, 3.2],
  [-0.78, 5, 2],
  [0.34, 5.4, 2.2],
] as const;
/** The bowl: water nearly to its top, sand, a little castle of coral. */
function glass(p: BodyPaint, view: BodyView) {
  const { x, half, top } = domeOf(view);
  const at = (n: number) => f(x + n * half);
  const line = top + 8.4;
  return (
    fill(
      `M${at(-1.2)} ${f(line)}Q${at(-0.5)} ${f(line - 2.6)} ${x} ${f(line)}Q${at(0.5)} ${f(line + 2.6)} ${at(1.2)} ${f(line)}V90H${at(-1.2)}Z`,
      WATER,
    ) +
    fill(`M${at(-1.2)} 58H${at(1.2)}V90H${at(-1.2)}Z`, "#3a86d8", 0.4) +
    stroke(
      `M${at(-1.2)} ${f(line)}Q${at(-0.5)} ${f(line - 2.6)} ${x} ${f(line)}Q${at(0.5)} ${f(line + 2.6)} ${at(1.2)} ${f(line)}`,
      "#e6fbff",
      1.7,
    ) +
    RISING.map(([n, up, r]) => bubble(x + n * half, 71 - up, r)).join("") +
    // The glass itself: a long light down its left, a short one on its right.
    stroke(
      `M${at(-0.86)} 62C${at(-0.9)} ${f(top + 18)} ${at(-0.72)} ${f(top + 9)} ${at(-0.46)} ${f(top + 4.6)}`,
      "#fff",
      3.4,
      0.9,
    ) +
    stroke(`M${at(0.86)} 63Q${at(0.9)} 58 ${at(0.86)} 53`, "#fff", 2.2, 0.7)
  );
}
/** The hat, bent at its tip, (0, 0) where it sits. */
function hat(p: BodyPaint, view: BodyView) {
  const c = p.c.trim;
  return (
    form(
      p,
      `cone-${view}`,
      "M-13 -3C-11 -14 -8 -24 -2 -31C2 -36 10 -38 17 -34C20 -32 20 -28 17 -27C13 -30 9 -29 8 -25C10 -17 12 -10 13 -3Q0 3 -13 -3Z",
      c,
      shade([-4, -16, 13, 24], deep(c), 0.6) +
        put(star(2.7, GOLD), -4, -14, { turn: -12 }) +
        put(star(1.9, GOLD), 3.6, -21, { turn: 14 }) +
        put(star(1.7, GOLD), 6.6, -10.6) +
        stroke("M-7.6 -16Q-5.4 -24 -0.6 -29", lit(c, 0.7), 1.6, 0.8),
      { w: 1.9 },
    ) +
    form(
      p,
      `brim-${view}`,
      "M-20 -1.4C-20 -6 -12 -8 -8 -7Q0 -3.4 8 -7C12 -8 20 -6 20 -1.4C20 3 9 4.4 0 4.4C-9 4.4 -20 3 -20 -1.4Z",
      mix(c, deep(c), 0.35),
      stroke("M-18 -1Q0 4.6 18 -1", lit(c, 0.6), 1.5, 0.8),
      { w: 1.8 },
    ) +
    stroke("M-12.4 -5.4Q0 -0.4 12.4 -5.4", p.line, 5) +
    stroke("M-12.4 -5.4Q0 -0.4 12.4 -5.4", GOLD, 2.8) +
    // One bubble has settled on its tip.
    `<circle cx="18.6" cy="-23.4" r="4.4" fill="#dff6ff" stroke="${p.line}" stroke-width="1.4"/>` +
    oval(17.2, -25, 1.4, 1, "#fff", 1, -35) +
    stroke("M21.6 -23.6Q21.4 -20.8 18.8 -20.4", "#ff9ad5", 1.2, 0.9)
  );
}

/** Bubble Wizard: its shell is a bowl of glass, all bubbles inside. */
const draw: LookDraw = (p, view) => {
  const at = CROWN[view];
  const stars = [-0.86, -0.52, -0.18, 0.18, 0.52, 0.86]
    .map((t) => {
      const o = onRim(view, t);
      return put(star(2.1, GOLD), o.x, o.y);
    })
    .join("");
  return {
    body: {
      shell: {
        dome: "#d9f5fb",
        smooth: true,
        on: glass(p, view),
        rim: p.c.accent,
        onRim: stars,
      },
    },
    hat: at && put(hat(p, view), at.x, at.y - 1.2, { sx: at.k }),
    behind: pastShell(view, hat(p, view)),
  };
};
export const bubbleWizard: SkinLook = { draw, hatAt: HAT_AT };
