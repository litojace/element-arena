import type { BodyPaint } from "../../../pets/pet-bodies";
import { deep, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put } from "../around";
import { HAT_AT } from "../../quillpup-place";
import type { LookDraw, SkinLook } from "../look";
import { lens, pair } from "./goggles";
import { HOOD } from "./hood";
import { BACK_SIGN, isBehind } from "./mane";

const FLEECE = "#fff3da";
const BRASS = "#e2ab4e";
const SKY = "#7fcdf5";
/** Sheepskin along an edge: soft, a little uneven. */
const fleece = (p: BodyPaint, d: string, w = 6) =>
  stroke(d, p.line, w + 3) +
  stroke(d, FLEECE, w) +
  `<path d="${d}" fill="none" stroke="#dcc193" stroke-width="${w * 0.5}" stroke-linecap="round" stroke-dasharray=".2 4.4" opacity=".8"/>`;
/** The flying cap: leather over its crown and ears, the goggles pushed up. */
function cap(p: BodyPaint, view: "front" | "front3q" | "side") {
  const { x, k, lean, edge, rest } = HOOD[view];
  const c = p.c.trim;
  const strap = "M18 43Q50 30.6 82 43";
  const flat = { front: 1, front3q: 0.92, side: 0.7 }[view];
  return put(
    form(
      p,
      `cap-${view}`,
      edge + rest,
      c,
      shade([42, 42, 30, 25], deep(c), 0.55) +
        stroke(`M${50 + lean} 27V50`, deep(c), 1.4, 0.8) +
        stroke(
          `M${46 + lean} 27Q${45 + lean} 38 ${45.6 + lean} 50M${54 + lean} 27Q${55 + lean} 38 ${54.4 + lean} 50`,
          lit(c, 0.6),
          0.9,
          0.7,
        ) +
        oval(36, 33.6, 5.4, 2.4, "#fff", 0.35, -28) +
        stroke(strap, p.line, 5.6) +
        stroke(strap, deep(deep(c)), 3.2),
    ) +
      fleece(p, edge, 5) +
      put(
        view === "side" ? lens(p, 6, SKY, BRASS) : pair(p, 6, 8.6, SKY, BRASS),
        view === "side" ? 34 : 50 + lean * 1.2,
        view === "side" ? 37 : 36,
        { sx: flat, sy: 1, turn: view === "side" ? -24 : 0 },
      ),
    x - 50 * k,
    -3.4,
    { sx: k, sy: 1 },
  );
}
/** From behind: the cap's back, its strap buckled down the middle. */
function nape(p: BodyPaint) {
  const c = p.c.trim;
  const d =
    "M23.6 50C22 33 34 21.6 50 21.6C66 21.6 78 33 76.4 50Q50 61 23.6 50Z";
  const strap = "M50 21.6V50";
  return (
    form(
      p,
      "cap-back",
      d,
      c,
      shade([42, 36, 32, 27], deep(c), 0.55) +
        stroke("M37 23Q31 38 34 56M63 23Q69 38 66 56", deep(c), 1.4, 0.8) +
        oval(36, 29, 6, 2.6, "#fff", 0.35, -30) +
        stroke("M20 37Q50 47 80 37", p.line, 6) +
        stroke("M20 37Q50 47 80 37", deep(deep(c)), 3.6),
    ) +
    stroke(strap, p.line, 7.4) +
    stroke(strap, lit(c, 0.3), 4.8) +
    `<rect x="43.4" y="37.6" width="13.2" height="10.4" rx="2.6" fill="none" stroke="${p.line}" stroke-width="5"/>` +
    `<rect x="43.4" y="37.6" width="13.2" height="10.4" rx="2.6" fill="none" stroke="${BRASS}" stroke-width="2.8"/>` +
    stroke("M50 40V45", lit(BRASS, 0.6), 1.8) +
    fleece(p, "M23.6 50.6Q50 61.6 76.4 50.6", 5.6)
  );
}
/** The scarf's end in the wind, its foot at (0, 0). */
const tail = (p: BodyPaint) =>
  form(
    p,
    "scarf-tail",
    "M-2 -5C8 -8 14 0 22 -3C28 -5 32 -4 38 -7L37 2.6L41 6C34 9 28 7 22 9C13 11.6 6 6 -2 6Z",
    "#fffdf6",
    fill("M24 -8H31V12H24ZM34 -10H37V10H34Z", "#e2533f") +
      stroke("M2 1Q12 2 20 3", "#cfd6e6", 1.6, 0.8),
    { w: 1.8 },
  );
const WRAP: Record<"front" | "front3q" | "side", string> = {
  front: "M33.6 76.4Q50 83.4 66.4 76.4",
  front3q: "M32.4 77Q44 83.6 62 75.6",
  side: "M31.6 76.6Q42 83 60 74",
};
/** Sky Pilot: a sheepskin flying cap, goggles up, a scarf in the wind. */
const draw: LookDraw = (p, view) => {
  if (isBehind(view)) {
    const { x } = BACK_SIGN[view];
    return {
      on: {
        quills:
          put(tail(p), x + 1, 67, { turn: 24, sx: 0.58, sy: 0.8 }) +
          put(tail(p), x - 1, 67, { turn: -18, sx: -0.52, sy: 0.72 }) +
          `<ellipse cx="${x}" cy="67" rx="6.4" ry="5.4" fill="#fffdf6" stroke="${p.line}" stroke-width="1.8"/>` +
          stroke(`M${x - 2} 65Q${x} 67 ${x - 1} 70`, "#cfd6e6", 1.4) +
          put(nape(p), view === "back" ? 0 : 2, 0),
      },
    };
  }
  const v = view as keyof typeof WRAP;
  return {
    body: { hat: true },
    instead: v === "side" ? { earL: "" } : { earL: "", earR: "" },
    hat: cap(p, v),
    back: put(tail(p), v === "side" ? 58 : 64, 77, {
      turn: v === "side" ? -4 : -10,
      sx: 0.56,
      sy: 0.84,
    }),
    backOver: v === "front" ? undefined : "quills",
    on: {
      body:
        stroke(WRAP[v], p.line, 9) +
        stroke(WRAP[v], "#fffdf6", 6) +
        stroke(WRAP[v], "#cfd6e6", 1.1, 0.8),
    },
  };
};
export const pilot: SkinLook = { draw, hatAt: HAT_AT };
