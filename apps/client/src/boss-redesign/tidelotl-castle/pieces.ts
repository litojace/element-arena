// Every piece on the crab king's page. Sand, shell and toys are lit solids
// (solids/scene.ts); its face is painted on them.
import { linear, type Ctx } from "../kit/brush";
import type { PieceSpec, Spot } from "../kit/atlas";
import { softOval } from "../kit/shade";
import { vec, type Vec, type View } from "../kit/view";
import type { LotlLook } from "../tidelotl/palette";
import { waterPieces } from "../tidelotl/water";
import { paintDrop } from "../tidelotl/drop";
import { LAGOON as DROPS } from "../tidelotl/palette";
import { mirrored, type Field } from "../solids/field";
import { any } from "../solids/placed";
import { paintScene, type Part, type Scene } from "../solids/scene";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import type { Ruin, TowerLook } from "./build";
import {
  KEEP_WALL,
  MOUND,
  STANDING,
  crumb,
  gate,
  keep,
  mound,
  reef,
  rubble,
  tower,
  type SandState,
  type TowerState,
} from "./castle";
import {
  ARM_PARTS,
  BODY,
  HINGE,
  HOLD,
  armPart,
  body,
  leg,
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
import { DOME_PIECES } from "./dome-art";
import { FROTH_PIECE } from "./froth";
import { MOAT_BOX, paintEddy, paintMoat } from "./moat";
import { ABYSS, GILDED, LAGOON, type Materials } from "./palette";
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
  LEGS,
  LEG_NAMES,
  LIMB_VIEWS,
  MAST,
  PEARL_AT,
  SIDES,
  STUCK_AT,
  TOWER_AT,
  TOWER_HIDDEN,
  footOf,
  onSide,
  signOf,
  standsLower,
  type Side,
} from "./shape";

/** Page pixels per unit: the face sharpest, sand least. */
const Q = {
  castle: 1.05,
  /** What only its end, its stranding or a gilded one shows. */
  seldom: 0.85,
  tower: 1.1,
  crab: 1.3,
  face: 1.42,
  claw: 1.25,
  moat: 0.72,
};
/** The pen round it, and round what is small. */
const PEN = 2.4,
  EYE_PEN = 1.6;
type Box = PieceSpec["box"];

/** Solids of the body as a piece whose joint is at `at` knows them. */
const from =
  (at: Vec, field: Field): Field =>
  (x, y, z) =>
    field(x + at.x, y + at.y, z + at.z);
/**
 * What hides the back of its pearl, by view: from the side the wall's own
 * outline; from three quarters a flat bed of sand, since there the wall's
 * ledge would bite a step out of a round pearl.
 */
const PEARL_IN: readonly (Field | undefined)[] = [
  undefined,
  (_x, _y, z) => z + 6,
  from(PEARL_AT, KEEP_WALL),
];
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

/** A tower's part where it stands on the castle: made as its right one. */
function onItsBack(part: Part, side: Side): Part {
  const s = -signOf(side),
    at = onSide(TOWER_AT, side),
    own = (p: Vec) => vec((p.x - at.x) * s, p.y - at.y, p.z - at.z);
  return {
    ...part,
    name: part.name + side,
    field: (x, y, z) => part.field((x - at.x) * s, y - at.y, z - at.z),
    paint: (hit, lit) => part.paint({ ...hit, p: own(hit.p) }, lit),
  };
}
/** Its castle but for what moves, and for a tower that may fall alone. */
function castleOf(m: Materials, ruin: Ruin): Part[] {
  if (ruin === "down") return rubble(m);
  const worn = ruin !== "calm",
    sand: SandState = { dry: ruin === "dry", wet: ruin === "furious" },
    parts = [
      mound(m, sand),
      ...keep(m, worn ? "worn" : "whole", sand),
      gate(m),
      ...reef(m),
    ];
  parts.push(
    mast(m, worn ? MAST.worn : MAST.whole, worn ? MAST.lean : 0),
    cockle(m, vec(-34, 146, 32), 9, 0.3),
  );
  if (worn)
    for (const side of SIDES)
      for (const part of tower(m, "stump", sand))
        parts.push(onItsBack(part, side));
  // Dried out, one of the two has dropped off.
  if (ruin !== "dry") parts.push(cockle(m, vec(34, 142, 33), 8, -0.3));
  return parts;
}
/** Its shoulders and hips are one with the body. */
const JOINT_MELTS: Spot = { x: -2, y: 0, r: 27, core: 0.66 };
const RUINS: Ruin[] = ["calm", "furious", "dry", "down"];
const TOWERS: Record<TowerLook, { state: TowerState; sand: SandState }> = {
  whole: { state: "whole", sand: {} },
  stump: { state: "stump", sand: { wet: true } },
  dry: { state: "chipped", sand: { dry: true } },
};
/** Where its eyes melt into its shell, down from between them. */
const EYES_MELT = [-24, -8] as const;
function meltEyes(ctx: Ctx) {
  const [from, to] = EYES_MELT;
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = linear(ctx, { x: 0, y: from }, { x: 0, y: to }, [
    [0, "rgba(0,0,0,0)"],
    [1, "rgba(0,0,0,1)"],
  ]);
  ctx.fillRect(-100, from, 200, 100);
  ctx.restore();
}

/** What its legs grow out from under. */
const ITS_TRUNK = any(MOUND, BODY);
/** The sand its spade stands in. */
const FURIOUS_SAND = any(
  MOUND,
  ...castleOf(LAGOON, "furious").map((part) => part.field),
);

export function castlePieces(look: LotlLook): PieceSpec[] {
  const m = look === "ascendant" ? ABYSS : LAGOON,
    // An Ascendant one is never gilded.
    worn =
      look === "ascendant"
        ? [{ suffix: "", of: m }]
        : [
            { suffix: "", of: m },
            { suffix: "_gilt", of: GILDED },
          ],
    right = vec(-TOWER_AT.x, TOWER_AT.y, TOWER_AT.z),
    pieces: PieceSpec[] = [];
  for (const { index: v } of FACED.slice(0, 5)) {
    const view = FACED[v];
    for (const ruin of RUINS)
      pieces.push(
        scene(
          `castle_${v}_${ruin}`,
          [-128, -272, 128, 24],
          ruin === "dry" || ruin === "down" ? Q.seldom : Q.castle,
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
      {
        name: `moat_${v}`,
        box: MOAT_BOX,
        q: Q.moat,
        paint: (ctx) => paintMoat(ctx, view),
      },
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
              pen: EYE_PEN,
              over: (ctx) => {
                meltEyes(ctx);
                paintEyes(ctx, v, eyes, m);
              },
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
        ...worn.map(({ suffix, of }) =>
          scene(
            `pearl_${v}${suffix}`,
            [-28, -28, 28, 28],
            Q.face,
            view,
            () => [pearl(of, vec(0, 0, 0))],
            {
              pen: 2,
              behind: PEARL_IN[v],
            },
          ),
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
        Q.seldom,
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
    if (f !== TOWER_HIDDEN)
      for (const [look, { state, sand }] of Object.entries(TOWERS))
        pieces.push(
          scene(
            `tower_${f}_${look}`,
            [-60, -126, 60, 50],
            look === "dry" ? Q.seldom : Q.tower,
            view,
            () => tower(m, state, sand),
            { behind: from(right, STANDING) },
          ),
        );
    for (const name of LEG_NAMES.filter((leg) => !LEGS[leg].hidden.includes(f)))
      pieces.push(
        scene(
          `${name}_${f}`,
          [-104, -66, 104, 104],
          Q.crab,
          view,
          // Its right one, but for what its shell and its castle hide of it.
          () => {
            const lower = standsLower(view, onSide(footOf(name), "R")),
              part = leg(m, name, lower);
            return [{ ...part, field: mirrored(part.field) }];
          },
          { behind: from(onSide(LEGS[name].hip, "R"), ITS_TRUNK) },
        ),
      );
    pieces.push(
      ...worn.map(({ suffix, of }) =>
        scene(
          `stuck_${f}${suffix}`,
          [-50, -120, 50, 60],
          Q.seldom,
          view,
          () => [spade(of, true)],
          { behind: from(STUCK_AT, FURIOUS_SAND) },
        ),
      ),
    );
    const own = CLAW_VIEWS[f];
    pieces.push(
      scene(`claw_${f}`, [-54, -90, 54, 30], Q.claw, own, () => [palm(m)]),
      scene(`thumb_${f}`, [-34, -56, 34, 26], Q.claw, own, () => [
        fromPart(HINGE, thumb(m)),
      ]),
      ...worn.map(({ suffix, of }) =>
        scene(
          `spade_${f}${suffix}`,
          [-90, -170, 90, 40],
          suffix ? Q.seldom : Q.claw,
          own,
          () => [palm(m), thumb(m, HOLD), spade(of)],
        ),
      ),
      scene(`truce_${f}`, [-110, -200, 110, 50], Q.seldom, own, () => [
        palm(m),
        thumb(m, HOLD),
        ...truce(m, own),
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
    ...DOME_PIECES,
    FROTH_PIECE,
    ...(["crumb", "crumb_wet"] as const).map((name) =>
      scene(
        name,
        [-13, -13, 13, 13],
        Q.face,
        FLAT,
        () => [crumb(m, name === "crumb" ? {} : { wet: true })],
        { pen: 1.6 },
      ),
    ),
    {
      name: "drop",
      box: [-9, -12, 9, 11],
      q: 1.5,
      paint: (c) => paintDrop(c, DROPS),
    },
    { name: "eddy", box: [-34, -8, 34, 9], q: 1.2, paint: paintEddy },
    softOval("shadow", "#021e28", 236, 236 * WORLD_ART.groundY, 0.5, 0.7, 0.45),
    ...waterPieces(),
  ];
}
const FLAT = LEVEL[0];
