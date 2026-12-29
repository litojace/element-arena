// Every piece of the cat in the ink pot. The names are the ones
// boss-inkpurr.ts places.
import type { PieceSpec } from "../kit/atlas";
import type { Ctx } from "../kit/brush";
import { rgb } from "../kit/color";
import { paintStar } from "../kit/star";
import { VIEWS, vec, type Pt } from "../kit/view";
import { paintBead, paintBoil } from "../inkpurr/boil";
import { dropPieces } from "../inkpurr/drops";
import { EXPRESSIONS, MOUTHS } from "../inkpurr/face";
import { goldPieces } from "../inkpurr/gilt";
import { paintAmberGlow, paintGoldGlow } from "../inkpurr/glow";
import type { Materials } from "../inkpurr/palette";
import type { InkSide } from "../inkpurr/skeleton";
import { paintArm, paintBody, paintEar, paintShape } from "./body";
import { armBehind, earBehind, headOn, shoulderAt, whiskerAt } from "./build";
import { crescentOf } from "./crescent";
import { paintEyes } from "./eyes";
import { paintHeart } from "./heart";
import { paintLid, LID } from "./lid";
import { paintLeft } from "./left";
import { paintMuzzle, paintWhiskers } from "./muzzle";
import { LINE, WET, WET_GOLD } from "./palette";
import { paintPool } from "./pool";
import { paintSmoke } from "./smoke";
import { SIZE, atJoint, seated } from "./seat";
import {
  BOIL,
  EAR,
  EAR_SEAM,
  MASSES,
  POSES,
  onSide,
  pawAt,
  tailIn,
} from "./solids";
import { MOON, paintTail } from "./tail";
import { paintFront, paintVessel } from "./vessel";

/** Page pixels per unit: what the biggest phone screen shows, no more. */
const QUALITY = {
  body: 1.1,
  pot: 1.1,
  // Seen for a moment, as he goes in.
  front: 0.75,
  lid: 1.2,
  smoke: 0.7,
  shadow: 0.35,
  face: 1.5,
  whisker: 1.3,
  arm: 0.95,
  tail: 1,
  ear: 1.2,
  boil: 0.85,
  drip: 1.3,
  pool: 0.9,
  melt: 0.74,
  heart: 0.9,
  star: 1.5,
  glow: 0.75,
};
// The pot, and he from the front and back, are round enough to fill their boxes:
// cut in cells they would only be more images to place (`whole`).
/** Every outline, through the bosses' shared pen. */
const OUTLINE = { color: LINE, width: 2.1 };
const SIDES: InkSide[] = ["L", "R"];
const BODY_BOX: PieceSpec["box"] = [-112, -106, 112, 122];
/** The battle's shadow piece was measured on a body this much smaller. */
const SHADOW = 0.74;

/** A box round points on screen, `room` past them. */
const around = (points: Pt[], room: number): PieceSpec["box"] => [
  Math.min(...points.map((p) => p.x)) - room,
  Math.min(...points.map((p) => p.y)) - room,
  Math.max(...points.map((p) => p.x)) + room,
  Math.max(...points.map((p) => p.y)) + room,
];
const from = (joint: Pt, p: Pt): Pt => ({ x: p.x - joint.x, y: p.y - joint.y });
const CENTER: Pt = { x: 0, y: 0 };

/** Where an arm melts into his chest: inward of the shoulder, from the arm's joint. */
function shoulderSeam(view: number, side: InkSide) {
  const at = shoulderAt(view, side),
    chest = seated(VIEWS[view], vec(0, 152, 14)),
    inward = from(at, chest),
    k = 14 / Math.max(14, Math.hypot(inward.x, inward.y));
  return { x: inward.x * k, y: inward.y * k, r: 17 };
}

function viewPieces(v: number): PieceSpec[] {
  const V = VIEWS[v],
    at = (joint: Pt, paint: (ctx: Ctx) => void) => (ctx: Ctx) =>
      atJoint(ctx, joint, () => paint(ctx)),
    out: PieceSpec[] = [
      {
        name: `body_${v}`,
        box: BODY_BOX,
        q: QUALITY.body,
        outline: OUTLINE,
        whole: headOn(v),
        paint: at(CENTER, (c) => paintBody(c, v)),
      },
    ];
  for (const side of SIDES) {
    const behind = earBehind(v, side);
    out.push({
      name: `ear_${v}_${side}`,
      box: [-62, -76, 62, 40],
      q: QUALITY.ear,
      outline: OUTLINE,
      paint: at(seated(V, onSide(EAR.root, side)), (c) =>
        paintEar(c, v, side, behind),
      ),
      // Before the skull, it grows out of it along its foot.
      fades: behind
        ? undefined
        : EAR_SEAM.map((p) => onSide(p, side))
            // Only its near half shows.
            .filter((p) => V.at(p).z > V.at(onSide(EAR.root, side)).z)
            .map((p) => ({
              ...from(seated(V, onSide(EAR.root, side)), seated(V, p)),
              r: 8.5,
            })),
    });
    const whisker = whiskerAt(v, side);
    if (whisker)
      out.push({
        name: `whisker_${v}_${side}`,
        box: [-64, -26, 64, 26],
        q: QUALITY.whisker,
        paint: (c) => {
          c.scale(SIZE, SIZE);
          paintWhiskers(c, v, side === "L" ? 1 : -1);
        },
      });
    // Front and back: the right paw is the left one mirrored.
    if (headOn(v) && side === "R") continue;
    const shoulder = shoulderAt(v, side);
    for (const pose of POSES) {
      const behind = armBehind(v, pose, side),
        paw = from(shoulder, seated(V, pawAt(pose, side)));
      out.push({
        name: `arm_${v}_${side}_${pose}_0`,
        box: around([CENTER, paw], 46),
        q: QUALITY.arm,
        outline: OUTLINE,
        paint: at(shoulder, (c) => paintArm(c, v, side, pose, behind)),
        // No line where it leaves the body: over his chest, not past its edge.
        fades: behind ? undefined : [shoulderSeam(v, side)],
        keep: behind ? undefined : { ...paw, r: 20 },
      });
    }
  }
  if (v < 3) {
    for (const look of EXPRESSIONS)
      out.push({
        name: `eyes_${v}_${look}`,
        box: [-80, -90, 96, 0],
        q: QUALITY.face,
        paint: at(CENTER, (c) => paintEyes(c, v, look)),
      });
    for (const mouth of MOUTHS)
      out.push({
        name: `mouth_${v}_${mouth}`,
        box: [-40, -50, 96, 24],
        q: QUALITY.face,
        paint: at(CENTER, (c) => paintMuzzle(c, v, mouth)),
      });
  }
  return out;
}
/** The pot and its lid in a view: plain, or painted and mended in gold. */
const potPiecesIn = (v: number, gilded: boolean): PieceSpec[] => [
  ...[1, 2, 3].flatMap((phase): PieceSpec[] =>
    (
      [
        ["pot", paintVessel],
        ["front", paintFront],
      ] as const
    ).map(([name, paint]) => ({
      name: `${name}_${v}_${phase}`,
      box: BODY_BOX,
      q: QUALITY[name],
      outline: name === "pot" ? OUTLINE : undefined,
      whole: name === "front",
      paint: (c) => atJoint(c, CENTER, () => paint(c, v, phase, gilded)),
    })),
  ),
  {
    name: `lid_${v}`,
    box: [-56, -50, 56, 34],
    q: QUALITY.lid,
    outline: OUTLINE,
    paint: (c) =>
      atJoint(c, seated(VIEWS[v], LID.at), () => paintLid(c, v, gilded)),
  },
];
/** What runs, boils and pours, and what it lives in: again in gold for a gilded one. */
function runningPieces(m: Materials): PieceSpec[] {
  const gold = m === WET_GOLD ? m.ink : undefined;
  return [
    ...VIEWS.flatMap((V, v): PieceSpec[] => [
      ...potPiecesIn(v, !!gold),
      {
        name: `tail_${v}`,
        box: [-168, -236, 78, 56],
        q: QUALITY.tail,
        outline: OUTLINE,
        paint: (c) =>
          atJoint(c, seated(V, tailIn(v).root), () => paintTail(c, v, gold)),
      },
      ...[2, 3].flatMap((phase) =>
        (["a", "b"] as const).map((set): PieceSpec => ({
          name: `boil_${v}_${phase}${set}`,
          box: [-150, -250, 150, 60],
          q: QUALITY.boil,
          outline: OUTLINE,
          paint: (c) => paintBoil(c, v, phase, set, MASSES, BOIL, m),
          under: [`body_${v}`],
        })),
      ),
    ]),
    {
      name: "bead",
      box: [-9, -10, 9, 10],
      q: QUALITY.drip,
      outline: OUTLINE,
      paint: (c) => paintBead(c, m),
    },
    ...dropPieces(QUALITY.drip, m),
    {
      name: "puddle",
      box: [-114, -36, 114, 36],
      q: QUALITY.pool,
      outline: OUTLINE,
      paint: (c) => paintPool(c, m),
    },
  ];
}
/** The real one's shadow in lantern light: himself, ears, tail and moon, laid along the floor (+x). */
function paintCastShadow(ctx: Ctx) {
  // The solid can only be painted upright: painted apart, then laid down.
  const upright = document.createElement("canvas");
  upright.width = 400;
  upright.height = 300;
  const own = upright.getContext("2d");
  if (!own) throw Error("Inkpurr's cast shadow: no canvas to paint it on");
  own.translate(200, 280);
  paintTail(own, 0);
  paintShape(own, 0, rgb(WET.dark));
  // One dark shape, the tail and its moon too.
  own.globalCompositeOperation = "source-in";
  own.fillStyle = WET.dark;
  own.fillRect(-200, -280, 400, 300);
  ctx.save();
  ctx.rotate(Math.PI / 2);
  ctx.scale(SHADOW, SHADOW);
  ctx.drawImage(upright, -200, -280);
  ctx.restore();
}
const plainPieces = (): PieceSpec[] => [
  {
    name: "moonHot",
    box: [-34, -34, 34, 34],
    q: QUALITY.star,
    paint: (c) => {
      c.scale(SIZE, SIZE);
      c.rotate(MOON.turn);
      c.fillStyle = "rgba(255,190,80,0.3)";
      c.fill(crescentOf(MOON.r));
    },
  },
  ...[0.3, 0.65, 1].map((open, i): PieceSpec => ({
    name: `core_${i}`,
    box: [-108, -92, 116, 84],
    q: QUALITY.heart,
    paint: (c) => paintHeart(c, open),
  })),
  {
    name: "melt",
    box: [-190, -60, 190, 66],
    q: QUALITY.melt,
    outline: OUTLINE,
    paint: (c) => paintLeft(c, WET),
  },
  {
    name: "smoke",
    box: [-26, -26, 26, 26],
    q: QUALITY.smoke,
    paint: paintSmoke,
  },
  {
    name: "star",
    box: [-13, -13, 13, 13],
    q: QUALITY.star,
    paint: (c) => paintStar(c, WET.gold),
  },
  {
    name: "castShadow",
    box: [-40, -150, 240, 100],
    q: QUALITY.shadow,
    whole: true,
    paint: paintCastShadow,
  },
  {
    name: "glow_gold",
    box: [-34, -34, 34, 34],
    q: QUALITY.glow,
    paint: paintGoldGlow,
  },
  {
    name: "glow_amber",
    box: [-34, -34, 34, 34],
    q: QUALITY.glow,
    paint: paintAmberGlow,
  },
];
export const potPieces = (): PieceSpec[] => [
  ...VIEWS.flatMap((_, v) => viewPieces(v)),
  ...runningPieces(WET),
  ...plainPieces(),
  ...goldPieces(runningPieces(WET_GOLD)),
];
