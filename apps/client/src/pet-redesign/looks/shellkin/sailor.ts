import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { CROWN, domeOf, HAT_AT, pastShell } from "./dome";

const CLOTH = "#fdfbf3";
const RED = "#e5484d";
/** A round sailor's cap, (0, 0) where it sits on its head. */
function cap(p: BodyPaint, view: BodyView) {
  const navy = p.c.accent;
  const c = view === "side" ? 2 : view === "front3q" ? -2 : 0;
  return (
    // Two ribbons, streaming off behind it.
    fill("M13 -2C19 -4 22 1 27 -1L25.4 4.4L28 8C22 9 18 5 12 4Z", navy) +
    stroke(
      "M13 -2C19 -4 22 1 27 -1L25.4 4.4L28 8C22 9 18 5 12 4",
      p.line,
      1.5,
    ) +
    form(
      p,
      `cap-${view}`,
      "M-16.6 -5C-21 -13 -11 -17.4 1 -17C13 -17 21 -12 17 -5Q0 -8.4 -16.6 -5Z",
      CLOTH,
      shade([-4, -11, 17, 9], "#c9cfe0", 0.7) +
        stroke(
          "M-9 -13Q-10 -9 -8 -6M8 -13.4Q10 -9 8.6 -6",
          "#c3cadb",
          1.3,
          0.9,
        ),
      { w: 1.8 },
    ) +
    form(
      p,
      `band-${view}`,
      "M-16.6 -5.6Q0 -9.4 16.6 -5.6L15.8 1.4Q0 -2.6 -15.8 1.4Z",
      navy,
      stroke("M-16 -1Q0 -4.8 16 -1", CLOTH, 1.2),
      { w: 1.7 },
    ) +
    `<circle cx="${c}" cy="-17.4" r="2.9" fill="${RED}" stroke="${p.line}" stroke-width="1.5"/>` +
    oval(c - 0.8, -18.3, 0.9, 0.7, "#fff", 0.8)
  );
}
/** An anchor, its ring at the top, about 20 high. */
const anchor = (p: BodyPaint, w: number, color: string) => {
  const d =
    "M0 -5.4V9M-4.6 -2.4H4.6M-9 2.4Q-8 9.6 0 10Q8 9.6 9 2.4M-11 4.6L-9 1.6L-6 3.6M11 4.6L9 1.6L6 3.6";
  const ring = (o: string, sw: number) =>
    `<circle cx="0" cy="-8" r="2.6" fill="none" stroke="${o}" stroke-width="${f(sw)}"/>`;
  return (
    stroke(d, p.line, w + 2.6) +
    ring(p.line, w + 2) +
    stroke(d, color, w) +
    ring(color, w * 0.8)
  );
};
/** The square collar over its shoulders, as the shell's crown shows it. */
function collar(p: BodyPaint, view: BodyView) {
  const { x, half, top } = domeOf(view);
  const at = (n: number) => f(x + n * half);
  const back = view === "back" || view === "back3q";
  const low = back ? 10 : 9;
  const d = `M${at(-0.62)} 20H${at(0.62)}L${at(0.7)} ${f(top + low + 2)}Q${at(0)} ${f(top + low + 5)} ${at(-0.7)} ${f(top + low + 2)}Z`;
  const trim = `M${at(-0.62)} ${f(top + low - 1)}Q${at(0)} ${f(top + low + 1.4)} ${at(0.62)} ${f(top + low - 1)}`;
  return (
    fill(d, CLOTH) +
    fill(
      `M${at(0.3)} 20H${at(0.62)}L${at(0.7)} ${f(top + low + 2)}L${at(0.36)} ${f(top + low + 3)}Z`,
      "#c9cfe0",
      0.6,
    ) +
    stroke(trim, lit(p.c.accent, 0.3), 1.8) +
    stroke(d, p.line, 1.8)
  );
}
/** Its neckerchief, tied under its chin. */
const KNOT: Partial<Record<BodyView, readonly [number, number, number]>> = {
  front: [50, 83.4, 1],
  front3q: [35.4, 84, 0.94],
  side: [21, 71.4, 0.76],
};
const knot = (p: BodyPaint) =>
  fill("M-1 0L-7 7.4L-2.4 6.6L0 9.4L2.4 6.6L7 7.4L1 0Z", RED) +
  fill("M0 0L2.4 6.6L7 7.4L1 0Z", deep(RED), 0.6) +
  stroke("M-1 0L-7 7.4L-2.4 6.6L0 9.4L2.4 6.6L7 7.4L1 0Z", p.line, 1.5) +
  fill("M-13 -4.4Q0 1.6 13 -4.4L12 .4Q0 5.4 -12 .4Z", RED) +
  stroke("M-13 -4.4Q0 1.6 13 -4.4L12 .4Q0 5.4 -12 .4Z", p.line, 1.5) +
  `<rect x="-3" y="-1.8" width="6" height="5" rx="2" fill="${lit(RED, 0.3)}" stroke="${p.line}" stroke-width="1.4"/>`;

/** Sailor: a navy shell in a sailor's collar, its anchor on the middle plate. */
const draw: LookDraw = (p, view) => {
  const { x, half, top } = domeOf(view);
  const at = CROWN[view];
  const tie = KNOT[view];
  const behind = view === "back" || view === "back3q";
  // The middle plate, between the collar and the rim; the head hides it in front.
  const mark =
    view === "side"
      ? put(anchor(p, 2.3, CLOTH), x + half * 0.16, top + 21.6, { sx: 0.86 })
      : behind
        ? put(anchor(p, 2.6, CLOTH), x, top + half * 0.74, {
            sx: half * 0.0268,
          })
        : "";
  return {
    body: {
      shell: {
        on: collar(p, view) + mark,
        rim: CLOTH,
        onRim: stroke(
          `M${f(x - half * 1.1)} 74.4Q${x} 82.4 ${f(x + half * 1.1)} 74.4`,
          lit(p.c.accent, 0.3),
          1.8,
        ),
      },
    },
    behind: pastShell(view, cap(p, view), 5),
    hat: at && put(cap(p, view), at.x, at.y, { turn: -5, sx: at.k }),
    on:
      at && tie
        ? {
            head: put(knot(p), tie[0], tie[1], { sx: tie[2] }),
          }
        : {},
  };
};
export const sailor: SkinLook = { draw, hatAt: HAT_AT };
