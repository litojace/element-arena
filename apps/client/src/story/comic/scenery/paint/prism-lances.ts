/**
 * The prism lances' light (chapter 5, `ch5.picture`): long beams over the
 * roofs, their colors side by side and white-hot down the middle, as on the
 * Lancer's Court's floor (lancers-court-floor.ts); and the light one
 * gathers in before it flies.
 */
import {
  LANCE_BOX,
  LANCE_COURT,
  LANCE_LEANS,
  LANCE_SPARK,
} from "../prism-lances-places";
import {
  blob,
  clamp01,
  css,
  fbm,
  mix,
  pen,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { PROM } from "./promenade-palette";
import { TAU, glint } from "./promenade-props";
import type { ScenerySet } from "./scene-picture";

/** The prism's colors, strong enough to show on a bright sky and marble. */
const deep = ([r, g, b]: RGB): RGB => {
  const pale = Math.min(r, g, b);
  const strong = (v: number) => 255 - (255 - v) * (150 / (255 - pale));
  return [strong(r), strong(g), strong(b)];
};
const COLORS = PROM.prism.map(deep);

/** One beam leaning `lean` from straight up, wider the further it goes. */
function lance(c: Ctx, lean: number) {
  const { x: bx, y: by, w, h } = LANCE_BOX;
  const n = COLORS.length;
  const ux = Math.sin(lean),
    uy = -Math.cos(lean);
  texture(c, 0, 0, w, h, 1.5, (px, py) => {
    const x = bx + px - LANCE_COURT.x,
      y = by + py - LANCE_COURT.y;
    const far = x * ux + y * uy;
    if (far < 0) return [0, 0, 0, 0];
    const off = (x * -uy + y * ux) / (26 + far * 0.082);
    const edge = clamp01((1 - Math.abs(off)) * 5);
    if (!edge) return [0, 0, 0, 0];
    const at = ((off + 1) / 2) * n - 0.5;
    const i = Math.max(0, Math.min(n - 2, Math.floor(at)));
    const band = mix(COLORS[i], COLORS[i + 1], clamp01(at - i));
    const hot = clamp01(1 - Math.abs(off) * 2.4);
    const flow = 0.86 + fbm(off * 3, far / 240, 91, 2) * 0.22;
    const thin = 1 - clamp01(far / 1700) * 0.5;
    const a = clamp01(edge * flow * thin * (0.74 + hot * 0.2));
    return [...mix(band, PROM.white, hot * 0.92), Math.round(a * 255)];
  });
}

/** Light drawn in to a point: streaks in, rings of color, a white heart. */
function spark(c: Ctx) {
  const x = LANCE_SPARK.w / 2,
    y = LANCE_SPARK.h / 2;
  blob(c, x, y, 118, 118, PROM.white, 0.62);
  COLORS.forEach((col, i) => {
    c.beginPath();
    c.arc(x, y, 34 + i * 5.2, 0, TAU);
    c.lineWidth = pen(6.4);
    c.strokeStyle = css(col, 0.95 - i * 0.05);
    c.stroke();
  });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + (i % 3) * 0.05,
      from = 74 + ((i * 37) % 34),
      to = from - 18 - (i % 4) * 5;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from);
    c.lineTo(x + Math.cos(a) * to, y + Math.sin(a) * to);
    c.lineWidth = pen(i % 2 ? 4.4 : 6);
    c.lineCap = "round";
    c.strokeStyle = css(COLORS[i % COLORS.length], 0.95);
    c.stroke();
  }
  blob(c, x, y, 40, 40, PROM.white, 1);
  glint(c, x, y, 46);
}

const beam = (lean: number) => ({
  w: LANCE_BOX.w,
  h: LANCE_BOX.h,
  scale: 1,
  paint: (c: Ctx) => lance(c, lean),
});

export const PRISM_LANCES_SET: ScenerySet = {
  id: "prism-lances",
  pictures: {
    "prism-lance-first": beam(LANCE_LEANS[0]),
    "prism-lance-second": beam(LANCE_LEANS[1]),
    "prism-lance-third": beam(LANCE_LEANS[2]),
    "prism-lance-spark": { ...LANCE_SPARK, scale: 2, paint: spark },
  },
};
