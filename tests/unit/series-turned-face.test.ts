/** Pyranda's face on its way round (props/round-pyranda.ts), as it is painted:
 *  nothing on it hangs in the air beside his head, and his far eye goes behind
 *  his nose, not over it. */
import { describe, expect, it, vi } from "vitest";
import { pathPoints } from "../../scripts/series/engine/path-points";
import { lineBetween } from "../../scripts/series/engine/turn-round";
import { isWithin } from "../../scripts/series/props/polyline";

vi.mock("../../scripts/series/engine/figures", () => ({
  ...{ CELL: {}, CELL_SCALE: 1, createFigures: vi.fn() },
}));
type Oval = readonly [x: number, y: number, rx: number, ry: number];
/** A path that remembers what it is of. */
class ToldPath {
  ovals: Oval[] = [];
  constructor(public line = "") {}
  ellipse(...[x, y, rx, ry]: Oval) {
    this.ovals.push([x, y, rx, ry]);
  }
  addPath() {}
  moveTo() {}
  lineTo() {}
  bezierCurveTo() {}
  closePath() {}
}
class Matrix {
  translate = () => this;
  scale = () => this;
  rotate = () => this;
}
vi.stubGlobal("Path2D", ToldPath);
vi.stubGlobal("DOMMatrix", Matrix);
const { ROUND_PYRANDA, PYRANDAS_SHAPES } =
  await import("../../scripts/series/props/round-pyranda");

const DROP = "M0 -9Q7 0 5.6 4Q0 10 -5.6 4Q-7 0 0 -9Z",
  EYE = "#1b1636";
interface Fill {
  color: string;
  alpha: number;
  path: ToldPath;
  /** Where the pen's own middle is. */
  at: { x: number; y: number };
}
/** What is filled, in its order, and his head's own line, as he looks `k` of
 *  the way to a side. */
function painted(k: number, mirrored: boolean) {
  const fills: Fill[] = [],
    kept: Fill["at"][] = [];
  let at = { x: 0, y: 0 },
    head = "";
  const pen: Record<string, unknown> = {
    ...{ fillStyle: "", globalAlpha: 1 },
    save: () => kept.push(at),
    restore: () => (at = kept.pop()!),
    translate: (x: number, y: number) => (at = { x: at.x + x, y: at.y + y }),
    fill: (path?: ToldPath) => {
      const { fillStyle, globalAlpha } = pen;
      if (path)
        fills.push({
          ...{ color: String(fillStyle), alpha: Number(globalAlpha) },
          ...{ path, at },
        });
    },
    stroke: ({ line }: ToldPath) => {
      if (line.startsWith("M100.000 54.000")) head = line;
    },
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  ROUND_PYRANDA.drawHead(
    // (Whatever else it is asked for does nothing.)
    new Proxy(pen, {
      get: (own, name) => own[String(name)] ?? (() => {}),
    }) as unknown as CanvasRenderingContext2D,
    { k, mirrored },
    { ears: 0 },
  );
  return { fills, head: pathPoints(head) };
}
const WAYS = [true, false].flatMap((mirrored) =>
  Array.from({ length: 41 }, (_, i) => ({ mirrored, k: i / 40 })),
);

describe("Pyranda's face as it turns", () => {
  it("has its drop of sweat on his head or not at all", () => {
    let whole = 0;
    for (const { k, mirrored } of WAYS) {
      const { fills, head } = painted(k, mirrored);
      for (const { path, alpha, at } of fills) {
        if (path.line !== DROP) continue;
        if (alpha === 1) whole++;
        for (const { x, y } of pathPoints(path.line))
          expect(
            isWithin({ x: at.x + x, y: at.y + y }, head),
            `the drop at ${k}, ${mirrored ? "mirrored" : "as drawn"}`,
          ).toBe(true);
      }
    }
    expect(whole).toBeGreaterThan(0);
  });
  it("has its nose over its eyes, and shows the far one only when it is nearly clear of it", () => {
    for (const { k, mirrored } of WAYS) {
      const { fills } = painted(k, mirrored),
        its = lineBetween(PYRANDAS_SHAPES.nose, k),
        nose = fills.findIndex(({ path }) => path.line === its),
        eyes = fills.flatMap(({ color, path }, i) =>
          color === EYE && path.ovals[0]?.[3] === 13.42 ? [i] : [],
        );
      expect(nose, `his nose at ${k}`).toBeGreaterThan(Math.max(...eyes));
      if (eyes.length < 2) continue;
      const [far] = eyes.map((i) => fills[i].path.ovals[0]),
        xs = pathPoints(fills[nose].path.line).map(({ x }) => x),
        [left, right] = [Math.min(...xs), Math.max(...xs)];
      expect(
        (far[0] + far[2] - left) / (right - left),
        `this much of his nose is before his far eye at ${k}`,
      ).toBeLessThan(0.2);
    }
  });
});
