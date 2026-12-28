// In the harness page: where a limb of Inkpurr in his pot is see-through past
// his body. A limb melts into him at its joint; that must stay over him, or
// the scene shows through between the two (28 Dec, his ears).
import {
  INK_SCALE,
  inkPlacements,
  inkPose,
  type InkCue,
  type Placement,
} from "../../apps/client/src/boss-inkpurr";
import { potBuild } from "../../apps/client/src/boss-redesign/inkpurr-pot/build";
import page from "../../apps/client/src/boss-redesign/painted/inkpurr-pot.json";
import pictureUrl from "../../apps/client/src/boss-redesign/painted/inkpurr-pot.webp?url";

interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
  q: number;
  ox: number;
  oy: number;
}
const FRAMES = page.frames as unknown as Record<string, Cell>,
  SPLITS = page.splits as unknown as Record<string, string[] | undefined>;
/** Drawn so many pixels to a unit of his, on a board this wide and tall. */
const FINE = 3,
  BOARD = 1000,
  FLOOR = 0.72;
const LIMB = /^(ear[LR]|paw[LR]|tail)$/,
  SOLID = /^(body|pot|potFront|lid)$/;
/** Between these an ink pixel is see-through (of 255)... */
const CLEAR = 30,
  FULL = 225;
/** ...and an edge is no wider than this; a fade is. */
const EDGE = 4;

function board() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = BOARD;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw Error("soft joints: no canvas to draw him on");
  return ctx;
}
function drawPiece(
  ctx: CanvasRenderingContext2D,
  picture: ImageBitmap,
  p: Placement,
) {
  const k = FINE / INK_SCALE;
  for (const name of [p.piece, ...(SPLITS[p.piece] ?? [])]) {
    const f = FRAMES[name];
    if (!f) throw Error(`soft joints: "${name}" is not on his page`);
    ctx.setTransform(k, 0, 0, k, BOARD / 2, BOARD * FLOOR);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(p.sx, p.sy);
    ctx.drawImage(
      picture,
      f.x,
      f.y,
      f.w,
      f.h,
      -f.ox,
      -f.oy,
      f.w / f.q,
      f.h / f.q,
    );
  }
}
function alphaOf(picture: ImageBitmap, parts: Placement[]) {
  const ctx = board();
  for (const p of parts) drawPiece(ctx, picture, p);
  const { data } = ctx.getImageData(0, 0, BOARD, BOARD);
  return (at: number) => data[at * 4 + 3];
}

export interface Pose {
  facing: number;
  cue: Partial<InkCue>;
}
/** Each limb's see-through part past his body, in his square units, pose by pose. */
export async function softPastHim(poses: Pose[]) {
  const picture = await createImageBitmap(
      await (await fetch(pictureUrl)).blob(),
    ),
    found: { limb: string; pose: Pose; units: number }[] = [];
  for (const pose of poses) {
    const cue: InkCue = {
        clock: 2,
        phase: 1,
        reduced: true,
        windup: 0,
        castAge: 99,
        exposed: false,
        stagger: false,
        dead: false,
        deadAge: 0,
        roarAge: 99,
        flicker: false,
        hurt: 0,
        ...pose.cue,
      },
      P = inkPose(cue);
    potBuild.temper?.settle(P, cue);
    const { placements } = inkPlacements(
        P,
        { facing: pose.facing, phase: cue.phase, clock: cue.clock },
        potBuild,
      ),
      him = alphaOf(
        picture,
        placements.filter((p) => SOLID.test(p.key)),
      );
    for (const limb of placements.filter((p) => LIMB.test(p.key))) {
      const own = alphaOf(picture, [limb]),
        soft = (at: number) => own(at) > CLEAR && own(at) < FULL;
      let count = 0;
      for (let y = EDGE; y < BOARD - EDGE; y++)
        for (let x = EDGE; x < BOARD - EDGE; x++) {
          const at = y * BOARD + x;
          if (
            soft(at) &&
            him(at) < FULL &&
            soft(at - EDGE) &&
            soft(at + EDGE) &&
            soft(at - EDGE * BOARD) &&
            soft(at + EDGE * BOARD)
          )
            count++;
        }
      if (count) found.push({ limb: limb.key, pose, units: count / FINE ** 2 });
    }
  }
  return found;
}
