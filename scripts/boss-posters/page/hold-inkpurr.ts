// In the harness page: Inkpurr for a poster. His rig still lays every part; the
// pose asked for (CatHold) says what of him differs from it: his look and mouth,
// where his arms reach, his whiskers in his own breath, his body poured out long
// of his pot.
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";
import { shoulderAt } from "../../../apps/client/src/boss-redesign/inkpurr-pot/build";
import {
  SIZE,
  atJoint,
  facingUs,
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
import { VIEWS, vec } from "../../../apps/client/src/boss-redesign/kit/view";
import {
  ball,
  curve,
  flow,
  limb,
  mirrored,
  tube,
  type Field,
} from "../../../apps/client/src/boss-redesign/solids/field";
import { paintField } from "../../../apps/client/src/boss-redesign/solids/march";

type Three = readonly [number, number, number];
type Side = "L" | "R";
export interface CatHold {
  look: "idle" | "glare" | "wide" | "annoyed" | "feral";
  mouth: "smirk" | "grin" | "o" | "hiss";
  /** An arm that reaches elsewhere than the rig's pose `as`: its elbow and paw, x outward. */
  arms?: Partial<Record<Side, { as: string; elbow: Three; paw: Three }>>;
  /** His far whiskers stream in his own breath. */
  blows?: boolean;
  /**
   * Poured long out of his pot, which is then cut apart: the places his body
   * runs through from his chest on, across and up as we see him, how thick.
   */
  poured?: readonly Three[];
}
/** Two small fangs in a mouth whose rig has none or one: across it and down it, as the rig's. */
const FANGS: Partial<Record<CatHold["mouth"], readonly [number, number][]>> = {
  smirk: [[-10.5, 14.2]],
  o: [
    [-4.4, 6.6],
    [4.4, 6.6],
  ],
};
/** The rig's own fang, in its smirk: where, and how narrow each view shows it. */
const FANG = [13.5, 13] as const,
  SQUEEZE = [1, 0.84, 0.5];
/** Blown as wide as this, against the rig's: there is room for them. */
const WIDER = 1.28,
  BLOWN = 17;
/** The middle of a body, which his face is painted about. */
const CENTER = { x: 0, y: 0 };

/** A mouth with the smirk's fang set under its lip at each of `places`. */
function fanged(
  view: number,
  mouth: CatHold["mouth"],
  build: InkBuild,
  smirk: PieceSpec,
) {
  const at = build.mouth[view],
    /** A place on his mouth, in the battle's units. */
    on = (x: number, y: number) =>
      [at.x + x * SQUEEZE[view] * SIZE, at.y + y * SIZE] as const,
    [fx, fy] = on(...FANG);
  return (piece: PieceSpec): PieceSpec => ({
    ...piece,
    paint(ctx) {
      ctx.save();
      if (mouth === "o") {
        const [x, y] = on(0, BLOWN);
        ctx.translate(x, y);
        ctx.scale(WIDER, WIDER);
        ctx.translate(-x, -y);
        // His nose stays as it is: only what is under it is blown wider.
        ctx.beginPath();
        ctx.rect(x - 20, y - 8.4, 40, 40);
        ctx.clip();
      }
      piece.paint(ctx);
      ctx.restore();
      if (mouth === "o") {
        ctx.save();
        ctx.beginPath();
        ctx.rect(at.x - 20, at.y - 20, 40, 20 + 6 * SIZE);
        ctx.clip();
        piece.paint(ctx);
        ctx.restore();
      }
      for (const place of FANGS[mouth] ?? []) {
        const [x, y] = on(...place);
        ctx.save();
        ctx.translate(x - fx, y - fy);
        ctx.beginPath();
        ctx.ellipse(fx, fy + 2.6, 2.45, 4, 0, 0, Math.PI * 2);
        ctx.clip();
        smirk.paint(ctx);
        ctx.restore();
      }
    },
  });
}
/** An arm that reaches where the pose sends it, past his cheek. */
function reaching(
  view: number,
  side: Side,
  { elbow, paw }: { elbow: Three; paw: Three },
) {
  const bend = vec(...elbow),
    end = vec(...paw),
    own = flow([
      [limb(SHOULDER, bend, 16, 14.5), 0.1],
      [limb(bend, end, 14.5, 14), 12],
      [ball(end, vec(20, 19, 18.5)), 12],
    ]),
    arm = side === "L" ? own : mirrored(own),
    ROOM = 40;
  return (piece: PieceSpec): PieceSpec => {
    const joint = shoulderAt(view, side),
      at = seated(VIEWS[view], side === "L" ? end : vec(-end.x, end.y, end.z)),
      [left, top, right, bottom] = piece.box;
    return {
      ...piece,
      box: [
        Math.min(left, at.x - joint.x - ROOM),
        Math.min(top, at.y - joint.y - ROOM),
        Math.max(right, at.x - joint.x + ROOM),
        Math.max(bottom, at.y - joint.y + ROOM),
      ],
      paint: (ctx) =>
        atJoint(ctx, joint, () =>
          paintField(ctx, arm, VIEWS[view], (hit) => wetInk(hit)),
        ),
    };
  };
}
/** Under this his body is no longer his own: his head and cheeks end here. */
const CHIN = 122;
/** His body with its foot poured out along `way`, in place of the rim it swells over. */
function poured(view: number, way: readonly Three[]) {
  const beads = way.map(([across, up, r]) => ({
      ...facingUs(view, across, up, 0),
      r,
    })),
    stream = tube(curve(beads, 60)).field,
    chest = ball(vec(0, 120, 4), vec(62, 36, 50)),
    head: Field = (x, y, z) => Math.max(BODY(x, y, z), CHIN - y),
    whole = flow([
      [head, 0.1],
      [chest, 10],
      [stream, 26],
    ]);
  return (piece: PieceSpec): PieceSpec => {
    const [left, top, right, bottom] = piece.box,
      seen = beads.map((b) => ({ ...seated(VIEWS[view], b), r: b.r + 12 }));
    return {
      ...piece,
      box: [
        Math.min(left, ...seen.map((p) => p.x - p.r)),
        Math.min(top, ...seen.map((p) => p.y - p.r)),
        Math.max(right, ...seen.map((p) => p.x + p.r)),
        Math.max(bottom, ...seen.map((p) => p.y + p.r)),
      ],
      paint: (ctx) =>
        atJoint(ctx, CENTER, () =>
          paintField(ctx, whole, VIEWS[view], (hit) => wetInk(hit)),
        ),
    };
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
const blushOnCheeks = (view: number, piece: PieceSpec): PieceSpec => ({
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
      paintField(own, BODY, VIEWS[view], () => [0, 0, 0]);
      const eyes = VIEWS[view].at(vec(0, UNDER_EYES, 60)).y;
      own.fillRect(-200, eyes - 200, 400, 200);
    });
    ctx.save();
    ctx.resetTransform();
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(mask, 0, 0);
    ctx.restore();
  },
});
type Change = (piece: PieceSpec) => PieceSpec;
/** Which of his views a turn (in degrees) shows. */
const viewOf = (turn: number) => Math.round(Math.abs(turn) / 45);

export function holdInkpurr(
  design: InkpurrDesign,
  hold: CatHold,
  turn: number,
): InkpurrDesign {
  const { build } = design,
    { temper } = build,
    view = viewOf(turn);
  if (!temper)
    throw new Error("holdInkpurr: this Inkpurr has no temper to pose");
  const smirk = design.pieces().find((p) => p.name === `mouth_${view}_smirk`);
  if (!smirk) throw new Error(`holdInkpurr: no smirk in view ${view}`);
  const changed: Record<string, Change> = {
    [`eyes_${view}_${hold.look}`]: (piece) =>
      smoothed(blushOnCheeks(view, piece)),
    [`lid_${view}`]: smoothed,
    [`pot_${view}_1`]: smoothed,
  };
  if (FANGS[hold.mouth])
    changed[`mouth_${view}_${hold.mouth}`] = fanged(
      view,
      hold.mouth,
      build,
      smirk,
    );
  if (hold.blows) changed[`whisker_${view}_L`] = streaming;
  if (hold.poured) changed[`body_${view}`] = poured(view, hold.poured);
  for (const side of ["L", "R"] as const) {
    const arm = hold.arms?.[side];
    if (arm)
      changed[`arm_${view}_${side}_${arm.as}_0`] = reaching(view, side, arm);
  }
  // A piece cut in cells shows hairlines between them at this size.
  const large = new RegExp(`^(arm|body|ear|lid|pot|tail)_${view}`);
  return {
    ...design,
    build: {
      ...build,
      temper: {
        ...temper,
        settle(pose, cue) {
          temper.settle(pose, cue);
          pose.look = hold.look;
          pose.mouth = hold.mouth;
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
