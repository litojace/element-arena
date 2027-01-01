import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { domeOf, isBehind, onDome, overDome } from "./dome";
import { hood, hoodInside, hoodShade } from "./hood";

const BRASS = "#dc9a45";
const STEEL = "#dfe9ee";
const bolt = (p: BodyPaint, x: number, y: number, r = 1.7) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${lit(BRASS, 0.7)}" stroke="${p.line}" stroke-width="1.1"/>`;
/** The bolts round the helmet, and the light on its brow, in each view. */
const BOLTS: Partial<
  Record<
    BodyView,
    { at: readonly (readonly [number, number])[]; light: string }
  >
> = {
  front: {
    at: [
      [30.6, 60],
      [69.4, 60],
      [34.4, 80],
      [65.6, 80],
      [41, 50.8],
      [59, 50.8],
    ],
    light: "",
  },
  front3q: {
    at: [
      [52, 60],
      [53.4, 70],
      [48.4, 79.4],
      [42, 51.4],
      [24, 51.6],
    ],
    light: "",
  },
  side: {
    at: [
      [29.6, 47],
      [32.6, 58],
      [29, 67],
      [19.4, 43.6],
    ],
    light: "M12.6 44.4Q15.6 42.4 19 42.4",
  },
};
const helmet = (p: BodyPaint, view: BodyView) => {
  const b = BOLTS[view];
  if (!b) return "";
  return (
    hood(
      p,
      view,
      BRASS,
      hoodShade(view, deep(BRASS)) + stroke(b.light, "#fff3cf", 2.6, 0.95),
      lit(BRASS, 0.5),
      2.4,
    ) + b.at.map(([x, y]) => bolt(p, x, y)).join("")
  );
};
/** The tap on its tank, under a red wheel. */
const valve = (p: BodyPaint) =>
  form(p, "valve", "M-4.6 0V-5Q0 -6.6 4.6 -5V0Q0 1.6 -4.6 0Z", BRASS, "", {
    w: 1.6,
  }) +
  stroke("M-7.4 -6.4H7.4", p.line, 4.6) +
  stroke("M-7.4 -6.4H7.4", "#e5484d", 2.4);
/** The tank's gauge. */
const gauge = (p: BodyPaint) =>
  `<circle r="8.4" fill="${BRASS}" stroke="${p.line}" stroke-width="1.8"/>` +
  oval(0, 0, 5.9, 5.9, "#fbfdff") +
  stroke("M-4 1.6A4.3 4.3 0 0 1 1 -4.2", "#4fb676", 1.7) +
  stroke("M2.6 -3.5A4.3 4.3 0 0 1 4 1.6", "#e5484d", 1.7) +
  stroke("M0 1.4L-2.4 -2", p.line, 1.5) +
  oval(0, 1.4, 1.1, 1.1, p.line);

/** Deep Diver: a brass helmet, its shell the yellow tank it breathes from. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const tank = mix(p.c.trim, p.c.accent, 0.12);
  const band = (y: number) => {
    const d = `M10 ${y}Q50 ${y + 9} 90 ${y}`;
    return (
      stroke(d, p.line, 8.6) +
      stroke(d, STEEL, 5.6) +
      stroke(`M14 ${f(y - 0.4)}Q50 ${f(y + 7.6)} 86 ${f(y - 0.4)}`, "#fff", 1.3)
    );
  };
  return {
    body: {
      shell: {
        dome: tank,
        smooth: true,
        on: overDome(
          view,
          fill("M66 20Q84 50 70 84H100V20Z", deep(tank), 0.5) +
            stroke("M28 52Q30 39 42 33", "#fff", 3.4, 0.85) +
            band(43) +
            band(60),
        ),
        rim: mix(p.c.accent, deep(p.c.accent), 0.4),
      },
    },
    ...(!isBehind(view) && {
      behind: { head: hoodInside(view, deep(deep(BRASS))) },
    }),
    on: {
      body:
        put(valve(p), x, top + 2, { sx: 1.2 }) +
        (isBehind(view)
          ? onDome(view, gauge(p), 50, 57, { size: 1.05 })
          : view === "side"
            ? onDome(view, gauge(p), 55, 58, { size: 0.9 })
            : ""),
      ...(isBehind(view) ? {} : { head: helmet(p, view) }),
    },
  };
};
export const diver: SkinLook = { draw };
