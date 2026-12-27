// Every piece of the cat that swallowed a lantern. The names are the ones
// boss-inkpurr.ts places.
import type { PieceSpec } from "../kit/atlas";
import type { Ctx } from "../kit/brush";
import { rgb } from "../kit/color";
import { paintStar } from "../kit/star";
import { VIEWS, vec, type Pt } from "../kit/view";
import { paintBead, paintBoil } from "../inkpurr/boil";
import { dropPieces } from "../inkpurr/drops";
import { farEar } from "../inkpurr/ear";
import { EXPRESSIONS, MOUTHS } from "../inkpurr/face";
import { goldPieces } from "../inkpurr/gilt";
import { paintAmberGlow, paintGoldGlow } from "../inkpurr/glow";
import type { Materials } from "../inkpurr/palette";
import type { InkSide } from "../inkpurr/skeleton";
import {
  paintArm,
  paintBelly,
  paintBody,
  paintEar,
  paintFoot,
  paintShape,
} from "./body";
import { armBehind, footAt, mirroredArm, shoulderAt, whiskerAt } from "./build";
import { crescentOf } from "./crescent";
import { paintEyes } from "./eyes";
import { paintHeart } from "./heart";
import { paintLeft, paintSlump } from "./melt";
import { paintMuzzle, paintWhiskers } from "./muzzle";
import { LINE, WET, WET_GOLD } from "./palette";
import { paintPool, paintShine } from "./pool";
import { SIZE, atJoint, fromBehind, seated } from "./seat";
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

/** Page pixels per unit: what the biggest phone screen shows, no more. */
const QUALITY = {
  body: 1.1,
  belly: 0.85,
  /** The glow through his back has no lantern in it to see. */
  ember: 0.4,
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
    chest = seated(VIEWS[view], vec(0, 118, 24)),
    inward = from(at, chest),
    k = 14 / Math.max(14, Math.hypot(inward.x, inward.y));
  return { x: inward.x * k, y: inward.y * k, r: 21 };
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
        paint: at(CENTER, (c) => paintBody(c, v)),
      },
      ...[1, 2, 3].map((phase) => ({
        name: `belly_${v}_${phase}`,
        box: BODY_BOX,
        q: fromBehind(v) ? QUALITY.ember : QUALITY.belly,
        whole: true,
        paint: at(CENTER, (c) => paintBelly(c, v, phase)),
      })),
    ];
  for (const side of SIDES) {
    const far = farEar(v, side);
    out.push({
      name: `ear_${v}_${side}`,
      box: [-62, -76, 62, 40],
      q: QUALITY.ear,
      outline: OUTLINE,
      paint: at(seated(V, onSide(EAR.root, side)), (c) =>
        paintEar(c, v, side, far),
      ),
      // It grows out of the skull along its foot; the far one stands behind it.
      fades: far
        ? undefined
        : EAR_SEAM.map((p) => onSide(p, side))
            // Only its near half shows.
            .filter((p) => V.at(p).z > V.at(onSide(EAR.root, side)).z)
            .map((p) => ({
              ...from(seated(V, onSide(EAR.root, side)), seated(V, p)),
              r: 8.5,
            })),
    });
    const foot = footAt(v, side);
    if (foot)
      out.push({
        name: `foot_${v}_${side}`,
        box: [-40, -40, 40, 26],
        q: QUALITY.arm,
        outline: OUTLINE,
        paint: at(foot, (c) => paintFoot(c, v, side)),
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
    if (mirroredArm(v) && side === "R") continue;
    const shoulder = shoulderAt(v, side);
    for (const pose of POSES) {
      const behind = armBehind(v, pose, side),
        paw = from(shoulder, seated(V, pawAt(v, pose, side)));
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
/** What runs, boils and pours: again in gold for a gilded one. */
function runningPieces(m: Materials): PieceSpec[] {
  const gold = m === WET_GOLD ? m.ink : undefined;
  return [
    ...VIEWS.flatMap((V, v): PieceSpec[] => [
      {
        name: `tail_${v}`,
        box: [-150, -224, 60, 40],
        q: QUALITY.tail,
        outline: OUTLINE,
        paint: (c) =>
          atJoint(c, seated(V, tailIn(v).root), () => paintTail(c, v, gold)),
      },
      ...[2, 3].flatMap((phase) =>
        (["a", "b"] as const).map((set): PieceSpec => ({
          name: `boil_${v}_${phase}${set}`,
          box: [-150, -190, 150, 60],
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
/** The real one's shadow in lantern light: himself, laid along the floor (+x). */
function paintCastShadow(ctx: Ctx) {
  // The solid can only be painted upright: painted apart, then laid down.
  const upright = document.createElement("canvas");
  upright.width = upright.height = 260;
  const own = upright.getContext("2d");
  if (!own) throw Error("Inkpurr's cast shadow: no canvas to paint it on");
  own.translate(130, 230);
  paintShape(own, 0, rgb(WET.dark));
  ctx.save();
  ctx.rotate(Math.PI / 2);
  ctx.scale(SHADOW, SHADOW);
  ctx.drawImage(upright, -130, -230);
  ctx.restore();
}
const plainPieces = (): PieceSpec[] => [
  {
    name: "shine",
    box: [-104, -32, 104, 32],
    q: 0.5,
    whole: true,
    paint: paintShine,
  },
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
    box: [-70, -80, 70, 80],
    q: QUALITY.heart,
    paint: (c) => paintHeart(c, open),
  })),
  ...([1, 2] as const).map((step): PieceSpec => ({
    name: `melt_${step}`,
    box: [-168, -146, 140, 40],
    q: QUALITY.melt,
    outline: OUTLINE,
    paint: (c) => paintSlump(c, step),
  })),
  {
    name: "melt",
    box: [-190, -90, 190, 66],
    q: QUALITY.melt,
    outline: OUTLINE,
    paint: (c) => paintLeft(c, WET),
  },
  {
    name: "star",
    box: [-13, -13, 13, 13],
    q: QUALITY.star,
    paint: (c) => paintStar(c, WET.gold),
  },
  {
    name: "castShadow",
    box: [-40, -110, 240, 110],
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
export const lanternPieces = (): PieceSpec[] => [
  ...VIEWS.flatMap((_, v) => viewPieces(v)),
  ...runningPieces(WET),
  ...plainPieces(),
  ...goldPieces(runningPieces(WET_GOLD)),
];
