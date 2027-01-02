// Where each of Fawnfare's pieces goes for a pose: a pure function, so the
// rig only copies its numbers onto images. Every part is drawn in the
// 200-unit art box where it is at rest and placed by its pivot (the joint it
// turns about); a leg's bones are laid from joint to joint.
import type { Stage, View } from "./anatomy";
import { seen, type Sagittal } from "./body-plan";
import { FACES } from "./face";
import { shadowUnder } from "./ground-shadow";
import { shownHead, turningHead } from "./head-turn";
import { joints, jointOf, jointsBetween, type Joints } from "./joints";
import { isFar, isFore, LEG_NAMES, legJoints, legPart } from "./legs";
import { boneLength, type Bone } from "./limb-art";
import { boneFrame, hoofFrame, kneeFrame, stageArt } from "./pieces";
import { clamp01, smooth, type Pose } from "./pose";

type Pt = [number, number];

/** One piece, placed. Positions in art units from the ground's middle. */
export interface Placement {
  part: string;
  frame: string;
  /** The point of the piece's drawing (art units) it turns about. */
  pivot: Pt;
  x: number;
  y: number;
  /** Radians, clockwise on screen. */
  rot: number;
  sx: number;
  sy: number;
  /** How strong it shows; whole unless it says. */
  alpha?: number;
}

/** The right view is the left one mirrored. */
export type Facing = View | "right";
/** The view drawn for a facing. */
export const drawnView = (facing: Facing): View =>
  facing === "right" ? "left" : facing;

const turn = (p: Pt, about: Pt, a: number): Pt => {
  if (!a) return p;
  const c = Math.cos(a),
    s = Math.sin(a);
  const dx = p[0] - about[0],
    dy = p[1] - about[1];
  return [about[0] + dx * c - dy * s, about[1] + dx * s + dy * c];
};
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const between = (a: Pt, b: Pt, k: number): Pt => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
];
const RAD = Math.PI / 180;

/** Its brow, this far from the root of the buds to the mouth. */
const BROW = 0.4;
/** Looking back, seen from behind: its ruff this much higher, whole over the
 *  rump it stands beyond. */
const RUFF_OVER_RUMP = 7;
/** How much wider its throat swells with a note. */
const SWELLS = 0.09;
/** Its chest this near the ground (art units): its knees lie before it. */
const KNEES_BEFORE = 15;
/** A hoof turned this far is folded under its leg. */
const UNDER = 100 * RAD;

/** A pose's body and neck as moves of the skeleton, seen from the side. */
export function carriers(j: Joints, { root, body, neck }: Pose) {
  const { body: middle, neckRoot, head } = j.inside;
  const c = Math.cos(body.pitch),
    s = Math.sin(body.pitch);
  const withBody = ({ f, h }: Sagittal): Sagittal => {
    const df = f - middle.f,
      dh = h - middle.h;
    return {
      f: middle.f + df * c - dh * s + body.f + root.f,
      h: middle.h + df * s + dh * c + body.h + root.h,
    };
  };
  // The top of the neck, from its root: forward and down is a turn of `turn`.
  const nf = (head.f - neckRoot.f) * neck.long,
    nh = (head.h - neckRoot.h) * neck.long;
  const nc = Math.cos(neck.turn),
    ns = Math.sin(neck.turn);
  const from = withBody(neckRoot);
  const a = body.pitch;
  const tf = nf * nc + nh * ns,
    th = nh * nc - nf * ns;
  const top = {
    f: from.f + tf * Math.cos(a) - th * Math.sin(a),
    h: from.h + tf * Math.sin(a) + th * Math.cos(a),
  };
  return { withBody, headBy: { f: top.f - head.f, h: top.h - head.h } };
}

/** A body growing from one stage into another, `mix` of the way (0–1). */
export interface Growing {
  from: Stage;
  to: Stage;
  mix: number;
}

/**
 * Each piece of a view placed for a pose, back to front, and its anchors.
 * While it is growing, a stage's pieces stand on the body between the two, so
 * both coats have the same joints.
 */
export function placeFawn(
  stage: Stage,
  facing: Facing,
  pose: Pose,
  growing?: Growing,
) {
  const view = drawnView(facing);
  const side = view === "left";
  const art = stageArt(stage);
  /** Where its own pieces turn, as drawn; and the joints they are put on. */
  const own = joints(stage, view);
  const standsOn = (v: View) =>
    growing
      ? jointsBetween(growing.from, growing.to, v, growing.mix)
      : joints(stage, v);
  const j = standsOn(view);
  const { body, head } = pose;
  /** The head it shows, and that head's own joints. */
  const shows = shownHead(view, head.look);
  const looksAway = shows.view !== view || shows.mirror;
  const ownHead = joints(stage, shows.view),
    headJ = standsOn(shows.view);
  const eyes = turningHead(head.look) ? "blink" : pose.eyes;
  const { withBody, headBy } = carriers(j, pose);
  /** A move of the skeleton in this view's picture. */
  const shown = (d: Sagittal): Pt => {
    const at = seen(view, { ...d, s: 0 }, j.plan),
      zero = seen(view, { f: 0, h: 0, s: 0 }, j.plan);
    return [at[0] - zero[0], at[1] - zero[1]];
  };
  const middle = withBody(j.inside.body);
  const bodyBy = add(
    shown({ f: middle.f - j.inside.body.f, h: middle.h - j.inside.body.h }),
    [side ? 0 : body.side, 0],
  );
  const bodyRot = side ? body.pitch : body.roll;
  const B = (p: Pt) => add(turn(p, j.body, bodyRot), bodyBy);
  // The face's own tilt turns the head in the front view (face.ts).
  const headRot =
    head.rot +
    (side ? body.pitch : body.roll) +
    (shows.view === "down" ? FACES[pose.expression].tilt * RAD : 0);
  const headAt = add(add(j.head, shown(headBy)), [
    head.dx + (side ? 0 : body.side * 1.3),
    head.dy,
  ]);
  /** Turned away, its skull stays over the neck it turns on. */
  const skullAt: Pt = [
    headAt[0] +
      (shows.view === "left"
        ? (headJ.skull[0] - headJ.head[0]) * (shows.mirror ? -1 : 1)
        : 0),
    headAt[1] + j.skull[1] - j.head[1],
  ];
  const H = (p: Pt): Pt => {
    if (!looksAway)
      return add(turn(p, j.head, headRot), [
        headAt[0] - j.head[0],
        headAt[1] - j.head[1],
      ]);
    const [x, y] = turn(p, headJ.skull, shows.mirror ? -headRot : headRot);
    const dx = x - headJ.skull[0];
    return [
      skullAt[0] + (shows.mirror ? -dx : dx),
      skullAt[1] + y - headJ.skull[1],
    ];
  };

  const placements: Placement[] = [];
  const put = (
    part: string,
    pivot: Pt,
    at: Pt,
    rot: number,
    sx = 1,
    sy = 1,
    frame = art.frameOf(view, part, pose.expression),
  ) => {
    if (frame)
      placements.push({ part, frame, pivot, x: at[0], y: at[1], rot, sx, sy });
  };

  /** A piece of its head, `rot` beyond the head's own turn. */
  const putOnHead = (part: string, pivot: Pt, at: Pt, rot = 0) =>
    put(
      part,
      pivot,
      H(at),
      shows.mirror ? headRot - rot : headRot + rot,
      shows.mirror ? -1 : 1,
      1,
      art.frameOf(shows.view, part, part === "eyes" ? eyes : pose.expression),
    );

  /** A bone's piece laid from one joint to the next. */
  const bone = (part: string, which: Bone, a: Pt, b: Pt, far?: boolean) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const long = Math.hypot(dx, dy) / boneLength(own.plan, which);
    put(
      `${part}-${which}${far === undefined ? "-edge" : ""}`,
      [0, 0],
      a,
      Math.atan2(dy, dx) - Math.PI / 2,
      1,
      long,
      boneFrame(stage, which, far),
    );
  };
  const leg = (part: string) => {
    const name = LEG_NAMES.find((l) => legPart(l) === part);
    if (!name) throw Error(`fawnfare placement: no leg "${part}"`);
    const asked = pose.legs[name];
    const at = legJoints(
      j.plan,
      name,
      view,
      { ...asked, f: asked.f + pose.root.f, h: asked.h + pose.root.h },
      withBody,
    );
    const [top, joint, fetlock] = [at.top, at.joint, at.fetlock].map((p) =>
      seen(view, p, j.plan),
    );
    // Its tops go with the body as it sways; its hooves stay.
    if (!side) {
      top[0] += body.side;
      joint[0] += body.side * 0.5;
    }
    const far = isFar(name, view);
    const [upper, cannon]: [Bone, Bone] = isFore(name)
      ? ["foreUpper", "foreCannon"]
      : ["hindUpper", "hindCannon"];
    // Folded under, a foreleg is its knee alone from in front.
    if (view === "down" && isFore(name) && asked.toe >= UNDER) {
      // Kneeling, its chest is up: its leg shows, down to the round knee.
      if (at.top.h >= KNEES_BEFORE) {
        bone(part, "foreUpper", top, joint);
        bone(part, "foreUpper", top, joint, false);
      } else {
        const knee = seen(view, { ...at.joint, h: 0 }, j.plan);
        put(`${part}-knee`, [0, 0], knee, 0, 1, 1, kneeFrame(stage));
      }
      return;
    }
    const unfolded = side || asked.toe < UNDER;
    if (unfolded) bone(part, cannon, joint, fetlock);
    bone(part, upper, top, joint);
    if (unfolded)
      put(
        `${part}-hoof`,
        [0, 0],
        fetlock,
        side ? -asked.toe : 0,
        1,
        // From in front a tipped hoof shows less of itself.
        side ? 1 : Math.max(0.55, Math.cos(asked.toe * 0.8)),
        hoofFrame(stage, view),
      );
    if (unfolded) bone(part, cannon, joint, fetlock, far);
    bone(part, upper, top, joint, far);
  };

  const chin = H(headJ.chin),
    snout = H(headJ.mouth)[0];
  const [forward] = shown({ f: pose.root.f, h: 0 });
  const shadow = shadowUnder(
    view,
    pose,
    { at: j.shadow.at + forward, half: j.shadow.half },
    // Looking away, its chin is over its body.
    { h: looksAway ? Infinity : j.ground[1] - chin[1], snout },
  );

  const neckFrom = B(j.neckRoot);
  const neckWas = Math.atan2(
      j.head[1] - j.neckRoot[1],
      j.head[0] - j.neckRoot[0],
    ),
    neckNow = Math.atan2(headAt[1] - neckFrom[1], headAt[0] - neckFrom[0]);
  const neckRot = neckNow - neckWas;
  // A head let down on the ground tips its neck under it, never its ruff,
  // which would go out of sight behind the head.
  const ruffRot =
    Math.atan2(headAt[1] - head.dy - neckFrom[1], headAt[0] - neckFrom[0]) -
    neckWas;
  const neckLong =
    Math.hypot(headAt[0] - neckFrom[0], headAt[1] - neckFrom[1]) /
    (Math.hypot(own.head[0] - own.neckRoot[0], own.head[1] - own.neckRoot[1]) ||
      1);

  // Lying down, its knees are before its chest: nearer you, seen from in front.
  const kneesBefore =
    view === "down" && withBody(j.plan.fore.top).h < KNEES_BEFORE;
  const order = withHead(
    laidOrder(art.order[view], view, pose),
    looksAway ? art.order[shows.view] : undefined,
  );
  // The ruff lies a little up the neck, more so beyond a body it bows before.
  const headDown = pose.neck.turn >= HEAD_DOWN;
  // From the side it lies lower on a bowed neck, round its root, and tips
  // less than the neck does: upright, it stood over the back like a stalk.
  const low = side ? lowOnNeck(ruffRot) : 0;
  const ruffUp = side
    ? 0.06 + RUFF_LOW.along * low
    : view === "up" && headDown
      ? 0.5
      : 0;
  const forelegs = order.filter((p) => p.startsWith("legFore"));
  for (const part of order) {
    switch (jointOf(part)) {
      case "ground": {
        const { at, half } = own.shadow;
        put(
          part,
          [at, own.ground[1]],
          [(shadow.left + shadow.right) / 2, j.ground[1]],
          0,
          (shadow.right - shadow.left) / 2 / half,
        );
        placements[placements.length - 1].alpha = shadow.strength;
        break;
      }
      case "body":
        put(part, own.body, B(j.body), bodyRot, body.sx, body.sy);
        if (kneesBefore) forelegs.forEach(leg);
        break;
      case "head":
        putOnHead(part, ownHead.head, headJ.head);
        break;
      case "ear": {
        const { ears, earSplit = 0 } = FACES[pose.expression];
        // On your left from in front it is its right ear; from behind, its left.
        const left =
          part === "earNear" ||
          part === (shows.view === "up" ? "earL" : "earR");
        const onLeft = part === "earL";
        const lift =
          (ears + (left ? 0 : earSplit)) * RAD +
          (left ? pose.ears.left : pose.ears.right);
        putOnHead(
          part,
          ownHead.ears[part],
          headJ.ears[part],
          onLeft ? lift : -lift,
        );
        break;
      }
      case "fork":
        putOnHead(part, ownHead.fork, headJ.fork, pose.fork);
        break;
      case "ruff":
        // Round the top of the neck, half turned with the head.
        // Under the head it shows, which it turns with.
        if (looksAway) {
          const at: Pt = [headJ.head[0], headJ.head[1] - RUFF_OVER_RUMP];
          putOnHead(part, ownHead.head, view === "up" ? at : headJ.head);
          break;
        }
        put(
          part,
          own.head,
          add(between(headAt, neckFrom, ruffUp), [0, RUFF_LOW.down * low]),
          side
            ? ruffRot * (0.85 - RUFF_LOW.upright * low) + headRot * 0.15
            : headRot * 0.5,
        );
        break;
      case "tail":
        put(part, own.tail, B(j.tail), bodyRot + pose.tail);
        break;
      case "neck":
        put(
          part,
          own.neckRoot,
          neckFrom,
          neckRot,
          (1 + SWELLS * pose.throat.full) * (side ? slimmed(neckRot) : 1),
          neckLong,
        );
        break;
      case "leg":
        if (!(kneesBefore && forelegs.includes(part))) leg(part);
        break;
    }
  }
  const mirror = facing === "right";
  const anchor = (p: Pt) => {
    const a = fromGround({ ...ANCHOR, x: p[0], y: p[1] }, j, mirror);
    return { x: a.x, y: a.y };
  };
  const [from, to] = [shadow.left, shadow.right].map(
    (x) => (x - j.ground[0]) * (mirror ? -1 : 1),
  );
  const tip = turn(headJ.forkTip, headJ.fork, pose.fork);
  return {
    pieces: placements.map((p) => fromGround(p, j, mirror)),
    /** Its shadow on the ground, for whoever draws it otherwise. */
    shadow: {
      left: Math.min(from, to),
      right: Math.max(from, to),
      strength: shadow.strength,
    },
    /** Where its rings and notes start, its head, its mouth and the brow it bumps with. */
    anchors: {
      forkTip: anchor(H(tip)),
      head: anchor(H(headJ.head)),
      mouth: anchor(H(headJ.mouth)),
      brow: anchor(H(between(headJ.fork, headJ.mouth, BROW))),
    },
  };
}
/** From the side, a neck bent down along the ground is slimmer, so the corner
 *  of its wide foot stays under the line of the back. */
const SLIMS = 0.24;
const slimmed = (turned: number) =>
  1 - SLIMS * smooth(clamp01((Math.abs(turned) - 0.5) / 0.8));
/** Its ruff on a neck bowed before its chest, seen from the side: this much
 *  further along to the neck's root, this much lower (art units), and its turn
 *  this much less of the neck's. */
const RUFF_LOW = { along: 0.07, down: 1.4, upright: 0.3 };
/** How far a neck `turned` has let its ruff down (0–1): whole for a bow, none
 *  lying down, where the neck lies along the ground and its ruff beside it. */
const lowOnNeck = (turned: number) => {
  const by = Math.abs(turned) / RAD;
  return smooth(clamp01((by - 15) / 30)) * smooth(clamp01((80 - by) / 25));
};
/** Its neck turned this far forward, its head is down before its body. */
const HEAD_DOWN = 50 * RAD;
/** From behind, a ruff round a neck that is down before it is beyond the body. */
function laidOrder(order: readonly string[], view: View, { neck }: Pose) {
  if (view !== "up" || neck.turn < HEAD_DOWN) return order;
  const rest = order.filter((part) => part !== "coat");
  rest.splice(rest.indexOf("body"), 0, "coat");
  return rest;
}

const ON_HEAD = new Set(["head", "ear", "fork", "ruff"]);
/** Its parts with another head's, and its ruff, in place of its own. */
function withHead(order: readonly string[], other?: readonly string[]) {
  if (!other) return order;
  const isHead = (part: string) => ON_HEAD.has(jointOf(part));
  const at = order.slice(0, order.indexOf("head")).filter((p) => !isHead(p));
  const after = order.slice(order.indexOf("head")).filter((p) => !isHead(p));
  return [...at, ...other.filter(isHead), ...after];
}

const ANCHOR: Placement = {
  part: "anchor",
  frame: "",
  pivot: [0, 0],
  x: 0,
  y: 0,
  rot: 0,
  sx: 1,
  sy: 1,
};

/** From the art box to the ground under it, mirrored for the right view. */
function fromGround(p: Placement, j: Joints, mirror: boolean): Placement {
  const x = p.x - j.ground[0],
    y = p.y - j.ground[1];
  return mirror ? { ...p, x: -x, y, rot: -p.rot, sx: -p.sx } : { ...p, x, y };
}
