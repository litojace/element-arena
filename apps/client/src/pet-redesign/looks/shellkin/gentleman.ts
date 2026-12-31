import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import {
  CROWN,
  domeOf,
  HAT_AT,
  isBehind,
  onDome,
  overDome,
  pastShell,
} from "./dome";

const GOLD = "#f2c14e";
const SILK = "#b8404f";
/** A top hat, a little too tall, (0, 0) where it sits. */
const topHat = (p: BodyPaint, view: BodyView) =>
  form(
    p,
    `stack-${view}`,
    "M-11.4 -2C-10.6 -9 -11 -15 -13 -21.4Q0 -25 13 -21.4C11 -15 10.6 -9 11.4 -2Q0 1.4 -11.4 -2Z",
    lit(p.c.trim, 0.12),
    shade([-5, -12, 14, 22], deep(p.c.trim), 0.7) +
      stroke("M-7.4 -19V-8", lit(p.c.trim, 0.9), 2, 0.75) +
      fill("M-14 -8.6Q0 -5 14 -8.6V-2.4Q0 1.4 -14 -2.4Z", SILK) +
      stroke("M-12 -7Q0 -3.8 12 -7", lit(SILK, 0.6), 1.2, 0.8),
    { w: 1.9 },
  ) +
  oval(0, -21.6, 12.6, 2.6, lit(p.c.trim, 0.3)) +
  form(
    p,
    `brim-${view}`,
    "M-19.4 -3.6C-20 -7 -15.4 -6.8 -12 -4.4Q0 -0.6 12 -4.4C15.4 -6.8 20 -7 19.4 -3.6C17 2.4 7 3.4 0 3.4C-7 3.4 -17 2.4 -19.4 -3.6Z",
    p.c.trim,
    stroke("M-17 -3Q0 4 17 -3", lit(p.c.trim, 0.8), 1.2, 0.7),
    { w: 1.8 },
  );
/** The monocle round one eye, its chain down to the bow. */
const GLASS: Partial<
  Record<
    BodyView,
    { at: readonly [number, number, number, number]; chain: string }
  >
> = {
  front: { at: [59, 63.2, 7.6, 8.6], chain: "M65 68.4Q70 79 57 84" },
  front3q: { at: [38.6, 63.8, 7.4, 8.4], chain: "M44.6 69Q50.4 79 41 85" },
  side: { at: [15.5, 53.7, 7.1, 7.9], chain: "M20.4 58.4Q26 67 21.4 72.4" },
};
const monocle = (p: BodyPaint, view: BodyView) => {
  const g = GLASS[view];
  if (!g) return "";
  const [x, y, rx, ry] = g.at;
  const ring = (c: string, w: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  return (
    stroke(g.chain, p.line, 2.6) +
    stroke(g.chain, GOLD, 1.3) +
    ring(p.line, 2.9) +
    ring(GOLD, 1.7)
  );
};
const BOW: Partial<Record<BodyView, readonly [number, number, number]>> = {
  front: [50, 84.6, 1],
  front3q: [35, 85.2, 0.95],
  side: [22, 72.8, 0.76],
};
const bow = (p: BodyPaint) => {
  const d =
    "M0 -1.6C-4 -6 -9.6 -6 -10 -4C-10.6 -1 -10.6 2 -10 4.6C-9 6.6 -4 5 0 1.6C4 5 9 6.6 10 4.6C10.6 2 10.6 -1 10 -4C9.6 -6 4 -6 0 -1.6Z";
  return (
    fill(d, SILK) +
    fill("M0 1.6C4 5 9 6.6 10 4.6V0Q4 1 0 0Z", deep(SILK), 0.6) +
    stroke(d, p.line, 1.6) +
    `<rect x="-2.4" y="-2.8" width="4.8" height="5.6" rx="1.8" fill="${lit(SILK, 0.35)}" stroke="${p.line}" stroke-width="1.4"/>`
  );
};
/** A waistcoat's check. */
const check = (color: string, light: string) => {
  let a = "",
    b = "";
  for (let i = -4; i <= 4; i++)
    a += `M${f(50 + i * 4)} 26Q${f(50 + i * 9)} 44 ${f(50 + i * 8.4)} 80`;
  for (let y = 38; y < 78; y += 8.6) b += `M12 ${y}Q50 ${f(y + 7)} 88 ${y}`;
  return stroke(a + b, color, 3.4, 0.55) + stroke(a + b, light, 0.9, 0.8);
};
/** Behind, the waistcoat's strap and its gold buckle; at its side a watch. */
const strap = (p: BodyPaint) => {
  const half = "M-19 -5C-12 -4 -7 -2 -4 -2V4C-8 4 -13 5 -19 7Z";
  const cloth = lit(p.c.accent, 0.4);
  const side = fill(half, cloth) + stroke(half, p.line, 1.6);
  return (
    side +
    put(side, 0, 0, { sx: -1, sy: 1 }) +
    `<rect x="-6.4" y="-6" width="12.8" height="13" rx="2.6" fill="none" stroke="${p.line}" stroke-width="5"/>` +
    `<rect x="-6.4" y="-6" width="12.8" height="13" rx="2.6" fill="none" stroke="${GOLD}" stroke-width="2.8"/>` +
    stroke("M-6 0.6H4", p.line, 3.6) +
    stroke("M-6 0.6H3.6", lit(GOLD, 0.6), 1.7)
  );
};
const watch = (p: BodyPaint) =>
  stroke("M-15 -8Q-8 4 0 -3", p.line, 3.2) +
  stroke("M-15 -8Q-8 4 0 -3", GOLD, 1.6) +
  `<circle cx="1" cy="3" r="6.4" fill="${GOLD}" stroke="${p.line}" stroke-width="1.7"/>` +
  oval(1, 3, 4.3, 4.3, "#fffaf0") +
  stroke("M1 3V0M1 3L3.2 4.2", p.line, 1.2) +
  // The waistcoat's button its chain hangs from.
  `<circle cx="-15" cy="-8.4" r="2.7" fill="${GOLD}" stroke="${p.line}" stroke-width="1.4"/>` +
  oval(-15.7, -9.2, 0.9, 0.7, "#fff", 0.9);

/** Gentleman: a top hat, a monocle, the shell buttoned into a waistcoat. */
const draw: LookDraw = (p, view) => {
  const at = CROWN[view];
  const tie = BOW[view];
  const { x, half } = domeOf(view);
  return {
    body: {
      shell: {
        dome: p.c.accent,
        smooth: true,
        on: overDome(
          view,
          check(deep(p.c.accent), lit(p.c.body, 0.5)) +
            oval(35, 42, 11, 6, "#fff", 0.16, -24),
        ),
        rim: lit(p.c.accent, 0.5),
        onRim: stroke(
          `M${f(x - half * 1.1)} 73.4Q${x} 81.4 ${f(x + half * 1.1)} 73.4`,
          GOLD,
          2.6,
        ),
      },
    },
    behind: pastShell(view, topHat(p, view), 4),
    hat: at && put(topHat(p, view), at.x, at.y, { turn: -5, sx: at.k * 0.94 }),
    on: {
      body: isBehind(view)
        ? onDome(view, strap(p), 50, 52, { size: 0.96 })
        : view === "side"
          ? onDome(view, watch(p), 54, 56)
          : "",
      ...(at && {
        head: monocle(p, view) + put(bow(p), tie![0], tie![1], { sx: tie![2] }),
      }),
    },
  };
};
export const gentleman: SkinLook = { draw, hatAt: HAT_AT };
