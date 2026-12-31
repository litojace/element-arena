// In the harness page: a 2.0 Inkpurr, posed by the rig's own code and drawn
// from the picture he ships as, part by part, to measure what shows.
import {
  INK_SCALE,
  inkPlacements,
  inkPose,
  type InkCue,
  type InkLookOpts,
  type Placement,
} from "../../apps/client/src/boss-inkpurr";
import type { InkpurrDesign } from "../../apps/client/src/boss-redesign/registry";

interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
  q: number;
  ox: number;
  oy: number;
}
/** A design with the page it ships. */
export interface Shipped {
  build: InkpurrDesign["build"];
  frames: Record<string, Cell>;
  splits: Record<string, string[] | undefined>;
  picture: ImageBitmap;
}
export async function shipped(
  build: InkpurrDesign["build"],
  page: { frames: unknown; splits: unknown },
  url: string,
): Promise<Shipped> {
  return {
    build,
    frames: page.frames as Shipped["frames"],
    splits: page.splits as Shipped["splits"],
    picture: await createImageBitmap(await (await fetch(url)).blob()),
  };
}

/** The board he is drawn on, this wide and tall. */
export const BOARD = 1000;
const FLOOR = 0.72;

export interface Pose {
  facing: number;
  cue: Partial<InkCue>;
}
/** Where all his pieces go in a pose. */
export function placed(
  { build }: Shipped,
  { facing, cue: asked }: Pose,
  shadow?: InkLookOpts["shadow"],
) {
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
      ...asked,
    },
    P = inkPose(cue);
  build.temper?.settle(P, cue);
  return inkPlacements(
    P,
    { facing, phase: cue.phase, clock: cue.clock, shadow },
    build,
  ).placements;
}

function drawPiece(
  ctx: CanvasRenderingContext2D,
  { frames, splits, picture }: Shipped,
  p: Placement,
  fine: number,
) {
  const k = fine / INK_SCALE;
  for (const name of [p.piece, ...(splits[p.piece] ?? [])]) {
    const f = frames[name];
    if (!f) throw Error(`Inkpurr drawn: "${name}" is not on his page`);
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
/** How solid these pieces are together (0 to 255), pixel by pixel of the board, `fine` pixels to a unit of his. */
export function alphaOf(him: Shipped, parts: Placement[], fine: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = BOARD;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw Error("Inkpurr drawn: no canvas to draw him on");
  for (const p of parts) drawPiece(ctx, him, p, fine);
  const { data } = ctx.getImageData(0, 0, BOARD, BOARD);
  return (at: number) => data[at * 4 + 3];
}
