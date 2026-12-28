// In the harness page: Inkpurr for his poster. His rig still lays every part.
// He wears two things its attacks never show together: both paws thrown up, and
// the round mouth he blows your lanterns out with, under a sly brow. His far paw
// is thrown wide of his head, and his far whiskers stream in his own breath.
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";
import { shoulderAt } from "../../../apps/client/src/boss-redesign/inkpurr-pot/build";
import {
  atJoint,
  seated,
} from "../../../apps/client/src/boss-redesign/inkpurr-pot/seat";
import {
  BODY,
  SHOULDER,
} from "../../../apps/client/src/boss-redesign/inkpurr-pot/solids";
import { wetInk } from "../../../apps/client/src/boss-redesign/inkpurr-pot/wet-ink";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { VIEWS, vec } from "../../../apps/client/src/boss-redesign/kit/view";
import {
  ball,
  flow,
  limb,
} from "../../../apps/client/src/boss-redesign/solids/field";
import { paintField } from "../../../apps/client/src/boss-redesign/solids/march";

/** The three-quarter view his pose shows; his left is his far side in it. */
const VIEW = 1;
const LOOK = "glare";
/** The middle of a body, which his face is painted about. */
const CENTER = { x: 0, y: 0 };
/** His far arm, thrown out past his cheek: its elbow, and its paw. */
const ELBOW = vec(98, 119, 48),
  PAW = vec(118, 170, 78);
const ARM = flow([
  [limb(SHOULDER, ELBOW, 16, 14.5), 0.1],
  [limb(ELBOW, PAW, 14.5, 14), 12],
  [ball(PAW, vec(20, 19, 18.5)), 12],
]);
function farArm(piece: PieceSpec): PieceSpec {
  const joint = shoulderAt(VIEW, "L"),
    paw = seated(VIEWS[VIEW], PAW),
    [left, top, right, bottom] = piece.box,
    ROOM = 40;
  return {
    ...piece,
    box: [
      left,
      Math.min(top, paw.y - joint.y - ROOM),
      Math.max(right, paw.x - joint.x + ROOM),
      bottom,
    ],
    paint: (ctx) =>
      atJoint(ctx, joint, () =>
        paintField(ctx, ARM, VIEWS[VIEW], (hit) => wetInk(hit)),
      ),
  };
}
/** Turned up about where they grow, as far as the breath under them lifts them. */
const LIFTED = -0.42;
const streaming = (piece: PieceSpec): PieceSpec => ({
  ...piece,
  box: [-64, -56, 70, 30],
  paint(ctx) {
    // Turned, its foot would leave his cheek.
    ctx.translate(-5, 0);
    ctx.rotate(LIFTED);
    piece.paint(ctx);
  },
});
/** Painted larger, then shrunk: what is painted on its glaze has no stair steps. */
const TIMES = 3;
const smoothed = (piece: PieceSpec): PieceSpec => ({
  ...piece,
  paint(ctx: Ctx) {
    const { width, height } = ctx.canvas,
      { a, b, c, d, e, f } = ctx.getTransform(),
      large = document.createElement("canvas");
    large.width = width * TIMES;
    large.height = height * TIMES;
    const own = canvas2d(large, `${piece.name}, painted larger`);
    own.setTransform(
      a * TIMES,
      b * TIMES,
      c * TIMES,
      d * TIMES,
      e * TIMES,
      f * TIMES,
    );
    piece.paint(own);
    ctx.save();
    ctx.resetTransform();
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(large, 0, 0, width, height);
    ctx.restore();
  },
});
/** The height on his face, in the battle's units, that only his cheeks reach under. */
const UNDER_EYES = 150;
/** His blush stays on his cheeks: past their edge it would lie on his far arm. */
const blushOnCheeks = (piece: PieceSpec): PieceSpec => ({
  ...piece,
  paint(ctx) {
    piece.paint(ctx);
    const { canvas } = ctx,
      mask = document.createElement("canvas");
    mask.width = canvas.width;
    mask.height = canvas.height;
    const own = canvas2d(mask, `${piece.name}: his cheeks`);
    own.setTransform(ctx.getTransform());
    atJoint(own, CENTER, () => {
      paintField(own, BODY, VIEWS[VIEW], () => [0, 0, 0]);
      const eyes = VIEWS[VIEW].at(vec(0, UNDER_EYES, 60)).y;
      own.fillRect(-200, eyes - 200, 400, 200);
    });
    ctx.save();
    ctx.resetTransform();
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(mask, 0, 0);
    ctx.restore();
  },
});
const OF_VIEW = new RegExp(`^(arm|body|ear|lid|pot|tail)_${VIEW}`);
const CHANGED: Record<string, (piece: PieceSpec) => PieceSpec> = {
  [`arm_${VIEW}_L_up_0`]: farArm,
  [`whisker_${VIEW}_L`]: streaming,
  [`eyes_${VIEW}_${LOOK}`]: (piece) => smoothed(blushOnCheeks(piece)),
  [`lid_${VIEW}`]: smoothed,
  [`pot_${VIEW}_1`]: smoothed,
};

export function holdInkpurr(design: InkpurrDesign): InkpurrDesign {
  const { build } = design,
    { temper } = build;
  if (!temper)
    throw new Error("holdInkpurr: this Inkpurr has no temper to pose");
  return {
    ...design,
    build: {
      ...build,
      temper: {
        ...temper,
        settle(pose, cue) {
          temper.settle(pose, cue);
          pose.look = LOOK;
          pose.mouth = "o";
        },
      },
    },
    pieces: () =>
      design
        .pieces()
        .map((piece) => CHANGED[piece.name]?.(piece) ?? piece)
        // A piece cut in cells shows hairlines between them at this size.
        .map((piece) =>
          OF_VIEW.test(piece.name) ? { ...piece, whole: true } : piece,
        ),
  };
}
