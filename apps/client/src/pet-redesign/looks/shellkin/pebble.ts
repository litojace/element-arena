import type { BodyPaint } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { domeOf, overDome } from "./dome";

/** The stones, low to high: left, right, top, foot, how light (-1: quartz). */
const STONES = [
  [17, 83, 60.6, 79, 0.05],
  [18.6, 80.4, 49, 60.8, -1],
  [22.4, 78.4, 38, 49.2, 0],
  [30, 71, 26, 38.2, 0.4],
] as const;
/** The flecks in the quartz. */
const FLECKS = "M27 54.6L31 52.6M44 57.4L49 55.6M60 55L63 57.6M71 53.4L75 55";
const stone = (
  p: BodyPaint,
  [l, r, y0, y1, light]: (typeof STONES)[number],
) => {
  const h = (y1 - y0) / 2;
  const c = light < 0 ? "#fbfdff" : lit(mix(p.c.accent, p.c.body, 0.45), light);
  const d = `M${l} ${f(y0 + h)}Q${l} ${f(y0 + 0.4)} ${f(l + 9)} ${f(y0 + 0.4)}Q50 ${f(y0 + 3.4)} ${f(r - 9)} ${f(y0 + 0.4)}Q${r} ${f(y0 + 0.4)} ${r} ${f(y0 + h)}Q${r} ${f(y1 - 0.4)} ${f(r - 9)} ${f(y1 - 0.4)}Q50 ${f(y1 + 2.6)} ${f(l + 9)} ${f(y1 - 0.4)}Q${l} ${f(y1 - 0.4)} ${l} ${f(y0 + h)}Z`;
  return (
    fill(d, c) +
    fill(
      `M${l} ${f(y0 + h)}Q50 ${f(y0 + h + 5)} ${r} ${f(y0 + h)}V${f(y1 + 3)}H${l}Z`,
      deep(c),
      0.45,
    ) +
    oval(l + 15, y0 + 4, 8, 1.6, "#fff", 0.55, 6)
  );
};

/** Pebble: a cairn of river stones, one of them white quartz. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const c = lit(p.c.body, 0.3);
  return {
    body: {
      shell: {
        dome: deep(deep(p.c.accent)),
        smooth: true,
        on: overDome(
          view,
          STONES.map((s) => stone(p, s)).join("") +
            stroke(FLECKS, p.c.trim, 1.8),
        ),
        rim: lit(p.c.belly, 0.2),
      },
    },
    // The last little one, balanced on top.
    on: {
      body: put(
        `<path d="M-9 0C-9 -6 -4 -7.6 1 -7.4C7 -7.2 10 -4.4 9.4 0C8 3.4 -8 3.4 -9 0Z" fill="${c}" stroke="${p.line}" stroke-width="1.9"/>` +
          fill("M-9 0Q0 3 9.4 0C8 3.4 -8 3.4 -9 0Z", deep(c), 0.6) +
          oval(-3, -4.4, 3, 1.2, "#fff", 0.7, -10),
        x + 1,
        top - 0.4,
      ),
    },
  };
};
export const pebble: SkinLook = { draw };
