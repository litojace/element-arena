// Every piece on the crab king's page. Sand, shell and toys are lit solids
// (solids/scene.ts); its face is painted on them.
import type { Ctx } from "../kit/brush";
import type { PieceSpec, Spot } from "../kit/atlas";
import { softOval } from "../kit/shade";
import { vec, type Vec, type View } from "../kit/view";
import type { LotlLook } from "../tidelotl/palette";
import { waterPieces } from "../tidelotl/water";
import { paintDrop } from "../tidelotl/drop";
import { LAGOON as DROPS } from "../tidelotl/palette";
import { mirrored, type Field } from "../solids/field";
import { paintScene, type Part, type Scene } from "../solids/scene";
import type { Ruin } from "./build";
import {
  KEEP_WALL,
  STANDING,
  gate,
  keep,
  mound,
  rubble,
  tower,
  type SandState,
} from "./castle";
import {
  ARM_PARTS,
  BODY,
  HINGE,
  HOLD,
  armPart,
  body,
  frontLeg,
  hindLegs,
  palm,
  eyeballs,
  thumb,
  type ArmPart,
} from "./crab";
import {
  EYES,
  FACING_US,
  MOUTHS,
  dizzyEye,
  paintCheeks,
  paintEyes,
  paintMouth,
} from "./face";
import { MOAT_BOX, paintMoat } from "./moat";
import { LAGOON, type Materials } from "./palette";
import {
  FLUTTER,
  bucket,
  cloth,
  cockle,
  mast,
  pearl,
  spade,
  truce,
} from "./props";
import {
  BROW,
  CLAW_VIEWS,
  CRAB,
  FACED,
  LEVEL,
  LIMB_VIEWS,
  MAST,
  PEARL_AT,
  TOWER_AT,
  TOWER_HIDDEN,
} from "./shape";

/** Page pixels per unit: the face sharpest, sand least. */
const Q = {
  castle: 1.05,
  tower: 1.1,
  crab: 1.3,
  face: 1.5,
  claw: 1.25,
  moat: 0.8,
};
/** The pen round it, and round what is small. */
const PEN = 2.4;
type Box = PieceSpec["box"];

/** Solids of the body as a piece whose joint is at `at` knows them. */
const from =
  (at: Vec, field: Field): Field =>
  (x, y, z) =>
    field(x + at.x, y + at.y, z + at.z);
const fromPart = (at: Vec, part: Part): Part => ({
  ...part,
  field: from(at, part.field),
  paint: (hit, lit) =>
    part.paint(
      { ...hit, p: vec(hit.p.x + at.x, hit.p.y + at.y, hit.p.z + at.z) },
      lit,
    ),
});
const scene = (
  name: string,
  box: Box,
  q: number,
  view: View,
  parts: () => Part[],
  {
    over,
    fades,
    ...how
  }: Partial<Scene> &
    Pick<PieceSpec, "fades"> & { over?: (ctx: Ctx) => void } = {},
): PieceSpec => ({
  name,
  box,
  q,
  fades,
  paint(ctx) {
    paintScene(ctx, parts(), view, { pen: PEN, ...how });
    over?.(ctx);
  },
});

/** Its castle, but for the side towers and what moves. */
function castleOf(m: Materials, ruin: Ruin): Part[] {
  if (ruin === "down") return rubble(m);
  const worn = ruin === "furious" || ruin === "dry",
    sand: SandState = {
      dry: ruin === "dry",
      wet: ruin === "angry" || ruin === "furious",
    },
    parts = [
      mound(m, sand),
      ...keep(m, worn ? "worn" : "whole", sand),
      gate(m),
    ];
  parts.push(
    mast(m, worn ? MAST.worn : MAST.whole, worn ? MAST.lean : 0),
    cockle(m, vec(-34, 146, 32), 9, 0.3),
  );
  // Dried out, one of the two has dropped off.
  if (ruin !== "dry") parts.push(cockle(m, vec(34, 142, 33), 8, -0.3));
  return parts;
}
/** Its shoulders and hips are one with the body. */
const JOINT_MELTS: Spot = { x: -2, y: 0, r: 27, core: 0.66 };
const RUINS: Ruin[] = ["calm", "angry", "furious", "dry", "down"];
const TOWER_STATES = {
  whole: { state: "whole", sand: {} },
  chipped: { state: "chipped", sand: {} },
  stump: { state: "stump", sand: { wet: true } },
  dry: { state: "chipped", sand: { dry: true } },
} as const;

export function castlePieces(look: LotlLook): PieceSpec[] {
  const m = LAGOON,
    right = vec(-TOWER_AT.x, TOWER_AT.y, TOWER_AT.z),
    pieces: PieceSpec[] = [];
  void look;
  for (const { index: v } of FACED.slice(0, 5)) {
    const view = FACED[v];
    for (const ruin of RUINS)
      pieces.push(
        scene(
          `castle_${v}_${ruin}`,
          [-128, -272, 128, 24],
          Q.castle,
          view,
          () => castleOf(m, ruin),
          { around: BODY },
        ),
      );
    pieces.push(
      scene(
        `body_${v}`,
        [-96, -60, 96, 62],
        Q.crab,
        view,
        () => [fromPart(CRAB.at, body(m))],
        {
          around: from(CRAB.at, STANDING),
          over: (ctx) => {
            const { x, y } = view.at(CRAB.at);
            ctx.translate(-x, -y);
            paintCheeks(ctx, view, m);
          },
        },
      ),
      scene(`hind_${v}`, [-140, -40, 140, 56], Q.crab, view, () => [
        hindLegs(m),
      ]),
    );
    if (v < FACING_US) {
      for (const eyes of EYES)
        pieces.push(
          scene(
            `head_${v}_${eyes}`,
            [-84, -84, 84, 26],
            Q.face,
            LEVEL[v],
            () => [eyeballs(m)],
            {
              over: (ctx) => paintEyes(ctx, v, eyes, m),
            },
          ),
        );
      for (const mouth of MOUTHS)
        pieces.push({
          name: `mouth_${v}_${mouth}`,
          box: [-60, -40, 90, 56],
          q: Q.face,
          paint(ctx) {
            const { x, y } = view.at(CRAB.at);
            ctx.translate(-x, -y);
            paintMouth(ctx, v, mouth, m);
          },
        });
      pieces.push(
        scene(
          `pearl_${v}`,
          [-28, -28, 28, 28],
          Q.face,
          view,
          () => [pearl(m, vec(0, 0, 0))],
          {
            pen: 2,
            behind: v ? from(PEARL_AT, KEEP_WALL) : undefined,
          },
        ),
      );
    } else
      pieces.push(
        scene(`head_${v}`, [-84, -84, 84, 26], Q.crab, view, () => [
          eyeballs(m),
        ]),
      );
    pieces.push(
      scene(
        `bucket_${v}`,
        [-96, -130, 96, 40],
        Q.crab,
        view,
        () => [bucket(m)],
        {
          over: (ctx) => {
            if (v >= FACING_US) return;
            for (const s of v === 2 ? [-1] : [-1, 1]) {
              const at = view.at(
                vec(s * 26 - BROW.x, 64 - BROW.y, 88 - BROW.z),
              );
              dizzyEye(ctx, at, v ? 0.8 : 1, m);
            }
          },
        },
      ),
    );
  }
  FACED.forEach((view, f) => {
    for (const [name, { state, sand }] of f === TOWER_HIDDEN
      ? []
      : Object.entries(TOWER_STATES))
      pieces.push(
        scene(
          `tower_${f}_${name}`,
          [-60, -126, 60, 34],
          Q.tower,
          view,
          () => tower(m, state, sand),
          {
            behind: from(right, STANDING),
          },
        ),
      );
    pieces.push(
      scene(
        `leg_${f}`,
        [-90, -44, 90, 66],
        Q.crab,
        view,
        () => [
          // Its right one.
          { ...frontLeg(m), field: mirrored(frontLeg(m).field) },
        ],
        {
          // The one view that shows its hip over the body (order.ts).
          fades: f === 1 ? [JOINT_MELTS] : undefined,
        },
      ),
    );
    const own = CLAW_VIEWS[f];
    pieces.push(
      scene(`claw_${f}`, [-54, -90, 54, 30], Q.claw, own, () => [palm(m)]),
      scene(`thumb_${f}`, [-34, -56, 34, 26], Q.claw, own, () => [
        fromPart(HINGE, thumb(m)),
      ]),
      scene(`spade_${f}`, [-90, -170, 90, 40], Q.claw, own, () => [
        palm(m),
        thumb(m, HOLD),
        spade(m),
      ]),
      scene(`truce_${f}`, [-110, -200, 110, 50], Q.claw, own, () => [
        palm(m),
        thumb(m, HOLD),
        ...truce(m),
      ]),
    );
  });
  for (const part of Object.keys(ARM_PARTS) as ArmPart[])
    LIMB_VIEWS.forEach((shown, i) =>
      pieces.push(
        scene(
          `${part}_${i}`,
          [-22, -22, ARM_PARTS[part] + 22, 22],
          Q.crab,
          FLAT,
          () => [armPart(m, part, shown)],
          { fades: part === "upper" ? [JOINT_MELTS] : undefined },
        ),
      ),
    );
  for (let step = 0; step < FLUTTER; step++)
    pieces.push(
      scene(`cloth_${step}`, [-6, -14, 58, 46], Q.crab, FLAT, () => [
        cloth(m, step),
      ]),
    );
  return [
    ...pieces,
    { name: "moat", box: MOAT_BOX, q: Q.moat, paint: paintMoat },
    {
      name: "drop",
      box: [-9, -12, 9, 11],
      q: 1.5,
      paint: (c) => paintDrop(c, DROPS),
    },
    softOval("shadow", "#021e28", 250, 66, 0.7, 0.7, 0.45),
    ...waterPieces(),
  ];
}
const FLAT = LEVEL[0];
