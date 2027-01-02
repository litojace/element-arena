// In the harness page: Inkpurr for his poster, from ahead. His rig still lays
// every part; here he glares, smirks with two small fangs, and holds his pot's
// rim with both paws, his weight on them.
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import { WORLD_ART } from "../../../packages/shared/src/world-art";
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";
import { shoulderAt } from "../../../apps/client/src/boss-redesign/inkpurr-pot/build";
import {
  SIZE,
  atJoint,
  seated,
} from "../../../apps/client/src/boss-redesign/inkpurr-pot/seat";
import {
  BODY,
  SHOULDER,
} from "../../../apps/client/src/boss-redesign/inkpurr-pot/solids";
import { wetInk } from "../../../apps/client/src/boss-redesign/inkpurr-pot/wet-ink";
import type { InkBuild } from "../../../apps/client/src/boss-redesign/inkpurr/skeleton";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import {
  DEG,
  VIEWS,
  add,
  vec,
  type Vec,
} from "../../../apps/client/src/boss-redesign/kit/view";
import {
  ball,
  flow,
  limb,
  type Field,
} from "../../../apps/client/src/boss-redesign/solids/field";
import { paintField } from "../../../apps/client/src/boss-redesign/solids/march";

const smooth = (from: number, to: number, x: number) => {
    const k = Math.min(1, Math.max(0, (x - from) / (to - from)));
    return k * k * (3 - 2 * k);
  },
  apart = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** The view from ahead. */
const VIEW = 0;
/** The middle of a body, which his face and his pot are painted about. */
const CENTER = { x: 0, y: 0 };
/** The rig's own fang, in its smirk, and where the poster sets a second. */
const FANG = { x: 13.5, y: 13 },
  SECOND = { x: -10.5, y: 14.2 };
/** His smirk with a fang at its other corner too. */
const twoFangs =
  (build: InkBuild) =>
  (piece: PieceSpec): PieceSpec => ({
    ...piece,
    paint(ctx) {
      const at = build.mouth[VIEW],
        x = at.x + FANG.x * SIZE,
        y = at.y + FANG.y * SIZE;
      piece.paint(ctx);
      ctx.save();
      ctx.translate((SECOND.x - FANG.x) * SIZE, (SECOND.y - FANG.y) * SIZE);
      ctx.beginPath();
      ctx.ellipse(x, y + 0.6, 2.75, 4.5, 0, 0, Math.PI * 2);
      ctx.clip();
      piece.paint(ctx);
      ctx.restore();
    },
  });

/** Holding the rim: his left elbow up and out over it, his paw pressed onto it. x is outward. */
const GRIP = { elbow: vec(80, 114, 46), paw: vec(50, 91, 71) },
  /** His toes from his paw's middle, curled down over the rim. */
  TOES = [vec(-11, -8, 11), vec(0, -10.5, 13), vec(11, -8, 11)];
const gripping: Field = flow([
  [limb(SHOULDER, GRIP.elbow, 16, 14.5), 0.1],
  [limb(GRIP.elbow, GRIP.paw, 14.5, 14), 12],
  // Pressed flat by his weight.
  [ball(GRIP.paw, vec(20.5, 16, 17.5)), 12],
  ...TOES.map((toe): [Field, number] => [
    ball(add(GRIP.paw, toe), vec(8, 8.5, 7.5)),
    2.6,
  ]),
]);
const grips = (piece: PieceSpec): PieceSpec => {
  const joint = shoulderAt(VIEW, "L"),
    paw = seated(VIEWS[VIEW], GRIP.paw),
    whole = flow([
      [BODY, 0.1],
      [gripping, 15],
    ]);
  return {
    ...piece,
    keep: { x: paw.x - joint.x, y: paw.y - joint.y, r: 20 },
    paint: (ctx) =>
      atJoint(ctx, joint, () =>
        paintField(
          ctx,
          whole,
          VIEWS[VIEW],
          (hit) =>
            wetInk(hit, {
              // The glint sits on the paw, not on the slope of the shoulder.
              gloss: smooth(36, 24, apart(hit.p, GRIP.paw)),
            }),
          // Only what rises over his own skin.
          {
            shows: ({ p }) =>
              smooth(0.15, 2.2, BODY(p.x, p.y, p.z) - whole(p.x, p.y, p.z)),
          },
        ),
      ),
  };
};
/** His pot, dark right round the paws that press on it. */
const pressed = (piece: PieceSpec): PieceSpec => ({
  ...piece,
  paint(ctx) {
    piece.paint(ctx);
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    for (const side of [1, -1]) {
      const { x, y } = seated(
          VIEWS[VIEW],
          vec(side * GRIP.paw.x, GRIP.paw.y, GRIP.paw.z),
        ),
        r = 25,
        shade = ctx.createRadialGradient(x, y + 3, 12, x, y + 3, r);
      shade.addColorStop(0, "rgb(30 16 62 / 0.75)");
      shade.addColorStop(1, "rgb(30 16 62 / 0)");
      ctx.fillStyle = shade;
      ctx.fillRect(x - r, y + 3 - r, r * 2, r * 2);
    }
    ctx.restore();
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

/** How far over his pot's foot the game paints the middle of his pool. */
const POOL_OVER = 6;
/** The ink he stands in, as flat on the floor as an eye `down` degrees over it sees it. */
const lyingFlat =
  (down: number) =>
  (piece: PieceSpec): PieceSpec => ({
    ...piece,
    paint(ctx) {
      const flat = Math.sin(down * DEG) / WORLD_ART.groundY;
      ctx.save();
      ctx.transform(1, 0, 0, flat, 0, POOL_OVER * flat);
      piece.paint(ctx);
      ctx.restore();
    },
  });

/** `down`: how many degrees the poster looks down on the floor he is on. */
export function holdInkpurr(
  design: InkpurrDesign,
  down: number,
): InkpurrDesign {
  const { build } = design,
    { temper } = build;
  if (!temper)
    throw new Error("holdInkpurr: this Inkpurr has no temper to pose");
  const changed: Record<string, (piece: PieceSpec) => PieceSpec> = {
      [`eyes_${VIEW}_glare`]: (piece) => smoothed(blushOnCheeks(piece)),
      [`mouth_${VIEW}_smirk`]: twoFangs(build),
      [`arm_${VIEW}_L_rest_0`]: grips,
      [`lid_${VIEW}`]: smoothed,
      puddle: lyingFlat(down),
      [`pot_${VIEW}_1`]: (piece) => smoothed(pressed(piece)),
    },
    // A piece cut in cells shows hairlines between them at this size.
    large = new RegExp(`^(arm|body|ear|lid|pot|tail)_${VIEW}`);
  return {
    ...design,
    build: {
      ...build,
      // What drips off his paws hangs where they are now.
      reach(view, side, pose) {
        if (pose !== "rest") return build.reach(view, side, pose);
        const joint = shoulderAt(view, side),
          paw = seated(
            VIEWS[view],
            vec(
              side === "L" ? GRIP.paw.x : -GRIP.paw.x,
              GRIP.paw.y,
              GRIP.paw.z,
            ),
          );
        return { x: paw.x - joint.x, y: paw.y - joint.y };
      },
      temper: {
        ...temper,
        settle(pose, cue) {
          temper.settle(pose, cue);
          pose.look = "glare";
          pose.mouth = "smirk";
        },
      },
    },
    pieces: () =>
      design
        .pieces()
        .map((piece) => changed[piece.name]?.(piece) ?? piece)
        .map((piece) =>
          large.test(piece.name) ? { ...piece, whole: true } : piece,
        ),
  };
}
