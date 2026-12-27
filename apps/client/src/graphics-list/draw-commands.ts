import type Phaser from "phaser";
import { arcSegments } from "./arc-segments";
import { COMMAND } from "./commands";
import { convexPath } from "./convex-path";
import { PathPoints, STRIDE } from "./path-points";
import { strokeRing } from "./ring";
import { meshOf, writeMesh } from "./stills";
import {
  fillBand,
  fillCut,
  fillEllipse,
  fillConvex,
  fillRect,
  fillTriangles,
  strokePath,
  TRIANGLE,
  type ShapePipeline,
} from "./vertices";

type Matrix = Phaser.GameObjects.Components.TransformMatrix;
/** Writes a layer's list of commands into a pipeline's vertices. */
export type DrawCommands = (
  commands: ArrayLike<number>,
  pipeline: ShapePipeline,
  /** From the layer's own space to the screen. */
  calcMatrix: Matrix,
  alpha: number,
) => void;

const PI2 = Math.PI * 2;

/** The loop of Phaser 3.90's GraphicsWebGLRenderer (graphics-render.ts). */
export function commandDrawer(lib: typeof Phaser): DrawCommands {
  const currentMatrix = new lib.GameObjects.Components.TransformMatrix(),
    getTint = lib.Renderer.WebGL.Utils.getTintAppendFloatAlpha,
    // Phaser's own; its typings leave it out.
    earcut = (
      lib.Geom.Polygon as unknown as { Earcut: (flat: number[]) => number[] }
    ).Earcut,
    points = new PathPoints(),
    matrixStack: number[][] = [],
    /** The corners of a triangle's outline, back to the first. */
    corners = new Float64Array(STRIDE * 4);
  return (commands, pipeline, calcMatrix, alpha) => {
    currentMatrix.loadIdentity();
    let lineWidth = 1;
    const fillTint = pipeline.fillTint;
    const strokeTint = pipeline.strokeTint;
    // Screen pixels per unit of the Graphics' own space (for arc segments).
    // Recomputed when the Graphics' own transform commands change it.
    let unitScale = matrixScale(calcMatrix, currentMatrix);
    // Whether a path is being written, for the next point to carry on.
    let begun = false;
    let pathOpen = true;
    points.clear();
    let moved = true;
    const shapeMatrix = () => {
      if (moved) calcMatrix.multiply(currentMatrix, pipeline.calcMatrix);
      moved = false;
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
        case COMMAND.FILL_PATH:
          fillPaths(pipeline, points, shapeMatrix(), earcut);
          break;
        case COMMAND.STROKE_PATH:
          strokePaths(pipeline, points, lineWidth, pathOpen, shapeMatrix());
          break;
        case COMMAND.FILL_POINTS:
        case COMMAND.STROKE_POINTS: {
          const filled = commands[i] === COMMAND.FILL_POINTS,
            count = commands[++i];
          pathOpen = commands[++i] === 0;
          points.through(commands, i + 1, count, lineWidth);
          i += count * 2;
          begun = true;
          if (!pathOpen) points.close();
          if (filled) fillPaths(pipeline, points, shapeMatrix(), earcut);
          else
            strokePaths(pipeline, points, lineWidth, pathOpen, shapeMatrix());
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
          fillRect(
            pipeline,
            commands[++i],
            commands[++i],
            commands[++i],
            commands[++i],
            shapeMatrix(),
          );
          break;
        case COMMAND.FILL_TRIANGLE: {
          // An aura is hundreds of them in one colour, one after another.
          let count = 1;
          while (commands[i + count * TRIANGLE] === COMMAND.FILL_TRIANGLE)
            count++;
          fillTriangles(pipeline, commands, i, count, shapeMatrix());
          i += count * TRIANGLE - 1;
          break;
        }
        case COMMAND.STROKE_TRIANGLE: {
          for (let n = 0; n < 4; n++) {
            const from = i + 1 + (n % 3) * 2;
            corners[n * STRIDE] = commands[from];
            corners[n * STRIDE + 1] = commands[from + 1];
            corners[n * STRIDE + 2] = lineWidth;
          }
          i += 6;
          strokePath(pipeline, corners, 0, 4, lineWidth, false, shapeMatrix());
          break;
        }
        case COMMAND.STILL: {
          const mesh = meshOf(commands[++i]),
            x = commands[++i],
            y = commands[++i],
            wider = commands[++i],
            higher = commands[++i],
            share = commands[++i] * alpha,
            color = commands[++i];
          if (mesh)
            writeMesh(
              pipeline,
              mesh,
              x,
              y,
              wider,
              higher,
              share,
              color,
              shapeMatrix(),
            );
          break;
        }
        case COMMAND.FILL_BAND: {
          const stations = commands[++i];
          fillBand(pipeline, commands, i + 1, stations, shapeMatrix());
          i += stations * 4;
          break;
        }
        case COMMAND.FILL_ELLIPSE:
        case COMMAND.STROKE_ELLIPSE: {
          const filled = commands[i] === COMMAND.FILL_ELLIPSE,
            x = commands[++i],
            y = commands[++i],
            halfWidth = commands[++i],
            halfHeight = commands[++i],
            most = Math.max(Math.abs(halfWidth), Math.abs(halfHeight)),
            // It asked for the sharpest screen there is: no more than this one shows.
            round = Math.min(commands[++i], arcSegments(most * unitScale)),
            matrix = shapeMatrix();
          if (filled)
            fillEllipse(pipeline, x, y, halfWidth, halfHeight, round, matrix);
          else
            strokeRing(
              pipeline,
              x,
              y,
              halfWidth,
              halfHeight,
              round,
              lineWidth,
              matrix,
            );
          break;
        }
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
          moved = true;
          unitScale = matrixScale(calcMatrix, currentMatrix);
          break;
        case COMMAND.TRANSLATE:
          currentMatrix.translate(commands[++i], commands[++i]);
          moved = true;
          break;
        case COMMAND.SCALE:
          currentMatrix.scale(commands[++i], commands[++i]);
          moved = true;
          unitScale = matrixScale(calcMatrix, currentMatrix);
          break;
        case COMMAND.ROTATE:
          currentMatrix.rotate(commands[++i]);
          moved = true;
          break;
      }
    }
  };
}

function fillPaths(
  pipeline: ShapePipeline,
  points: PathPoints,
  matrix: Matrix,
  earcut: (flat: number[]) => number[],
) {
  for (let p = 0; p < points.paths; p++) {
    const from = points.from(p),
      length = points.length(p);
    if (convexPath(points.xyw, from, length))
      fillConvex(pipeline, points.xyw, from, length, matrix);
    else fillCut(pipeline, points.xyw, from, length, matrix, earcut);
  }
}
function strokePaths(
  pipeline: ShapePipeline,
  points: PathPoints,
  width: number,
  open: boolean,
  matrix: Matrix,
) {
  for (let p = 0; p < points.paths; p++)
    strokePath(
      pipeline,
      points.xyw,
      points.from(p),
      points.length(p),
      width,
      open,
      matrix,
    );
}

/** The larger of a combined transform's two axis scales (screen px per unit). */
function matrixScale(parent: Matrix, current: Matrix) {
  const a = parent.a * current.a + parent.c * current.b;
  const b = parent.b * current.a + parent.d * current.b;
  const c = parent.a * current.c + parent.c * current.d;
  const d = parent.b * current.c + parent.d * current.d;
  return Math.max(Math.hypot(a, b), Math.hypot(c, d));
}
