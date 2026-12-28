// In the harness page: a redesigned boss alone on a clear board, large, held in
// a pose by the battle's own rig, for the paintings made of it (cutout.ts).
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import { blank, context, drawBoss, poseDesign, seenOn } from "./posed-boss";

/** The pieces are painted this many times finer than for a fight. */
const FINER = 2.6;

/** The piece left out: a speck too faint to be seen, since a page has no empty one. */
const leftOut = (piece: PieceSpec): PieceSpec => ({
  ...piece,
  outline: undefined,
  fades: undefined,
  under: undefined,
  paint(ctx) {
    // Inside its own box, which need not hold the point it is placed by.
    const [left, top, right, bottom] = piece.box;
    ctx.fillStyle = "rgb(255 255 255 / 0.04)";
    ctx.fillRect((left + right) / 2 - 1, (top + bottom) / 2 - 1, 2, 2);
  },
});

/**
 * A PNG (base64), trimmed to the boss: all of it, or only the pieces whose
 * names `only` finds.
 */
export async function paintCutout(
  boss: keyof BossDesigns,
  design: string,
  cue: object,
  only = "",
) {
  poseDesign(design);
  const drawn = bossRedesignOf(boss)!,
    wanted = new RegExp(only),
    pieces = drawn.pieces as (...asked: unknown[]) => PieceSpec[];
  useBossRedesign(boss, {
    ...drawn,
    pieces: (...asked: unknown[]) =>
      pieces(...asked)
        .map((p) => ({ ...p, q: p.q * FINER }))
        .map((p) => (wanted.test(p.name) ? p : leftOut(p))),
  } as never);
  const { board } = await drawBoss(boss, cue),
    { x, y, width, height } = seenOn(board),
    canvas = blank(width, height);
  context(canvas).drawImage(board, -x, -y);
  return canvas.toDataURL("image/png").split(",")[1];
}
