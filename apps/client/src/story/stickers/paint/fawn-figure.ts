/**
 * Fawnfare held still for a sticker: the story's own pieces and poses
 * (story/fawnfare/), put together once on a canvas.
 */
import type { Stage } from "../../fawnfare/anatomy";
import { paintStage } from "../../fawnfare/atlas";
import type { Expression } from "../../fawnfare/face";
import { drawnView, placeFawn, type Facing } from "../../fawnfare/placement";
import type { Pose } from "../../fawnfare/pose";
import { fawnPose, type FawnMove } from "../../fawnfare/poses";
import type { Figure } from "./champion-figure";

export interface FawnOrder {
  stage: Stage;
  move: FawnMove;
  facing: Facing;
  expression: Expression;
  /** Its eyes, where they aren't the expression's. */
  eyes?: Expression;
  /** Seconds into the move. */
  t?: number;
  /** Pieces left out, for the sticker to draw its own. */
  without?: readonly string[];
  /** Changes to the pose's joints. */
  adjust?(pose: Pose): void;
}

/** Pixels an art unit: more than any sticker draws it at. */
const ZOOM = 3;
/** The room round the ground's middle, art units: to a side, above, below. */
const ROOM = { side: 130, up: 210, down: 30 };

/** Its picture; its box is in art units round the ground's middle. */
export async function fawnFigure(o: FawnOrder): Promise<Figure> {
  const painted = await paintStage(o.stage, ZOOM);
  const pose = fawnPose({
    move: o.move,
    stage: o.stage,
    view: drawnView(o.facing),
    t: o.t ?? 0,
    time: 0,
    reduced: true,
    expression: o.expression,
  });
  if (o.eyes) pose.eyes = o.eyes;
  o.adjust?.(pose);
  const canvas = document.createElement("canvas");
  canvas.width = ROOM.side * 2 * ZOOM;
  canvas.height = (ROOM.up + ROOM.down) * ZOOM;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("fawn-figure: no 2D context for Fawnfare");
  c.translate(ROOM.side * ZOOM, ROOM.up * ZOOM);
  for (const p of placeFawn(o.stage, o.facing, pose).pieces) {
    if (o.without?.includes(p.part)) continue;
    if (p.part === "shadow") continue;
    const cell = painted.cells.get(p.frame);
    if (!cell) throw new Error(`fawn-figure: no piece "${p.frame}"`);
    c.save();
    c.translate(p.x * ZOOM, p.y * ZOOM);
    c.rotate(p.rot);
    c.scale(p.sx, p.sy);
    c.drawImage(
      painted.canvas,
      cell.px,
      cell.py,
      cell.w,
      cell.h,
      (cell.box[0] - p.pivot[0]) * ZOOM,
      (cell.box[1] - p.pivot[1]) * ZOOM,
      cell.w,
      cell.h,
    );
    c.restore();
  }
  return {
    picture: canvas,
    left: -ROOM.side,
    top: -ROOM.up,
    width: ROOM.side * 2,
    height: ROOM.up + ROOM.down,
  };
}
