import { describe, expect, it } from "vitest";
import { PathPoints } from "../../apps/client/src/graphics-list/path-points";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import {
  fillCut,
  strokePath,
} from "../../apps/client/src/graphics-list/vertices";
import {
  Earcut,
  TransformMatrix,
  phaserLib,
  pipeline,
} from "./phaser-pipeline";

/**
 * Phaser's own pipeline, not a stand-in: what the game writes into its vertex
 * buffer is held to what Phaser's functions write there, to the byte.
 */
let seed = 20261223;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** A path anywhere, some of its points on top of each other. */
function anyPath() {
  const path: { x: number; y: number; width: number }[] = [],
    width = random() * 6;
  for (let n = 1 + Math.floor(random() * 40); n > 0; n--) {
    const again = path.length && random() < 0.15;
    path.push(
      again
        ? { ...path[path.length - 1] }
        : { x: random() * 800, y: random() * 400, width },
    );
  }
  if (random() < 0.4) path.push(path[0]);
  return path;
}
const written = (path: { x: number; y: number; width: number }[]) => {
  const points = new PathPoints();
  points.begin(5, 5, 1);
  path.forEach((p, i) => points[i ? "add" : "begin"](p.x, p.y, p.width));
  return points;
};
const anyView = () =>
  new TransformMatrix(2.5, 0.3 * random(), -0.2 * random(), 2.4, -40, 12.5);

describe("shapes written straight into Phaser's vertex buffer", () => {
  it("fills the same vertices as batchFillPath", () => {
    const ours = pipeline(),
      phasers = pipeline();
    for (let i = 0; i < 300; i++) {
      const path = anyPath(),
        points = written(path),
        view = anyView();
      fillCut(
        ours.p,
        points.xyw,
        points.from(1),
        points.length(1),
        view,
        Earcut,
      );
      phasers.p.batchFillPath(path as any, new TransformMatrix(), view);
    }
    ours.p.flush();
    phasers.p.flush();
    expect(phasers.flushed.length).toBeGreaterThan(100);
    expect(ours.flushed).toEqual(phasers.flushed);
  });

  it("strokes the same vertices as batchStrokePath, open and closed, thin and thick", () => {
    const ours = pipeline(),
      phasers = pipeline();
    for (let i = 0; i < 600; i++) {
      const path = anyPath(),
        points = written(path),
        view = anyView(),
        open = random() < 0.5,
        width = path[0].width;
      strokePath(
        ours.p,
        points.xyw,
        points.from(1),
        points.length(1),
        width,
        open,
        view,
        0, // Every corner joined, as Phaser does.
      );
      phasers.p.batchStrokePath(
        path as any,
        width,
        open,
        new TransformMatrix(),
        view,
      );
    }
    ours.p.flush();
    phasers.p.flush();
    expect(phasers.flushed.length).toBeGreaterThan(100);
    expect(ours.flushed).toEqual(phasers.flushed);
  });

  it("joins a line where it turns, not along a smooth curve", () => {
    const quads = (degrees: number, closed = false) => {
      const { p, flushed } = pipeline(),
        turn = (degrees * Math.PI) / 180,
        points = written([
          { x: -50, y: 0, width: 4 },
          { x: 0, y: 0, width: 4 },
          { x: 50 * Math.cos(turn), y: 50 * Math.sin(turn), width: 4 },
          ...(closed ? [{ x: -50, y: 0, width: 4 }] : []),
        ]);
      const view = new TransformMatrix(2, 0, 0, 2, 300, 200),
        length = points.length(1);
      strokePath(p, points.xyw, points.from(1), length, 4, !closed, view);
      p.flush();
      return flushed[0].vertices.length / 7 / 6;
    };
    // Two segments; 4 wide at 2 pixels a unit, a gap of 0.25 is 3.6 degrees.
    expect(quads(3)).toBe(2);
    expect(quads(5)).toBe(3);
    expect(quads(90)).toBe(3);
    expect(quads(90, true)).toBe(6);
  });

  it("draws the same boxes and triangles as Phaser's calls for them", () => {
    const ours = pipeline(),
      phasers = pipeline(),
      draw = commandDrawer(phaserLib);
    for (let i = 0; i < 300; i++) {
      const at = Array.from({ length: 6 }, () => random() * 300),
        view = anyView(),
        // Thin: a thick line's corners are above.
        width = random() * 2,
        colour = Math.floor(random() * 0xffffff),
        tint = phaserLib.Renderer.WebGL.Utils.getTintAppendFloatAlpha(
          colour,
          0.5,
        );
      for (const t of [phasers.p.fillTint, phasers.p.strokeTint])
        Object.assign(t, { TL: tint, TR: tint, BL: tint, BR: tint });
      const styles = [7, colour, 0.5, 6, width, colour, 0.5];
      draw(
        [...styles, 3, ...at.slice(0, 4), 10, ...at, 11, ...at],
        ours.p,
        view,
        1,
      );
      const p = phasers.p as any,
        none = new TransformMatrix();
      p.tempTriangle = Array.from({ length: 4 }, () => ({}));
      p.batchFillRect(...at.slice(0, 4), none, view);
      p.batchFillTriangle(...at, none, view);
      p.batchStrokeTriangle(...at, width, none, view);
    }
    ours.p.flush();
    phasers.p.flush();
    expect(phasers.flushed.length).toBeGreaterThan(100);
    expect(ours.flushed).toEqual(phasers.flushed);
  });
});

it("keeps every path when they need more room than there was", () => {
  const points = new PathPoints(),
    room = points.xyw.length / 3;
  for (let p = 0; p < 3; p++)
    for (let i = 0; i < room; i++) points[i ? "add" : "begin"](p, i, 1);
  points.close();
  expect([0, 1, 2].map((p) => points.length(p))).toEqual([
    room,
    room,
    room + 1,
  ]);
  const at = points.from(2);
  expect([...points.xyw.slice(at, at + 3)]).toEqual([2, 0, 1]);
  expect([...points.xyw.slice(at + room * 3, at + room * 3 + 3)]).toEqual([
    2, 0, 1,
  ]);
});
