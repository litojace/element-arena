// Every piece on its page. The names are the ones boss-prismell.ts places,
// and those build.ts adds.
import type { PieceSpec } from "../kit/atlas";
import type { Ctx } from "../kit/brush";
import { smooth } from "../kit/color";
import { paintGround } from "../kit/ground";
import { VIEWS, type Pt } from "../kit/view";
import { todaysLights } from "../prismell/pieces";
import { HEAD_VIEWS } from "../prismell/shape";
import type { Hit } from "../solids/march";
import { paintBall, paintBandLight } from "./ball";
import { eyeIn, rootIn } from "./build";
import { EYE_LOOKS, eyeOn, paintEye } from "./eyes";
import { paintGlitter } from "./glitter";
import { paintHeart } from "./heart";
import { paintLoose, paintStanding } from "./loose";
import { MOUTH_NAMES, paintMouth } from "./mouth";
import { FLASHES, LINE, SHADE } from "./palette";
import { paintShades } from "./shades";
import { paintSkin } from "./skin";
import {
  BALL,
  BALL_ON_BODY,
  BODY,
  carrying,
  HEAD,
  ROSY,
  ROSY_ASIDE,
  SIDES,
  stalkOf,
} from "./solids";
import { FACES, fromBehind } from "./views";

/** Page pixels per unit: the face sharpest, the soft and the lightless less. */
const QUALITY = {
  head: 1.4,
  body: 1.05,
  ball: 1.25,
  standing: 1,
  light: 0.7,
  stalk: 1.2,
  eye: 1.6,
  shades: 1.5,
  mouth: 1.6,
  heart: 2,
  dim: 0.7,
  ground: 0.5,
};
/** Every outline, through the bosses' shared pen. */
const outline = { color: LINE, width: 2.1 };
type Box = PieceSpec["box"];
const BODY_BOX: Box = [-124, -116, 124, 44],
  HEAD_BOX: Box = [-52, -46, 52, 50],
  BALL_BOX: Box = [-78, -70, 78, 84],
  STANDING_BOX: Box = [-106, -98, 106, 108],
  GROUND_BOX: Box = [-150, -76, 150, 88],
  EYE_BOX: Box = [-30, -30, 34, 26],
  SHADES_BOX: Box = [-76, -36, 76, 34],
  HEART_BOX: Box = [-29, -29, 29, 29],
  LOOSE_BOX: Box = [-12, -12, 12, 12];

/** How far off the ball's middle a point behind it is seen, if it is behind. */
function offBall({ p, near }: Hit) {
  const [x, y, z] = [
      BALL_ON_BODY.x - p.x,
      BALL_ON_BODY.y - p.y,
      BALL_ON_BODY.z - p.z,
    ],
    along = x * near.x + y * near.y + z * near.z;
  return along <= 0
    ? undefined
    : Math.sqrt(Math.max(0, x * x + y * y + z * z - along * along));
}
/** Is a point of the body nearer to us than the ball? 0 to 1, over a hair. */
const beforeBall = (hit: Hit) =>
  smooth(BALL.r - 0.8, BALL.r + 0.8, offBall(hit) ?? Infinity);
/** The rest of it, under the ball: enough that a lift or a squash shows no gap. */
const underBall = (hit: Hit) =>
  1 - smooth(BALL.r + 3, BALL.r + 5, offBall(hit) ?? Infinity);
/** Where its skin runs on into the neck: from the front, the chin has no line. */
const CHIN = { x: 0, y: 30, r: 17 };

function viewPieces(v: number): PieceSpec[] {
  const near = `${fromBehind(v) ? "tail" : "neck"}_${v}`,
    out: PieceSpec[] = [
      {
        name: `ground_${v}`,
        box: GROUND_BOX,
        q: QUALITY.ground,
        whole: true,
        paint: (c) =>
          paintGround(c, VIEWS[v], SHADE, {
            z: -15,
            across: 84,
            along: 118,
            drop: 9,
            aside: 5,
            dark: 0.62,
          }),
      },
      {
        name: near,
        box: BODY_BOX,
        q: QUALITY.body,
        outline,
        paint: (c) => paintFoot(c, v, { shows: beforeBall }),
      },
      {
        name: `seams_${v}`,
        box: BALL_BOX,
        q: QUALITY.light,
        paint: (c) => paintBandLight(c, v),
      },
      {
        name: `crest_${v}`,
        box: STANDING_BOX,
        q: QUALITY.standing,
        under: [`shell_${v}_calm`],
        paint: (c) => paintStanding(c, v),
      },
    ];
  for (const dim of [false, true]) {
    const q = (lit: number) => (dim ? QUALITY.dim : lit),
      D = dim ? "D" : "";
    out.push(
      {
        name: `body${D}_${v}`,
        box: BODY_BOX,
        q: q(QUALITY.body),
        outline,
        under: dim ? undefined : [near],
        // Lit, what is before the ball is `near`, whole, and always there too.
        paint: (c) => paintFoot(c, v, dim ? { dim } : { shows: underBall }),
      },
      {
        name: `head${D}_${v}`,
        box: HEAD_BOX,
        q: q(QUALITY.head),
        outline,
        fades: v === 0 ? [CHIN] : undefined,
        paint: (c) => paintHead(c, v, dim),
      },
    );
    for (const side of SIDES) {
      const root = rootIn(v, side),
        eye = eyeIn(v, side);
      out.push({
        name: `stalk${D}_${v}_${side}`,
        box: [
          Math.min(0, eye.x - root.x) - 28,
          eye.y - root.y - 28,
          Math.max(0, eye.x - root.x) + 28,
          16,
        ],
        q: q(QUALITY.stalk),
        outline,
        paint: at(root, (c) =>
          paintSkin(c, stalkOf(side), HEAD_VIEWS[v], { dim }),
        ),
      });
    }
  }
  for (const [name, mood, q] of [
    [`shell_${v}_calm`, "calm", QUALITY.ball],
    [`shell_${v}_blazing`, "blazing", QUALITY.ball],
    [`shell_${v}_gilded`, "gilded", QUALITY.ball],
    [`shellD_${v}`, "dim", QUALITY.dim],
    [`clear_${v}`, "clear", QUALITY.light],
  ] as const)
    out.push({
      name,
      box: BALL_BOX,
      q,
      outline,
      paint: (c) => paintBall(c, v, mood),
    });
  for (const which of ["near", "far"] as const)
    for (const heat of ["cool", "hot"])
      out.push({
        name: `sunglasses_${v}_${which}_${heat}`,
        box: SHADES_BOX,
        q: QUALITY.shades,
        paint: (c) => paintShades(c, v, which, heat === "hot"),
      });
  if (FACES.includes(v)) out.push(...facePieces(v));
  return out;
}
/** Paint about a joint that is not the view's own origin. */
const at = (joint: Pt, paint: (ctx: Ctx) => void) => (ctx: Ctx) => {
  ctx.translate(-joint.x, -joint.y);
  paint(ctx);
};
function paintHead(ctx: Ctx, v: number, dim: boolean) {
  paintSkin(ctx, HEAD, HEAD_VIEWS[v], {
    dim,
    rosy: v === 2 ? ROSY_ASIDE : ROSY,
  });
  if (!dim && FACES.includes(v)) paintGlitter(ctx, v);
}
/** Matte down the foot: a glint on every ruffle would only be noise. */
const paintFoot = (
  ctx: Ctx,
  v: number,
  look: { dim?: boolean; shows?: (hit: Hit) => number },
) => {
  const body = fromBehind(v) ? BODY.behind : BODY.before;
  paintSkin(ctx, body, VIEWS[v], {
    ...look,
    around: carrying(body),
    wet: (p) => smooth(36, 50, p.y),
  });
};
function facePieces(v: number): PieceSpec[] {
  const out: PieceSpec[] = MOUTH_NAMES.map((name) => ({
    name: `mouth_${v}_${name}`,
    box: HEAD_BOX,
    q: QUALITY.mouth,
    paint: (c) => paintMouth(c, v, name),
  }));
  for (const side of SIDES)
    if (eyeOn(v, side))
      for (const look of EYE_LOOKS)
        out.push({
          name: `eye_${v}_${side}_${look}`,
          box: side > 0 ? EYE_BOX : [-34, -30, 34, 26],
          q: QUALITY.eye,
          paint: (c) => paintEye(c, v, side, look),
        });
  return out;
}
export const discoPieces = (): PieceSpec[] => [
  ...VIEWS.flatMap((_, v) => viewPieces(v)),
  ...[false, true].map((open) => ({
    name: open ? "heart_open" : "heart_shut",
    box: HEART_BOX,
    q: QUALITY.heart,
    paint: (c: Ctx) => paintHeart(c, open),
  })),
  ...[0, 1, 2].map((i) => ({
    name: `loose_${i}`,
    box: LOOSE_BOX,
    q: QUALITY.shades,
    paint: (c: Ctx) => paintLoose(c, FLASHES.calm[i]),
  })),
  ...todaysLights(),
];
