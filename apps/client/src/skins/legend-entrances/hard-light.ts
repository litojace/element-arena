import { mix } from "../fx-timing";
import {
  cutStar,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/** Nova Vanguard's light, solid enough to fly on (hero-loop.ts). */
export const LIGHT = {
  ink: 0x0f3f8a,
  base: 0x35c8ff,
  lit: 0xd6f6ff,
};
export const GOLD = {
  ink: 0x6a3606,
  base: 0xffc23a,
  lit: 0xfff0a4,
  shade: 0xd98a1c,
};
const STEEL = { ink: 0x14203c, lit: 0xf4f9ff, base: 0xb9c9e4, shade: 0x6f86b4 };

/** A point of the track: where, how wide, and square to the way it runs. */
export interface Rail {
  at: Pt;
  wide: number;
  across: Pt;
}
/** One panel of the track between two of its rails: gold rims, a white-hot middle. */
export function drawPanel(
  g: G,
  s: Stage,
  a: Rail,
  b: Rail,
  /** 1 as it was laid; less, drawn in to its own middle. */
  size: number,
  /** How bright: 1 as the light runs over it. */
  shine: number,
  plain: boolean,
) {
  const c = { x: (a.at.x + b.at.x) / 2, y: (a.at.y + b.at.y) / 2 },
    // Its middle runs ahead of its edges: an arrow, pointing the way they flew.
    p = (r: Rail, v: number) => {
      const ahead = (0.45 - Math.abs(v)) * r.wide * 0.8;
      return s.at({
        x: mix(
          c.x,
          r.at.x + r.across.x * r.wide * v + r.across.y * ahead,
          size,
        ),
        y: mix(
          c.y,
          r.at.y + r.across.y * r.wide * v - r.across.x * ahead,
          size,
        ),
      });
    },
    band = (v0: number, v1: number) => {
      const vs = v0 < 0 && v1 > 0 ? [v0, 0, v1] : [v0, v1];
      return [...vs.map((v) => p(a, v)), ...vs.reverse().map((v) => p(b, v))];
    };
  solidShape(g, band(-1, 1), LIGHT.base, LIGHT.ink, 1.4 * s.u);
  g.fillStyle(LIGHT.lit).fillPoints(band(-0.5, 0.5), true);
  if (!plain) {
    g.fillStyle(0xffffff).fillPoints(band(-0.2, 0.2), true);
    g.fillStyle(GOLD.lit).fillPoints(band(-1, -0.78), true);
    g.fillStyle(GOLD.base).fillPoints(band(0.76, 1), true);
  }
  if (shine > 0)
    g.fillStyle(0xffffff, 0.9 * shine).fillPoints(band(-1, 1), true);
}

/** The hero as they come: a star of light with two swept steel wings. */
export function drawHeroStar(
  g: G,
  o: Pt,
  heading: number,
  u: number,
  alpha: number,
) {
  if (alpha <= 0 || u <= 0) return;
  const p = turned(o, heading, u);
  for (const way of [-1, 1]) {
    solidShape(
      g,
      [p(9, way * 3), p(-4, way * 15), p(-17, way * 19), p(-9, way * 6)],
      way < 0 ? STEEL.lit : STEEL.base,
      STEEL.ink,
      1.4 * u,
      alpha,
    );
    g.fillStyle(LIGHT.base, alpha).fillPoints(
      [p(0, way * 7), p(-5, way * 12), p(-12, way * 15), p(-6, way * 7)],
      true,
    );
  }
  cutStar(
    g,
    o.x,
    o.y,
    16 * u,
    { ink: GOLD.ink, lit: 0xffffff, shade: GOLD.base },
    alpha,
    heading + Math.PI / 2,
  );
}
