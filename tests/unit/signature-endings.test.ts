import { describe, expect, it } from "vitest";
import { LEGEND_ENTRANCES } from "../../apps/client/src/skins/legend-entrances";
import { LEGEND_VICTORIES } from "../../apps/client/src/skins/legend-victories";
import {
  SIGNATURE_ENTRANCES,
  SIGNATURE_VICTORIES,
} from "../../apps/client/src/skins/signature";
import { pileHeight } from "../../apps/client/src/skins/signature/rockslide";
import type { DrawnVictory } from "../../apps/client/src/skins/signature/victory";
import type { G, Pt } from "../../apps/client/src/skins/signature/shapes";

/**
 * How a signature effect leaves (docs/signature-effects.md): a solid thing
 * sinks whole, folds away, leaves for the distance or fades. It never squashes,
 * shrinks to solid specks or leaves a lone sliver on the floor for its last
 * frames. What a Legendary skin brings never turns see-through where it
 * stands: the biggest solid shapes of a scene fade only once they are small.
 */
const LAST = 0.7;
/** Fainter than this it is fading, not standing there. */
const SOLID = 0.6;
/** The least height of what still stands, in effect units. */
const SLIVER = 8;

/** A Graphics that keeps each filled shape's points and strength. */
function shapesOf(draw: (g: G) => void) {
  const shapes: { pts: Pt[]; alpha: number }[] = [];
  let alpha = 1;
  const box = (x: number, y: number, w: number, h: number) => [
      { x, y },
      { x: x + w, y: y + h },
    ],
    keep = (pts: Pt[]) => shapes.push({ pts, alpha }),
    calls: Record<string, (...a: never[]) => void> = {
      fillStyle: (_: number, a = 1) => (alpha = a),
      fillPoints: (pts: Pt[]) => keep(pts),
      fillRect: (x: number, y: number, w: number, h: number) =>
        keep(box(x, y, w, h)),
      fillCircle: (x: number, y: number, r: number) =>
        keep(box(x - r, y - r, 2 * r, 2 * r)),
      fillEllipse: (x: number, y: number, w: number, h: number) =>
        keep(box(x - w / 2, y - h / 2, w, h)),
      fillTriangle: (...[a, b, c, d, e, f]: number[]) =>
        keep([
          { x: a, y: b },
          { x: c, y: d },
          { x: e, y: f },
        ]),
    } as never;
  const g: G = new Proxy({} as never, {
    get:
      (_t, name: string) =>
      (...a: never[]) => {
        calls[name]?.(...a);
        return g;
      },
  });
  draw(g);
  return shapes;
}

/** The closed outlines a drawing strokes: how big, in what ink, how strong. */
function outlinesOf(draw: (g: G) => void) {
  const found: { wide: number; high: number; ink: number; alpha: number }[] =
    [];
  let pen = { ink: 0, alpha: 1 };
  const reach = (at: number[]) => Math.max(...at) - Math.min(...at),
    g: G = new Proxy({} as never, {
      get:
        (_t, name: string) =>
        (...a: never[]) => {
          if (name === "lineStyle") pen = { ink: a[1], alpha: a[2] ?? 1 };
          const pts = a[0] as Pt[];
          if (name === "strokePoints" && a[1])
            found.push({
              wide: reach(pts.map((p) => p.x)),
              high: reach(pts.map((p) => p.y)),
              ...pen,
            });
          return g;
        },
    });
  draw(g);
  return found;
}
/** Inked as a solid thing is; clouds, dust and smoke have pale outlines. */
const isDark = (ink: number) =>
  0.3 * (ink >> 16) + 0.6 * ((ink >> 8) & 255) + 0.1 * (ink & 255) < 90;
/** Its shells are light, not things: they fade as fireworks do. */
const LIGHT = new Set(["stars-stripes's victory"]);
/** Smaller than this both ways it may fade: a petal, a last spark. */
const SMALL = 16;
const BROUGHT = Object.entries({
  ...Object.fromEntries(
    Object.entries(LEGEND_ENTRANCES).map(([id, d]) => [
      `${id}'s entrance`,
      { length: d.length, draw: (g: G, t: number) => d.draw(g, 0, 0, 1, t) },
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(LEGEND_VICTORIES).map(([id, d]) => [
      `${id}'s victory`,
      { length: d.length, draw: (g: G, t: number) => d.draw(g, 0, 0, 1, t) },
    ]),
  ),
});

const VICTORIES: Record<string, DrawnVictory> = {
  ...SIGNATURE_VICTORIES,
  ...LEGEND_VICTORIES,
};
const ALL = Object.entries({ ...SIGNATURE_ENTRANCES, ...VICTORIES });
/** Its last things are grains of dust, each fading where it lies. */
const DUST = new Set(["nova-entrance"]);
const SOLID_ENDS = ALL.filter(([id]) => !DUST.has(id));
const drawAt = (id: string, t: number) =>
  shapesOf((g) =>
    id in VICTORIES
      ? VICTORIES[id].draw(g, 0, 0, 1, t)
      : SIGNATURE_ENTRANCES[id].draw(g, 0, 0, 1, t),
  );

describe("signature effects' last moments", () => {
  it.each(SOLID_ENDS)(
    "%s leaves no lone sliver or specks",
    (id, { length }) => {
      for (let t = length - LAST; t < length; t += 1 / 60) {
        const ys = drawAt(id, t)
          .filter((s) => s.alpha >= SOLID)
          .flatMap((s) => s.pts.map((p) => p.y));
        if (!ys.length) continue;
        expect(
          Math.max(...ys) - Math.min(...ys),
          `${id} at ${t.toFixed(2)} s: what still stands is this high`,
        ).toBeGreaterThan(SLIVER);
      }
    },
  );

  it.each(BROUGHT.filter(([id]) => !LIGHT.has(id)))(
    "%s takes its solid things away, never see-through",
    (id, { length, draw }) => {
      const thin = [];
      for (let t = length - LAST; t < length; t += 1 / 60)
        for (const { wide, high, ink, alpha } of outlinesOf((g) => draw(g, t)))
          if (Math.min(wide, high) > SMALL && isDark(ink) && alpha < 0.95)
            thin.push(`${ink.toString(16)} at ${t.toFixed(2)} s`);
      expect(thin.slice(0, 3), id).toEqual([]);
    },
  );

  it("Rockslide Flex's pile goes down whole, never squashed", () => {
    // Near the middle there is only the pile. Its points over the floor are
    // where they were, lower by as much as the winner came down.
    const pile = (t: number) =>
        drawAt("rockslide-flex", t)
          .flatMap((s) => s.pts)
          .filter((p) => Math.abs(p.x) < 14 && p.y < 5),
      up = pile(1);
    for (const t of [2.7, 2.8, 2.9]) {
      const down = pileHeight(1) - pileHeight(t),
        strays = pile(t).filter(
          (p) =>
            !up.some(
              (q) =>
                Math.abs(q.x - p.x) < 0.5 && Math.abs(q.y + down - p.y) < 0.5,
            ),
        );
      expect(strays.slice(0, 3), `at ${t} s`).toEqual([]);
    }
  });
});
