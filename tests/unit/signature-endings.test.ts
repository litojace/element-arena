import { describe, expect, it } from "vitest";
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
 * sinks whole or fades. It never squashes, shrinks to specks or leaves a lone
 * sliver on the floor for its last frames.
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
