import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { PathPoints } from "../../apps/client/src/graphics-list/path-points";
import {
  fillCut,
  strokePath,
  type ShapePipeline,
} from "../../apps/client/src/graphics-list/vertices";

/**
 * Phaser's own pipeline, not a stand-in: what the game writes into its vertex
 * buffer is held to what Phaser's functions write there, to the byte.
 */
const require = createRequire(import.meta.url),
  MultiPipeline = require("phaser/src/renderer/webgl/pipelines/MultiPipeline"),
  TransformMatrix = require("phaser/src/gameobjects/components/TransformMatrix"),
  Earcut = require("phaser/src/geom/polygon/Earcut");

/** Small, so that paths run over its end and flush it part-way. */
const CAPACITY = 60,
  BYTES = 28;

/** One of Phaser's pipelines without a screen, and every flush it made. */
function pipeline() {
  const p = Object.create(MultiPipeline.prototype),
    buffer = new ArrayBuffer(CAPACITY * BYTES),
    flushed: { vertices: number[]; batches: number[][] }[] = [];
  Object.assign(p, {
    renderer: { whiteTexture: {}, maxTextures: 16, pipelines: { set() {} } },
    currentShader: { vertexComponentCount: 7, vertexSize: BYTES },
    vertexCount: 0,
    vertexCapacity: CAPACITY,
    vertexViewF32: new Float32Array(buffer),
    vertexViewU32: new Uint32Array(buffer),
    calcMatrix: new TransformMatrix(),
    fillTint: { TL: 0xff112233, TR: 0x80445566, BL: 0x40778899, BR: 1 },
    strokeTint: { TL: 0xffaabbcc, TR: 0x80ddeeff, BL: 0x40123456, BR: 2 },
    polygonCache: [],
    prevQuad: [0, 0, 0, 0, 0],
    firstQuad: [0, 0, 0, 0, 0],
    batch: [],
    currentBatch: null,
    currentTexture: null,
    currentUnit: 0,
    flush() {
      flushed.push({
        vertices: [...new Uint32Array(buffer, 0, this.vertexCount * 7)],
        batches: this.batch.map((b: any) => [b.start, b.count, b.unit]),
      });
      this.vertexCount = 0;
      this.batch.length = 0;
      this.currentBatch = null;
      this.currentTexture = null;
      this.currentUnit = 0;
    },
  });
  return { p: p as ShapePipeline, flushed };
}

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
