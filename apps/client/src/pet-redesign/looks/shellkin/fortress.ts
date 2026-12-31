import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put, ring, spotOn } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { CROWN, domeOf, HAT_AT, pastShell } from "./dome";

const DARK = "#7a4a12";
const GEMS = ["#3fb8ff", "#5fe0a0", "#ff6f91", "#a98bff"] as const;
/** A cut gem in its setting, (0, 0) its middle. */
const gem = (p: BodyPaint, r: number, color: string) =>
  `<path d="M0 ${f(-r * 1.25)}L${r} ${f(-r * 0.3)}V${f(r * 0.7)}L0 ${f(r * 1.25)}L${-r} ${f(r * 0.7)}V${f(-r * 0.3)}Z" fill="${color}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
  fill(
    `M0 ${f(-r * 1.25)}L${r} ${f(-r * 0.3)}L0 0L${-r} ${f(-r * 0.3)}Z`,
    lit(color, 0.7),
    0.8,
  ) +
  fill(
    `M0 ${f(r * 1.25)}L${r} ${f(r * 0.7)}V${f(-r * 0.3)}L0 0Z`,
    deep(color),
    0.45,
  );
/** Stones of the wall: courses, and the joints between them. */
function masonry(view: BodyView, color: string) {
  const { x, half, top } = domeOf(view);
  let d = "";
  for (let i = 0; i < 5; i++) {
    const y = 68 - i * 6.6;
    if (y < top + 4) break;
    d += `M${f(x - half * 1.2)} ${f(y - 1.6)}Q${x} ${f(y + 3.4)} ${f(x + half * 1.2)} ${f(y - 1.6)}`;
    for (let k = -4; k <= 4; k++) {
      const n = (k + (i % 2 ? 0.5 : 0)) * 0.27;
      const px = x + n * half;
      d += `M${f(px)} ${f(y + 1.6 - 2.6 * n * n)}v-6`;
    }
  }
  return stroke(d, color, 1.3, 0.55);
}
/** A round tower with a crown of battlements, its foot at (0, 0). */
const tower = (p: BodyPaint, h: number, i: number) => {
  const gold = p.c.accent;
  return (
    form(
      p,
      `tower-${i}`,
      `M-6 0V${-h}H6V0Q0 3 -6 0Z`,
      lit(gold, 0.3),
      fill(`M1.6 ${-h}H7V4H1.6Z`, deep(gold), 0.5) +
        stroke(`M-3.8 ${-h + 2}V-1`, "#fff8d0", 1.6, 0.8),
      { w: 1.7 },
    ) +
    `<path d="M-1.6 ${f(-h * 0.34)}v-3.4a1.6 1.9 0 0 1 3.2 0v3.4Z" fill="${DARK}"/>` +
    form(
      p,
      `top-${i}`,
      `M-8 ${-h}V${-h - 8}H-4.4V${-h - 5}H-1.8V${-h - 8}H1.8V${-h - 5}H4.4V${-h - 8}H8V${-h}Q0 ${-h + 2.6} -8 ${-h}Z`,
      lit(gold, 0.46),
      fill(`M2.4 ${-h - 9}H9V${-h + 3}H2.4Z`, deep(gold), 0.4),
      { w: 1.7 },
    )
  );
};
/** Its banner, hung over the back gate: on the shell, below the battlements. */
const banner = (p: BodyPaint, view: BodyView) => {
  const red = p.c.trim;
  return form(
    p,
    `banner-${view}`,
    "M-8.6 -13Q0 -11 8.6 -13V7L4.4 11.4L0 7.6L-4.4 11.4L-8.6 7Z",
    red,
    fill("M2 -14H10V14H2Z", deep(red), 0.45) +
      stroke("M-8.6 -10.4Q0 -8.4 8.6 -10.4", "#ffe08a", 2) +
      // A shell in gold: its own coat of arms.
      fill("M-5 3C-6 -6 6 -6 5 3Q0 6 -5 3Z", "#ffe08a") +
      stroke("M0 -3.8V4M-2.6 -2.6L-3 3.4M2.6 -2.6L3 3.4", red, 1.1),
    { w: 1.7 },
  );
};
const gate = (p: BodyPaint) =>
  `<path d="M-7.6 9V-2C-7.6 -11 7.6 -11 7.6 -2V9Z" fill="${DARK}" stroke="${p.line}" stroke-width="1.8" stroke-linejoin="round"/>` +
  stroke("M-3.8 -7V9M0 -8.6V9M3.8 -7V9M-7 -1H7M-7 4H7", "#ffdf80", 1.3, 0.95);
/** The keep's flag, standing on the top of it: (0, 0) its foot. */
const flag = (p: BodyPaint) =>
  stroke("M0 0V-17", p.line, 3.6) +
  stroke("M0 0V-16.6", "#fff0b0", 1.6) +
  form(
    p,
    "flag",
    "M0.8 -17C6 -20 10 -14 17 -17L14.4 -12L17 -7C10 -4.6 6 -10 0.8 -7Z",
    p.c.trim,
    fill("M8 -20H18V-3H8Z", deep(p.c.trim), 0.35),
    { w: 1.6 },
  ) +
  `<circle cx="0" cy="-18" r="1.9" fill="#ffe08a" stroke="${p.line}" stroke-width="1.2"/>`;
/** Its helm: a tower's crown, battlements and all, a ruby at the brow. */
function helm(p: BodyPaint, view: BodyView) {
  const gold = p.c.accent;
  const m = view === "side" ? -7 : view === "front3q" ? -5 : 0;
  const merlon = (x: number, w: number, up: number) =>
    `L${f(x - w)} ${f(up)}V${f(up - 6)}H${f(x + w)}V${f(up)}`;
  return (
    form(
      p,
      `helm-${view}`,
      `M-17.4 3.6L-18.4 -8V-13.4H-13V-8.6${merlon(-6.6, 2.8, -9)}${merlon(2.4, 2.8, -9)}${merlon(10.4, 2.6, -8.8)}V-8.6H14.2V-13.4H18.4V-8L17.4 3.6Q0 -4 -17.4 3.6Z`,
      lit(gold, 0.72),
      shade([-5, -7, 17, 13], deep(gold), 0.34) +
        stroke("M-18 -5.4Q0 -10.4 18 -5.4", deep(gold), 1.3, 0.6) +
        stroke("M-15.6 -10V0", "#fff8d0", 1.7, 0.8),
      { w: 1.8 },
    ) +
    stroke("M-17 2.4Q0 -5 17 2.4", p.line, 5) +
    stroke("M-17 2.4Q0 -5 17 2.4", "#ffe08a", 2.8) +
    // (Its ruby is at the brow: none from behind.)
    (view === "back" || view === "back3q"
      ? ""
      : put(gem(p, 3.4, p.c.trim), m, -3))
  );
}

/**
 * Its towers in each view: how far round they stand (three-quarters, less
 * than the body, so none hides its gate) and how far apart, clear of the
 * crown on its head.
 */
const TOWERS: Record<BodyView, { round: number; apart: number }> = {
  front: { round: 0, apart: 0.92 },
  front3q: { round: -30, apart: 0.88 },
  side: { round: -90, apart: 0.72 },
  back3q: { round: -175, apart: 0.88 },
  back: { round: -180, apart: 0.92 },
};
/** Golden Fortress: a castle on four stout legs. */
const draw: LookDraw = (p, view) => {
  const { x, half, top } = domeOf(view);
  const gold = p.c.accent;
  const behind = view === "back" || view === "back3q";
  const at = CROWN[view];
  // A tower at each corner, seen from every side; one right behind its
  // head or another tower is left out, not half hidden.
  const towers = ring(
    spotOn("front", {
      x,
      y: top + 14,
      rx: half * TOWERS[view].apart,
      ry: 0,
      tip: 6,
    }),
    4,
    45 + TOWERS[view].round,
  )
    .filter(
      (s, _, all) =>
        (view !== "front3q" || s.x > 34) &&
        (s.z >= 0 || !all.some((o) => o.z >= 0 && Math.abs(o.x - s.x) < 3)),
    )
    .map((s) => ({
      ...s,
      svg: put(tower(p, 12 + (s.z < 0 ? 1 : 0), s.i), s.x, s.y, {
        sx: s.z < 0 ? 0.86 : 1,
      }),
    }));
  // Its back gate and banner: on the middle plate, turned with the shell.
  const mid =
    view === "side"
      ? put(gem(p, 4.4, GEMS[0]), x + half * 0.06, top + 22) +
        put(gem(p, 3.2, GEMS[2]), x - half * 0.42, top + 24) +
        put(gem(p, 3.2, GEMS[1]), x + half * 0.54, top + 24)
      : behind
        ? put(gate(p), x, 65) +
          put(banner(p, view), x, top + 13.6, { sx: 0.96 }) +
          put(gem(p, 3.4, GEMS[0]), x - half * 0.56, top + 23) +
          put(gem(p, 3.4, GEMS[2]), x + half * 0.56, top + 23)
        : put(gem(p, 3.2, GEMS[0]), x - half * 0.76, top + 22) +
          put(gem(p, 3.2, GEMS[1]), x + half * 0.76, top + 22);
  return {
    behind: {
      body:
        (pastShell(view, helm(p, view)).body ?? "") +
        towers
          .filter((s) => s.z < 0)
          .map((s) => s.svg)
          .join(""),
    },
    body: {
      shell: {
        dome: mix(gold, lit(gold, 0.4), 0.5),
        smooth: true,
        on:
          oval(x - half * 0.36, top + 13, half * 0.5, 11, "#fff3b0", 0.6) +
          masonry(view, deep(gold)) +
          mid,
        rim: lit(gold, 0.5),
        onRim: stroke(
          `M${f(x - half * 1.1)} 73.4Q${x} 81.4 ${f(x + half * 1.1)} 73.4`,
          deep(gold),
          3,
          0.5,
        ),
      },
    },
    on: {
      body: towers
        .filter((s) => s.z >= 0)
        .map((s) => s.svg)
        .join(""),
    },
    hat: at && put(helm(p, view), at.x, at.y, { sx: at.k * 0.92 }),
    top: put(flag(p), x, top + 1),
    topUnder: "body",
  };
};
const foot = (view: BodyView) => [domeOf(view).x, domeOf(view).top] as const;
export const fortress: SkinLook = {
  draw,
  hatAt: HAT_AT,
  pivot: {
    front: foot("front"),
    front3q: foot("front3q"),
    side: foot("side"),
    back3q: foot("back3q"),
    back: foot("back"),
  },
};
