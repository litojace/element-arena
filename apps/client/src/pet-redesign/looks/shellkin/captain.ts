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

const GOLD = "#ffc94d";
const BUTTON: Partial<
  Record<BodyView, readonly [number, number, { sx: number; sy: number }]>
> = {
  front: [0, -8.6, { sx: 1, sy: 1 }],
  front3q: [-6.4, -7.8, { sx: 0.84, sy: 1 }],
  side: [-12.4, -5.8, { sx: 0.6, sy: 0.94 }],
};
/** A cocked hat, its brim turned up in gold, a red plume: (0, 0) where it sits. */
const cocked = (p: BodyPaint, view: BodyView) => {
  const navy = p.c.accent;
  const brim =
    "M-21 -6.6C-15 -9.4 -8 -15 0 -20.4C8 -15 15 -9.4 21 -6.6C21.4 -2 17 1.6 11.4 0.4Q0 -3.4 -11.4 0.4C-17 1.6 -21.4 -2 -21 -6.6Z";
  const plume =
    "M9 -11C10 -20 16 -27 25 -27.6C28 -24 26.6 -21 24 -20C25.6 -17.4 23.4 -14.6 20.6 -14.4C20.4 -11 16 -8.6 11.6 -8.8Z";
  return (
    fill(plume, p.c.trim) +
    stroke("M11 -10.4Q15 -19 23.4 -25", lit(p.c.trim, 0.7), 1.5) +
    stroke(plume, p.line, 1.7) +
    form(
      p,
      `cocked-${view}`,
      brim,
      lit(navy, 0.14),
      shade([-4, -13, 19, 15], deep(navy), 0.7) +
        stroke(
          "M-20 -6.4C-15 -8.6 -8 -14 0 -19C8 -14 15 -8.6 20 -6.4",
          GOLD,
          3.4,
        ),
      { w: 1.9 },
    ) +
    // A round gold button on its front: turned with the hat, none behind.
    (isBehind(view)
      ? ""
      : put(
          `<circle r="3.7" fill="${GOLD}" stroke="${p.line}" stroke-width="1.5"/>` +
            oval(-1, -1.2, 1.3, 0.9, "#fff", 0.9),
          ...BUTTON[view]!,
        ))
  );
};
/** A ship's wheel in gold, eight handles. */
const wheel = (p: BodyPaint) => {
  let spokes = "";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    spokes += `M${f(Math.cos(a) * 3)} ${f(Math.sin(a) * 3)}L${f(Math.cos(a) * 14.6)} ${f(Math.sin(a) * 14.6)}`;
  }
  const ring = (r: number, c: string, w: number) =>
    `<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  return (
    stroke(spokes, p.line, 5) +
    ring(9.4, p.line, 6) +
    stroke(spokes, GOLD, 2.5) +
    ring(9.4, GOLD, 3.4) +
    ring(10, lit(GOLD, 0.8), 1) +
    `<circle r="3.4" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.6"/>` +
    oval(-0.9, -1, 1, 0.8, "#fff", 0.8)
  );
};
/** A round of jacket: planks of the deck, a red sash, brass buttons. */
const draw: LookDraw = (p, view) => {
  const { x, half } = domeOf(view);
  const at = CROWN[view];
  const wood = "#b06a3a";
  let seams = "";
  for (let i = -4; i <= 4; i++)
    seams += `M${f(50 + i * 5)} 26Q${f(50 + i * 9.6)} 46 ${f(50 + i * 8.6)} 80`;
  // The knot of its sash, at its left hip as it walks.
  const knot =
    fill("M-3 0L-9 11L-4 10L-1 14L2 3Z", p.c.trim) +
    stroke("M-3 0L-9 11L-4 10L-1 14L2 3", p.line, 1.6) +
    `<circle r="4.4" fill="${lit(p.c.trim, 0.25)}" stroke="${p.line}" stroke-width="1.6"/>`;
  return {
    body: {
      shell: {
        dome: wood,
        smooth: true,
        on: overDome(
          view,
          stroke(seams, deep(deep(wood)), 1.8, 0.75) +
            oval(34, 44, 13, 8, lit(wood, 0.7), 0.35, -26) +
            fill("M10 42Q50 54 90 42V34Q50 46 10 34Z", p.c.accent) +
            stroke("M10 34Q50 46 90 34M10 42Q50 54 90 42", GOLD, 1.8),
        ),
        rim: p.c.trim,
        onRim: stroke(
          `M${f(x - half * 1.1)} 74.4Q${x} 82 ${f(x + half * 1.1)} 74.4`,
          lit(p.c.trim, 0.55),
          1.7,
          0.9,
        ),
      },
    },
    behind: pastShell(view, cocked(p, view), 0),
    hat: at && put(cocked(p, view), at.x, at.y, { sx: at.k * 0.96 }),
    on: {
      body: isBehind(view)
        ? onDome(view, wheel(p), 50, 54, { size: 0.98 })
        : view === "side"
          ? onDome(view, wheel(p), 54, 56, { size: 0.78 })
          : put(knot, x + half * 0.84, 75),
    },
  };
};
export const captain: SkinLook = { draw, hatAt: HAT_AT };
