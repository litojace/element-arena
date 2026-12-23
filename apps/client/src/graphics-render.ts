/**
 * A lighter WebGL renderer for Phaser Graphics: the same shapes, drawn with
 * a fraction of the work and almost no garbage.
 *
 * The battle redraws most of its effects, rings, shadows and auras as
 * Graphics paths every frame. Phaser 3.90's renderer turns every circle or
 * arc into 100 segments whatever its size (a 3-pixel spark too), allocates a
 * new object for every point of every path on every frame, and fills every
 * path with earcut, a general polygon triangulator that allocates a linked
 * list per call. Measured in a duel (Chromium, phone viewport, 4× CPU
 * throttle): that was a quarter of the battle's JavaScript time and most of
 * its 28 MB a second of garbage, which the garbage collector then pays for
 * in pauses mid-fight.
 *
 * Here:
 * - an arc gets as many segments as its size on screen needs to stay within
 *   ARC_TOLERANCE of the true curve (12 for a spark, ~45 for a 100-pixel
 *   ring, never more than Phaser's 100);
 * - path points go into one array, written over every frame
 *   (graphics-list/path-points.ts);
 * - a convex path (every circle, ellipse, rectangle-ish blob) is filled as a
 *   triangle fan, which covers exactly the same pixels as earcut's
 *   triangles; anything else is still cut by Phaser's own earcut;
 * - fills and strokes write Phaser's own vertices, but straight into its
 *   buffer (graphics-list/vertices.ts);
 * - an ellipse reads its points' cos and sin off a table, and a small one
 *   gets fewer of them than Phaser's 32, by the same tolerance;
 * - fillPoints and strokePoints write their path in one go
 *   (graphics-list/paths.ts).
 *
 * Everything else (commands, styles, transforms, gradients, the order of
 * drawing) is Phaser's own code, copied from 3.90.0. `installGraphicsRenderer`
 * only replaces it on that exact version: an upgrade must be checked against
 * Phaser's renderer first (tests/unit/graphics-render.test.ts fails on
 * another version, on purpose).
 */
import type Phaser from "phaser";
import { arcSegments } from "./graphics-list/arc-segments";
import { COMMAND } from "./graphics-list/commands";
import { convexPath } from "./graphics-list/convex-path";
import { PathPoints } from "./graphics-list/path-points";
import { ellipsePath, ellipsePoints, pointsPath } from "./graphics-list/paths";
import {
  fillCut,
  fillFan,
  strokePath,
  type ShapePipeline,
} from "./graphics-list/vertices";

/** The loaded Phaser library (it loads on demand: phaser-runtime.ts). */
let P: typeof Phaser;
/** Its cut of any polygon into triangles (its typings leave it out). */
let earcut: (flat: number[]) => number[];

/** The Phaser version this renderer was copied from. */
export const GRAPHICS_RENDER_PHASER = "3.90.0";
type Matrix = Phaser.GameObjects.Components.TransformMatrix;
const points = new PathPoints();
const matrixStack: number[][] = [];

/** Phaser's GraphicsWebGLRenderer (3.90.0) with the changes described above. */
export function renderGraphics(
  renderer: Phaser.Renderer.WebGL.WebGLRenderer,
  src: Phaser.GameObjects.Graphics,
  camera: Phaser.Cameras.Scene2D.Camera,
  parentMatrix?: Matrix,
) {
  const commands = (src as unknown as { commandBuffer: number[] })
    .commandBuffer;
  if (commands.length === 0) return;
  camera.addToRenderList(src);
  const pipeline = renderer.pipelines.set(
    (src as unknown as { pipeline: Phaser.Renderer.WebGL.WebGLPipeline })
      .pipeline,
    src,
  ) as ShapePipeline;
  renderer.pipelines.preBatch(src);
  const calcMatrix = P.GameObjects.GetCalcMatrix(
    src,
    camera,
    parentMatrix as Matrix,
  ).calc;
  const currentMatrix = tempMatrix.loadIdentity();
  const alpha = camera.alpha * src.alpha;
  let lineWidth = 1;
  const fillTint = pipeline.fillTint;
  const strokeTint = pipeline.strokeTint;
  const getTint = P.Renderer.WebGL.Utils.getTintAppendFloatAlpha;
  const PI2 = Math.PI * 2;
  // Screen pixels per unit of the Graphics' own space (for arc segments).
  // Recomputed when the Graphics' own transform commands change it.
  let unitScale = matrixScale(calcMatrix, currentMatrix);
  // Whether a path is being written, for the next point to carry on.
  let begun = false;
  let pathOpen = true;
  points.clear();
  const shapeMatrix = () => {
    calcMatrix.multiply(currentMatrix, pipeline.calcMatrix);
    return pipeline.calcMatrix;
  };
  for (let i = 0; i < commands.length; i++) {
    switch (commands[i]) {
      case COMMAND.BEGIN_PATH:
        points.clear();
        begun = false;
        pathOpen = true;
        break;
      case COMMAND.CLOSE_PATH:
        pathOpen = false;
        if (begun) points.close();
        break;
      case COMMAND.FILL_PATH: {
        const matrix = shapeMatrix();
        for (let p = 0; p < points.paths; p++) {
          const from = points.from(p),
            length = points.length(p);
          if (convexPath(points.xyw, from, length))
            fillFan(pipeline, points.xyw, from, length, matrix);
          else fillCut(pipeline, points.xyw, from, length, matrix, earcut);
        }
        break;
      }
      case COMMAND.STROKE_PATH: {
        const matrix = shapeMatrix();
        for (let p = 0; p < points.paths; p++)
          strokePath(
            pipeline,
            points.xyw,
            points.from(p),
            points.length(p),
            lineWidth,
            pathOpen,
            matrix,
          );
        break;
      }
      case COMMAND.LINE_STYLE: {
        lineWidth = commands[++i];
        const color = commands[++i];
        const tint = getTint(color, commands[++i] * alpha);
        strokeTint.TL = strokeTint.TR = strokeTint.BL = strokeTint.BR = tint;
        break;
      }
      case COMMAND.FILL_STYLE: {
        const color = commands[++i];
        const tint = getTint(color, commands[++i] * alpha);
        fillTint.TL = fillTint.TR = fillTint.BL = fillTint.BR = tint;
        break;
      }
      case COMMAND.GRADIENT_FILL_STYLE: {
        const aTL = commands[++i] * alpha;
        const aTR = commands[++i] * alpha;
        const aBL = commands[++i] * alpha;
        const aBR = commands[++i] * alpha;
        fillTint.TL = getTint(commands[++i], aTL);
        fillTint.TR = getTint(commands[++i], aTR);
        fillTint.BL = getTint(commands[++i], aBL);
        fillTint.BR = getTint(commands[++i], aBR);
        break;
      }
      case COMMAND.GRADIENT_LINE_STYLE: {
        lineWidth = commands[++i];
        const a = commands[++i] * alpha;
        strokeTint.TL = getTint(commands[++i], a);
        strokeTint.TR = getTint(commands[++i], a);
        strokeTint.BL = getTint(commands[++i], a);
        strokeTint.BR = getTint(commands[++i], a);
        break;
      }
      case COMMAND.ARC: {
        const x = commands[++i];
        const y = commands[++i];
        const radius = commands[++i];
        const startAngle = commands[++i];
        let endAngle = commands[++i];
        const anticlockwise = commands[++i];
        const overshoot = commands[++i];
        endAngle -= startAngle;
        if (anticlockwise) {
          if (endAngle < -PI2) endAngle = -PI2;
          else if (endAngle > 0) endAngle = -PI2 + (endAngle % PI2);
        } else if (endAngle > PI2) endAngle = PI2;
        else if (endAngle < 0) endAngle = PI2 + (endAngle % PI2);
        // Phaser steps 1/100 of the arc whatever its size; step so each
        // segment is as long as a whole circle of arcSegments() would have.
        const sweep = Math.abs(endAngle) / PI2;
        const steps = Math.max(
          1,
          Math.ceil(arcSegments(Math.abs(radius) * unitScale) * sweep),
        );
        let k = 0;
        if (!begun) {
          points.begin(
            x + Math.cos(startAngle) * radius,
            y + Math.sin(startAngle) * radius,
            lineWidth,
          );
          begun = true;
          k = 1;
        }
        const last = (1 + overshoot) * steps;
        for (; k < last; k++) {
          const ta = (endAngle * k) / steps + startAngle;
          points.add(
            x + Math.cos(ta) * radius,
            y + Math.sin(ta) * radius,
            lineWidth,
          );
        }
        const ta = endAngle + startAngle;
        points.add(
          x + Math.cos(ta) * radius,
          y + Math.sin(ta) * radius,
          lineWidth,
        );
        break;
      }
      case COMMAND.FILL_RECT:
        pipeline.batchFillRect(
          commands[++i],
          commands[++i],
          commands[++i],
          commands[++i],
          currentMatrix,
          calcMatrix,
        );
        break;
      case COMMAND.FILL_TRIANGLE:
        pipeline.batchFillTriangle(
          commands[++i],
          commands[++i],
          commands[++i],
          commands[++i],
          commands[++i],
          commands[++i],
          currentMatrix,
          calcMatrix,
        );
        break;
      case COMMAND.STROKE_TRIANGLE:
        pipeline.batchStrokeTriangle(
          commands[++i],
          commands[++i],
          commands[++i],
          commands[++i],
          commands[++i],
          commands[++i],
          lineWidth,
          currentMatrix,
          calcMatrix,
        );
        break;
      case COMMAND.LINE_TO:
        if (begun) points.add(commands[++i], commands[++i], lineWidth);
        else {
          points.begin(commands[++i], commands[++i], lineWidth);
          begun = true;
        }
        break;
      case COMMAND.MOVE_TO:
        points.begin(commands[++i], commands[++i], lineWidth);
        begun = true;
        break;
      case COMMAND.SAVE:
        matrixStack.push(currentMatrix.copyToArray() as number[]);
        break;
      case COMMAND.RESTORE:
        currentMatrix.copyFromArray(matrixStack.pop()!);
        unitScale = matrixScale(calcMatrix, currentMatrix);
        break;
      case COMMAND.TRANSLATE:
        currentMatrix.translate(commands[++i], commands[++i]);
        break;
      case COMMAND.SCALE:
        currentMatrix.scale(commands[++i], commands[++i]);
        unitScale = matrixScale(calcMatrix, currentMatrix);
        break;
      case COMMAND.ROTATE:
        currentMatrix.rotate(commands[++i]);
        break;
    }
  }
  renderer.pipelines.postBatch(src);
}

let tempMatrix: Matrix;

/** The larger of a combined transform's two axis scales (screen px per unit). */
function matrixScale(parent: Matrix, current: Matrix) {
  const a = parent.a * current.a + parent.c * current.b;
  const b = parent.b * current.a + parent.d * current.b;
  const c = parent.a * current.c + parent.c * current.d;
  const d = parent.b * current.c + parent.d * current.d;
  return Math.max(Math.hypot(a, b), Math.hypot(c, d));
}

let originals: Record<string, unknown> | undefined;
type PointsPath =
  Parameters<typeof pointsPath> extends [unknown, ...infer Rest] ? Rest : never;
type Layer = Phaser.GameObjects.Graphics;
const listOf = (g: Layer) =>
  (g as unknown as { commandBuffer: number[] }).commandBuffer;
/** Phaser's ellipse and points calls, ending in `command` (fill or stroke). */
const ellipseCall = (command: number) =>
  function (
    this: Layer,
    x: number,
    y: number,
    width: number,
    height: number,
    smoothness = ellipsePoints(width, height),
  ) {
    const list = listOf(this);
    ellipsePath(list, x, y, width, height, smoothness);
    list.push(command);
    return this;
  };
const pointsCall = (command: number) =>
  function (this: Layer, ...path: PointsPath) {
    const list = listOf(this);
    pointsPath(list, ...path);
    list.push(command);
    return this;
  };
const replacements: Record<string, unknown> = {
  renderWebGL: renderGraphics,
  fillEllipse: ellipseCall(COMMAND.FILL_PATH),
  strokeEllipse: ellipseCall(COMMAND.STROKE_PATH),
  fillPoints: pointsCall(COMMAND.FILL_PATH),
  strokePoints: pointsCall(COMMAND.STROKE_PATH),
};

/**
 * Use this renderer for every Phaser Graphics (on Phaser 3.90.0 only).
 * `on = false` puts Phaser's own back (for measuring one against the other).
 */
export function installGraphicsRenderer(lib: typeof Phaser, on = true) {
  if (lib.VERSION !== GRAPHICS_RENDER_PHASER) return false;
  P = lib;
  earcut = (lib.Geom.Polygon as unknown as { Earcut: typeof earcut }).Earcut;
  tempMatrix ??= new P.GameObjects.Components.TransformMatrix();
  const proto = P.GameObjects.Graphics.prototype as unknown as Record<
    string,
    unknown
  >;
  originals ??= Object.fromEntries(
    Object.keys(replacements).map((k) => [k, proto[k]]),
  );
  Object.assign(proto, on ? replacements : originals);
  return on;
}
