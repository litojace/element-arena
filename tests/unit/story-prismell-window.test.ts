import { describe, expect, it } from "vitest";
import type { Fx } from "../../apps/client/src/fx-engine";
import {
  SEVEN_GRAYS,
  drawWindow,
} from "../../apps/client/src/story/keepers/prismell-window";
import { GRAY_IS_A_COLOR as G } from "../../packages/shared/src/story/gray-is-a-color";

/** How tall the window may stand: what the visual spec keeps under the HUD. */
const WINDOW_TALL = 162;

/** One drawn triangle: its color and its corners. */
interface Triangle {
  color: number;
  points: number[];
}

/** What a frame of the window draws, with these panes lit. */
function drawn(panes: number[], alpha = 1, gray = 0) {
  const triangles: Triangle[] = [],
    alphas = new Set<number>();
  let color = 0,
    glows = 0;
  const g = {
    fillStyle(c: number, a: number) {
      color = c;
      alphas.add(a);
      return g;
    },
    fillTriangle(...points: number[]) {
      triangles.push({ color, points });
      return g;
    },
    fillEllipse: () => g,
    fillCircle: () => g,
  };
  const fx = { floorSolid: g, glow: () => glows++ } as unknown as Fx;
  drawWindow(fx, panes, alpha, gray);
  return { triangles, alphas, glows };
}
const all = (lit: number) => Array<number>(G.panes).fill(lit);
const bright = (c: number) => ((c >> 16) + ((c >> 8) & 255) + (c & 255)) / 3;
/** How many of a frame's triangles changed from another's, by pane count. */
const changed = (a: Triangle[], b: Triangle[]) =>
  a.filter((t, i) => t.color !== b[i]!.color);

describe("the sunburst window of Gray Is a Color", () => {
  const dark = drawn(all(0)).triangles;

  it("draws the same shapes whatever is lit: only colors change", () => {
    const lit = drawn(all(1)).triangles;
    expect(lit.map((t) => t.points)).toEqual(dark.map((t) => t.points));
  });

  it("lights one pane without touching its neighbors", () => {
    const one = drawn([1, ...all(0).slice(1)]).triangles,
      every = drawn(all(1)).triangles;
    const mine = changed(one, dark).length;
    expect(mine).toBeGreaterThan(0);
    expect(mine * G.panes).toBe(changed(every, dark).length);
  });

  it("reads lit and dark apart on every facet, not only on the brightest", () => {
    const lit = drawn(all(1)).triangles;
    for (const [i, t] of lit.entries())
      if (t.color !== dark[i]!.color)
        expect(bright(t.color) - bright(dark[i]!.color)).toBeGreaterThan(70);
  });

  it("fills a pane from the hub out", () => {
    const half = drawn([0.4, ...all(0).slice(1)]).triangles;
    const from = (t: Triangle) =>
      Math.hypot(t.points[0]! - G.glass.x, t.points[1]! - G.glass.y);
    const full = changed(drawn([1, ...all(0).slice(1)]).triangles, dark);
    const reached = changed(half, dark);
    expect(reached.length).toBeGreaterThan(0);
    expect(reached.length).toBeLessThan(full.length);
    expect(Math.max(...reached.map(from))).toBeLessThan(
      Math.max(...full.map(from)),
    );
  });

  it("fades as one, and glows only where it is lit", () => {
    expect(Math.max(...drawn(all(0), 0.25).alphas)).toBeLessThanOrEqual(0.25);
    expect(drawn(all(0)).glows).toBe(0);
    expect(drawn(all(1)).glows).toBe(G.panes);
  });

  it("lights each pane in its own color, and drains them all to the seven grays", () => {
    const vivid = (c: number) =>
      Math.max(c >> 16, (c >> 8) & 255, c & 255) -
      Math.min(c >> 16, (c >> 8) & 255, c & 255);
    const mostVivid = (gray: number) =>
      Math.max(
        ...changed(drawn(all(1), 1, gray).triangles, dark).map((t) =>
          vivid(t.color),
        ),
      );
    expect(mostVivid(0)).toBeGreaterThan(60);
    expect(mostVivid(1)).toBeLessThan(35);
    const colors = [...all(0).keys()].map((i) => {
      const one = all(0);
      one[i] = 1;
      return changed(drawn(one).triangles, dark)
        .map((t) => t.color)
        .join();
    });
    expect(new Set(colors).size).toBe(G.panes);
    expect(SEVEN_GRAYS).toHaveLength(G.panes);
  });

  it("keeps a drained pane apart from an unlit one, in gray scale", () => {
    const luma = (c: number) =>
      0.299 * (c >> 16) + 0.587 * ((c >> 8) & 255) + 0.114 * (c & 255);
    const mean = (frame: Triangle[]) =>
      frame.reduce((sum, t) => sum + luma(t.color), 0) / frame.length;
    for (let i = 0; i < G.panes; i++) {
      const one = all(0);
      one[i] = 1;
      const drained = drawn(one, 1, 1).triangles;
      const unlit = dark.filter((t, k) => t.color !== drained[k]!.color);
      expect(
        mean(changed(drained, dark)) - mean(unlit),
        `pane ${i + 1}`,
      ).toBeGreaterThan(45);
    }
  });

  it("stays light enough to draw every frame, and under the boss bar", () => {
    expect(dark.length).toBeLessThan(900);
    const top = Math.min(
      ...dark.flatMap((t) => [t.points[1]!, t.points[3]!, t.points[5]!]),
    );
    expect(G.glass.y - top).toBeLessThan(WINDOW_TALL);
  });
});
