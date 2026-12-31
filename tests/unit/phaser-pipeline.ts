import { createRequire } from "node:module";
import type { ShapePipeline } from "../../apps/client/src/graphics-list/vertices";

/** Phaser's own drawing code without a screen, to hold the game's to. */
const require = createRequire(import.meta.url);
const MultiPipeline = require("phaser/src/renderer/webgl/pipelines/MultiPipeline"),
  Utils = require("phaser/src/renderer/webgl/Utils");
export const TransformMatrix = require("phaser/src/gameobjects/components/TransformMatrix"),
  Earcut = require("phaser/src/geom/polygon/Earcut");
/** As much of the Phaser library as the renderer reads. */
export const phaserLib = {
  VERSION: "3.90.0",
  GameObjects: {
    Components: { TransformMatrix },
    Graphics: { prototype: {} },
  },
  Renderer: { WebGL: { Utils } },
  Geom: { Polygon: { Earcut } },
} as any;

/** Small, so that paths run over its end and flush it part-way. */
export const CAPACITY = 60,
  BYTES = 28;

/** One of Phaser's pipelines without a screen, and every flush it made. */
export function pipeline() {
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
