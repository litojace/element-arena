// The Prismell that shines too much, as solids, in the battle's units: a
// mirror ball on a frilled foot, a round head, and two long eyestalks. The
// body stands on the floor at the origin; the head, the ball and a stalk are
// about their own joints, which are today's (prismell/shape.ts).
import type { Mass } from "../kit/mass";
import { smooth } from "../kit/color";
import { onSkin } from "../kit/on-skin";
import { add, DEG, vec, type Vec } from "../kit/view";
import { laidOn } from "../sculpt/laid";
import { HEAD_VIEWS, JOINTS } from "../prismell/shape";
import {
  ball,
  curve,
  flow,
  limb,
  mirrored,
  tube,
  type Field,
} from "../solids/field";

/** The mirror ball, about the shell's joint: low, so the ring goes round it. */
export const BALL = { at: vec(0, -7, 0), r: 70 };
export const MIRROR_BALL: Field = ball(BALL.at, vec(BALL.r, BALL.r, BALL.r));
/** Its middle on the body. */
export const BALL_ON_BODY = add(JOINTS.shell, BALL.at);

/** The skirt it glides on: a long flat foot, its edge in ruffles. */
const FOOT = { at: vec(0, 7, -15), size: vec(67, 8, 90) };
const RUFFLES = 23;
const skirt: Field = (x, y, z) => {
  // Even folds all the way round, though the foot is longer than it is wide.
  const a = Math.atan2(x / FOOT.size.x, (z - FOOT.at.z) / FOOT.size.z),
    out = Math.hypot(x / FOOT.size.x, (z - FOOT.at.z) / FOOT.size.z),
    k = 1 + 0.045 * Math.sin(a * RUFFLES),
    lift = 2 * Math.sin(a * RUFFLES + 0.9) * smooth(0.6, 0.95, out);
  return (
    ball(FOOT.at, FOOT.size)(x / k, y - lift, (z - FOOT.at.z) / k + FOOT.at.z) *
    0.7
  );
};
const bodyWith = (neck: Field) =>
  flow([
    [skirt, 0.1],
    [ball(vec(0, 15, -26), vec(48, 15, 68)), 14],
    // The hump that carries the ball.
    [ball(vec(0, 26, -36), vec(38, 20, 44)), 14],
    [neck, 22],
  ]);
/** Its body; from behind the neck ends lower, where its head is held (HEAD_LEVEL). */
export const BODY = {
  before: bodyWith(limb(vec(0, 28, 24), vec(0, 74, 58), 26, 22)),
  behind: bodyWith(limb(vec(0, 24, 24), vec(0, 34, 50), 24, 20)),
};
/** What keeps light off the body: itself, the ball on it, and its head. */
export const carrying =
  (body: Field): Field =>
  (x, y, z) =>
    Math.min(
      body(x, y, z),
      Math.hypot(x - BALL_ON_BODY.x, y - BALL_ON_BODY.y, z - BALL_ON_BODY.z) -
        BALL.r,
      HEAD(x - JOINTS.head.x, y - JOINTS.head.y, z - JOINTS.head.z),
    );

const SKULL = { at: vec(0, 0, 0), size: vec(38, 32, 32) },
  CHEEK = { at: vec(18.5, -9.5, 7), size: vec(19, 16.5, 22) };
export const HEAD: Field = flow([
  [ball(SKULL.at, SKULL.size), 0.1],
  [ball(CHEEK.at, CHEEK.size), 10],
  [mirrored(ball(CHEEK.at, CHEEK.size)), 10],
]);
/** Those round parts, for what is measured on the head. */
const HEAD_MASSES: Mass[] = [
  SKULL,
  CHEEK,
  { ...CHEEK, at: vec(-CHEEK.at.x, CHEEK.at.y, CHEEK.at.z) },
];
/** Where a feature of its face shows in each view. */
export const { onHead, skinAlong } = onSkin(HEAD_MASSES, HEAD_VIEWS);
/** A place on the head slid round it, back toward us. */
function slidOn({ x, y, z }: Vec, deg: number): Vec {
  const round = Math.atan2(x, z) - deg * DEG,
    d = vec(Math.sin(round), y / Math.hypot(x, z), Math.cos(round)),
    long = Math.hypot(d.x, d.y, d.z);
  return skinAlong(vec(d.x / long, d.y / long, d.z / long)).p;
}
/** The rosy places on its cheeks. */
export const ROSY = [1, -1].map((side) => vec(27 * side, -8, 24));
/** Degrees its face slides back toward us in each view: from the side its mouth
 *  and both eyes would be edge-on, and its glasses with them. */
export const SLID = [0, 0, 24];
/** The same, on the cheek turned to us in profile. */
export const ROSY_ASIDE = [slidOn(ROSY[1], SLID[2])];
/** Where a place of the front picture shows on its head, and on one of its
 *  eyeballs from that ball's middle. */
const FACED = HEAD_VIEWS.slice(0, 3);
export const onFront = laidOn({ skin: HEAD, views: FACED, slid: SLID });

/** 1 its left stalk, on the viewer's right from the front; -1 the other. */
export type Side = 1 | -1;
export const SIDES: Side[] = [1, -1];
const STALK = [
  // Bowed apart, so the heart on the ball shows between them.
  [21, 13, 0, 9],
  [29, 47, 2, 6.6],
  [32, 84, 3, 6],
  [30, 124, -1, 7],
].map(([x, y, z, r]) => ({ x, y, z, r }));
const onSide = (p: Vec, side: Side): Vec => vec(p.x * side, p.y, p.z);
/** From the head's middle: where a stalk stands, and the middle of its eye. */
export const ROOT = vec(21, 13, 0);
export const EYE = vec(30, 137, -1);
export const EYEBALL = vec(21.5, 21, 19);
export const onBall = laidOn({
  skin: ball(vec(0, 0, 0), EYEBALL),
  views: FACED,
  slid: SLID,
});
export const rootOf = (side: Side) => onSide(ROOT, side);
export const eyeOf = (side: Side) => onSide(EYE, side);
export const stalkOf = (side: Side): Field =>
  flow([
    [
      tube(
        curve(
          STALK.map((p) => ({ ...onSide(p, side), r: p.r })),
          10,
        ),
      ).field,
      0.1,
    ],
    [ball(eyeOf(side), EYEBALL), 7],
  ]);
