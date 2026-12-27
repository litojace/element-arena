// The redesigned Tidelotl as one still drawing on a 2D canvas, for a picture
// that is painted ahead (the story's scenery): standing at three-quarter view
// and pleased with itself. The battle's rig places the same pieces, as images.
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlPose,
} from "../../../../boss-tidelotl";
import { BUILD } from "../../../../boss-redesign/tidelotl/build";
import { tidelotlPiecesOf } from "../../../../boss-redesign/tidelotl/pieces";
import { drawPieces, paintFiner } from "./boss-still";

/** On its legs: the battle has it afloat when it is calm. */
const STANDING: Partial<LotlPose> = {
  h: 54,
  legF: "stand",
  legB: "stand",
  expr: "smug",
  mouth: "smirk",
};
/** Turned to its left, as in the briefing. */
const THREE_QUARTER = 1;
const SHADE = /^(shadow|deep)$/;

/**
 * Draw it with the middle of its place on the floor at `cx`, `cy`, `k` times
 * its battle size, its pieces painted `sharper` times as fine as the
 * battle's. No shade under it, and none on its far side.
 */
export function drawStanding(
  ctx: CanvasRenderingContext2D,
  { cx, cy, k }: { cx: number; cy: number; k: number },
  sharper: number,
) {
  const calm = tidelotlPose({
    clock: 0.3,
    phase: 1,
    reduced: true,
    windup: 0,
    castAge: 99,
    stranded: false,
    stagger: false,
    hurt: 0,
    dead: false,
    rise: 1,
    deathSink: 0,
    roarAge: 99,
  });
  const { placements } = tidelotlPlacements(
    { ...calm, ...STANDING },
    THREE_QUARTER,
    1,
    false,
    false,
    "raid",
    BUILD,
  );
  const body = placements.filter(({ piece }) => !SHADE.test(piece)),
    used = new Set(body.map(({ piece }) => piece));
  const atlas = paintFiner(
    tidelotlPiecesOf("raid").filter(({ name }) => used.has(name)),
    sharper,
  );
  drawPieces(ctx, atlas, body, { x: cx, y: cy, scale: k });
}
