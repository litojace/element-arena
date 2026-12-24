import type Phaser from "phaser";
import type { DrawCommands } from "./draw-commands";
import { MOST_SCALE } from "./paths";
import type { ShapePipeline } from "./vertices";

/**
 * Still drawings: what stands on the court without changing (a hedge, a wall
 * of crystal, a fleck of foam that only drifts). It is cut into triangles
 * once, where drawn anew every frame each of its shapes is worked out,
 * checked and cut again. A layer's list then holds one command for all of
 * it: which drawing, where, and how much of its alpha.
 */

/** A drawing cut into triangles, round its own origin. */
interface Mesh {
  vertices: number;
  /** x, y of every vertex. */
  xy: Float32Array;
  /** u, v of every vertex. */
  uv: Float32Array;
  /** Colour and alpha of every vertex, as the vertex buffer holds them. */
  tint: Uint32Array;
  /** The picture its u and v are on; without one it is all solid colours. */
  texture?: Phaser.Renderer.WebGL.Wrappers.WebGLTextureWrapper;
}
export interface Still {
  readonly id: number;
  readonly mesh: Mesh;
}

type Matrix = Phaser.GameObjects.Components.TransformMatrix;
let cutter: { draw: DrawCommands; view: Matrix; spare: Matrix } | undefined;
/** What cuts drawings (the installed renderer), or nothing: none can be drawn. */
export function setStillCutter(lib: typeof Phaser, draw?: DrawCommands) {
  const { TransformMatrix } = lib.GameObjects.Components;
  cutter = draw && {
    draw,
    // As if at the sharpest scale, so that round things are round on any screen.
    view: new TransformMatrix(MOST_SCALE, 0, 0, MOST_SCALE, 0, 0),
    spare: new TransformMatrix(),
  };
}

/** Phaser.WEBGL: Phaser itself loads later (phaser-runtime.ts). */
const WEBGL = 2;
/**
 * A layer's list, to write the commands that are ours and not Phaser's into;
 * nothing where Phaser's own renderer will read it (its Canvas one, or
 * another version's).
 */
export function ownList(g: Phaser.GameObjects.Graphics): number[] | undefined {
  if (!cutter || g.scene?.sys.game.renderer.type !== WEBGL) return undefined;
  return (g as unknown as { commandBuffer: number[] }).commandBuffer;
}

/** Numbers in a vertex (vertices.ts). */
const VERTEX = 7;
/** A pipeline without a screen, that grows where a real one would flush. */
class Recorder {
  vertexCount = 0;
  vertexCapacity = 0;
  vertexViewF32 = new Float32Array(0);
  vertexViewU32 = new Uint32Array(0);
  currentUnit = 0;
  currentBatch = { start: 0, count: 0 };
  fillTint = { TL: 0, TR: 0, BL: 0, BR: 0 };
  strokeTint = { TL: 0, TR: 0, BL: 0, BR: 0 };
  constructor(readonly calcMatrix: Matrix) {}
  flush() {
    const from = this.vertexViewU32;
    this.vertexCapacity = Math.max(300, this.vertexCapacity * 2);
    this.vertexViewU32 = new Uint32Array(this.vertexCapacity * VERTEX);
    this.vertexViewU32.set(from);
    this.vertexViewF32 = new Float32Array(this.vertexViewU32.buffer);
  }
}

/** Every still drawing in use, by id: gone with whoever keeps it. */
const known = new Map<number, WeakRef<Still>>();
const forgotten = new FinalizationRegistry<number>((id) => known.delete(id));
let made = 0;

/** Cut what `commands` draw round (0, 0) into a still drawing. */
export function cutStill(commands: number[]): Still {
  if (!cutter) throw new Error("cutStill: no renderer draws stills here");
  const { draw, view, spare } = cutter,
    into = new Recorder(spare);
  draw(commands, into as unknown as ShapePipeline, view, 1);
  const n = into.vertexCount,
    mesh: Mesh = {
      vertices: n,
      xy: new Float32Array(n * 2),
      uv: new Float32Array(n * 2),
      tint: new Uint32Array(n),
    };
  for (let i = 0; i < n; i++) {
    const at = i * VERTEX;
    mesh.xy[i * 2] = into.vertexViewF32[at] / MOST_SCALE;
    mesh.xy[i * 2 + 1] = into.vertexViewF32[at + 1] / MOST_SCALE;
    mesh.uv[i * 2] = into.vertexViewF32[at + 2];
    mesh.uv[i * 2 + 1] = into.vertexViewF32[at + 3];
    mesh.tint[i] = into.vertexViewU32[at + 6];
  }
  return keepStill(mesh);
}
/** A still drawing of a mesh, in use for as long as it is kept. */
export function keepStill(mesh: Mesh): Still {
  const still = { id: ++made, mesh };
  known.set(still.id, new WeakRef(still));
  forgotten.register(still, still.id);
  return still;
}

/** The mesh of still drawing `id`. */
export const meshOf = (id: number) => known.get(id)?.deref()?.mesh;

/** In place of a colour: every shape keeps the one it was drawn in. */
export const OWN_COLOURS = -1;
/** A tint with `share` of its alpha, in `color` if there is one. */
const tinted = (tint: number, share: number, color: number) =>
  ((((tint >>> 24) * share) << 24) |
    (color === OWN_COLOURS ? tint & 0xffffff : color)) >>>
  0;

/**
 * Write a mesh at (x, y) of the layer's own space, `wider` and `higher` than
 * it was drawn, with `alpha` of its own and all in `color` (or OWN_COLOURS).
 */
export function writeMesh(
  pipeline: ShapePipeline,
  mesh: Mesh,
  x: number,
  y: number,
  wider: number,
  higher: number,
  alpha: number,
  color: number,
  m: Matrix,
) {
  const { xy, uv, tint, vertices } = mesh,
    left = x * m.a + y * m.c + m.e,
    top = x * m.b + y * m.d + m.f,
    a = m.a * wider,
    b = m.b * wider,
    c = m.c * higher,
    d = m.d * higher,
    // Its tint and no texture, or its texture in its tint.
    effect = mesh.texture ? 0 : 2,
    asDrawn = alpha === 1 && color === OWN_COLOURS;
  for (let done = 0; done < vertices;) {
    // Whole triangles, as many as there is room for.
    if (pipeline.vertexCount + 3 > pipeline.vertexCapacity) pipeline.flush();
    const unit =
        mesh.texture || !pipeline.currentBatch
          ? pipeline.setTexture2D(mesh.texture)
          : pipeline.currentUnit,
      space = pipeline.vertexCapacity - pipeline.vertexCount,
      until = Math.min(vertices, done + space - (space % 3)),
      f32 = pipeline.vertexViewF32,
      u32 = pipeline.vertexViewU32;
    let at = pipeline.vertexCount * VERTEX;
    pipeline.vertexCount += until - done;
    for (; done < until; done++, at += VERTEX) {
      const vx = xy[done * 2],
        vy = xy[done * 2 + 1];
      f32[at] = vx * a + vy * c + left;
      f32[at + 1] = vx * b + vy * d + top;
      f32[at + 2] = uv[done * 2];
      f32[at + 3] = uv[done * 2 + 1];
      f32[at + 4] = unit;
      f32[at + 5] = effect;
      u32[at + 6] = asDrawn ? tint[done] : tinted(tint[done], alpha, color);
    }
    const batch = pipeline.currentBatch!;
    batch.count = pipeline.vertexCount - batch.start;
  }
}
