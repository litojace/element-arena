/**
 * A Plaza fighter drawn from its parts, so it can move its arms, legs,
 * head, ears and tail: while it emotes (plaza-emote-moves.ts), and while it
 * walks or stands and breathes (plaza-gait.ts), instead of one picture that
 * only bobs.
 *
 * The parts are the battle rig's own crops (animation/assets.ts,
 * `partLayout`: the same boxes and joints the battle and the Shop's moves
 * turn), in each of the Plaza's three views (front, side, back: the same
 * drawings the Plaza's sprites are painted from, flat where this browser
 * can't draw masks), in the battle's drawing order for that view.
 * At rest the parts put together are the sprite
 * (tests/visual/plaza-emote-moves.spec.ts and plaza-gait.spec.ts compare
 * them in every view).
 *
 * Cheap on purpose: the parts are painted once per look and view, a part
 * per idle moment, only for you and the few nearest (and your own looks
 * ahead of time); everyone else is still one picture.
 * Phaser isn't used: the Plaza is a plain 2D canvas.
 */
import type { CharacterId } from "@arena/shared";
import { CHARACTERS } from "@arena/shared";
import { skinOfSuffix, skinSuffix } from "../animation/assets";
import { raisedOverTorso } from "../art/creature-part-order";
import { huggedPose, type HuggedGrip } from "../animation/hugged-pose";
import type { Redesign } from "../champion-redesign/registry";
import type { CreaturePart, Mood, SkinLook } from "../creature-design";
import { REAR_ARMS_MIRRORED } from "../creature-profile";
import {
  emotePose,
  type EmoteJoint,
  type EmoteMove,
  type EmotePose,
} from "./plaza-emote-moves";
import {
  gestureWithOtherPaw,
  isArm,
  plazaArms,
  plazaDesign,
  plazaProp,
  standsTurned,
  type Arm,
  type ArmPose,
} from "./plaza-arms";
import {
  PLAZA_SPRITE_PX,
  PLAZA_SPRITE_TALL,
  PLAZA_SPRITE_TOP,
} from "./plaza-cosmetics";
import { PaintQueue, type Turn } from "./plaza-paint-queue";
import { oneWayViews } from "./plaza-one-way";
import { freeHands, paintHands, type Hands } from "./plaza-hands-paint";
import { claspingArm, liftedArm } from "./plaza-paw";
import { gaitPose, type GaitInput } from "./plaza-gait";
import { paintRig } from "./plaza-rig-paint";
import { standOnGround } from "./plaza-stand";
import { bendTail, drawBentTail } from "./plaza-tail";
import type { PlazaView } from "./plaza-view";

/** A painted picture, trimmed, and where it sits in its part's crop (art
 *  units). */
export interface RigArt {
  image: CanvasImageSource | null;
  ix: number;
  iy: number;
  iw: number;
  ih: number;
}
/** One of a rig's pictures and its joint. */
export interface RigPart extends RigArt {
  part: CreaturePart;
  /** The arm it moves as: an arm, or a wing that is one (`wingArms`). */
  arm?: Arm;
  /** The crop's box in art units, and its joint (art units). */
  bx: number;
  by: number;
  bw: number;
  bh: number;
  jx: number;
  jy: number;
  /** The torso's own strap or stone again, over a raised arm: shown with one,
   *  on the torso's joint. */
  strapAgain?: boolean;
  /** A part the head carries: the head's joint (art units), which it
   *  turns and sinks about. */
  hx?: number;
  hy?: number;
  /** A redesigned champion's arm drawn raised (plaza-arms.ts), in the same
   *  crop. */
  raised?: RigArt;
  /** What a costume has this arm hug, apart from it: it stays upright on the
   *  paw (animation/hugged-pose.ts). In the same crop. */
  hugged?: RigArt & {
    grip: HuggedGrip;
    /** The soft light it lies on, which stays behind the arm. */
    light?: RigArt;
  };
  /** Its own picture facing right, drawn facing left as they all are: a robe's
   *  front, which crosses otherwise there (plaza-one-way.ts). */
  fromRight?: RigArt;
  /** The head's pictures painted together, one per mood (the eyes). */
  faces?: Map<Mood, CanvasImageSource>;
}
export interface PlazaRig {
  id: CharacterId;
  /** Its look, as the textures of the battle's rig name it. */
  suffix: string;
  /** The view its parts are cut from. */
  view: PlazaView;
  /** Every part painted: the rig can be drawn. */
  ready: boolean;
  parts: RigPart[];
  /** The prop paw's range, for a champion that holds one: from the front
   *  or back (`front` ± `swing`) and side on (`side` ± `sideSwing`). */
  prop?: { front: number; swing: number; side: number; sideSwing: number };
  /** The 2.0 design it is painted in, if any. */
  redesign?: Redesign;
  /** Seen from behind with its arms drawn mirrored (REAR_ARMS_MIRRORED):
   *  their turns mirror too, as the battle rig's do. */
  mirrorArms: boolean;
  /** Never drawn mirrored in this view (plaza-one-way.ts). */
  oneWay: boolean;
  /** Which arms have a raised drawing, once painted. */
  raisedDrawn: Record<Arm, boolean>;
  /** Which paws hold a costume's thing up, once its parts are drawn. */
  low: Record<Arm, boolean>;
  /** Its arms with their paws empty, once it fishes (plaza-hands-paint.ts), and
   *  whether they are being painted. */
  hands?: Hands;
  handsAsked?: boolean;
  /** Let go, its bitmaps freed. */
  dropped?: boolean;
}

const rigs = new Map<string, PlazaRig>();
/** Keep at most this many looks' and views' parts (the least recently
 *  asked go): you and the Plaza's own people in three views, and a few
 *  visitors. About 0.6 MB each on a phone, so 29 MB at the most. */
const KEEP = 48;
/** Every bitmap a rig holds, to free. */
function free(r: PlazaRig) {
  r.dropped = true;
  freeHands(r.hands);
  for (const p of r.parts) {
    (p.image as ImageBitmap | null)?.close?.();
    for (const other of [p.raised, p.hugged, p.hugged?.light, p.fromRight])
      (other?.image as ImageBitmap | null | undefined)?.close?.();
    for (const f of p.faces?.values() ?? []) (f as ImageBitmap).close?.();
  }
}
/** Paints the rigs' parts, a picture a step. */
const painting = new PaintQueue<PlazaRig>();
/**
 * What the Plaza paints first. Until the scene is whole (its ground and
 * your sprite: `scene`), no rig paints. After that, yours go first, then
 * those an emote waits on, while the nearest few's walking rigs also wait
 * for the side and back views still to paint (`views`). A rig only adds
 * motion to a picture already there; those pictures are the scene, and on a
 * slow phone (or CI) the two fought for the same quiet moments: the views
 * and the townsfolk's sprites landed seconds late.
 */
export function plazaRigsWait(scene: () => boolean, views: () => boolean) {
  painting.hold(
    (lane) => scene() || ((lane === "near" || lane === "ahead") && views()),
  );
}
/** Yours; somebody's who shows near you; what may be needed later. */
export const YOURS: Turn = { lane: "yours", away: 0 };
const NEARBY: Turn = { lane: "near", away: 0 },
  AHEAD: Turn = { lane: "ahead", away: 0 };
/** Every view a fighter is drawn in. */
const VIEWS: readonly PlazaView[] = ["down", "left", "up"];

/** The champion a body is drawn as (Voltkit for one we don't know). */
export const idOf = (character: string) =>
  (Object.hasOwn(CHARACTERS, character) ? character : "voltkit") as CharacterId;
const keyOf = (id: CharacterId, look: SkinLook | null, view: PlazaView) =>
  `${id}:${look?.skin ?? ""}:${look?.stage ?? 1}:${view}`;

/**
 * The rig for a look in a view, painting it (in quiet moments) if it isn't
 * yet. Until `ready`, draw the sprite.
 */
export function plazaRig(
  character: string,
  look: SkinLook | null,
  view: PlazaView = "down",
  /** When it is its turn to be painted. Yours: `yourRigs`. */
  turn: Turn = NEARBY,
): PlazaRig {
  const id = idOf(character),
    key = keyOf(id, look, view),
    known = rigs.get(key);
  if (known) {
    // Most recently asked last.
    rigs.delete(key);
    rigs.set(key, known);
    if (!known.ready) painting.hurry(known, turn);
    return known;
  }
  return newRig(id, look, view, turn);
}
/** Your own look's rigs not painted yet, in every view. */
let yours: PlazaRig[] = [];
/**
 * Your own fighter's rigs in every view, before everyone else's; returns the
 * front one. What was still to paint of the look you had before is let go:
 * nobody sees it any more, and it would only keep this one waiting.
 */
export function yourRigs(character: string, look: SkinLook | null): PlazaRig {
  const now = VIEWS.map((view) => plazaRig(character, look, view, YOURS));
  for (const old of yours) if (!old.ready && !now.includes(old)) forget(old);
  yours = now;
  return now[0]!;
}
/** A rig nobody waits for: not painted any further. */
function forget(rig: PlazaRig) {
  painting.drop(rig);
  for (const [key, r] of rigs) if (r === rig) rigs.delete(key);
  free(rig);
}
/**
 * Paint these looks' rigs in every view ahead of need, in time the frames
 * leave over: people you will meet, before you walk up to them. Never at
 * the cost of a rig already kept.
 */
export function paintRigsAhead(
  looks: readonly { character: string; skin: SkinLook | null }[],
) {
  for (const { character, skin } of looks)
    for (const view of VIEWS) {
      const id = idOf(character);
      if (rigs.size >= KEEP) return;
      if (!rigs.has(keyOf(id, skin, view))) newRig(id, skin, view, AHEAD);
    }
}
function newRig(
  id: CharacterId,
  look: SkinLook | null,
  view: PlazaView,
  turn: Turn,
) {
  const redesign = plazaDesign(id);
  const rig: PlazaRig = {
    id,
    suffix: skinSuffix(id, look),
    view,
    ready: false,
    parts: [],
    prop: plazaProp(id, redesign),
    redesign,
    raisedDrawn: { armL: false, armR: false },
    low: { armL: false, armR: false },
    mirrorArms: view === "up" && REAR_ARMS_MIRRORED.has(id),
    oneWay: oneWayViews(look).includes(view),
  };
  rigs.set(keyOf(id, look, view), rig);
  while (rigs.size > KEEP) {
    const [oldKey, old] = rigs.entries().next().value!;
    rigs.delete(oldKey);
    free(old);
  }
  painting.add(
    rig,
    turn,
    paintRig(rig, look, (parts) => {
      rig.parts = parts;
      for (const p of parts)
        if (isArm(p.part)) rig.raisedDrawn[p.part] = !!p.raised;
      // (Dropped while its last picture was painted.)
      if (rig.dropped) free(rig);
      else rig.ready = true;
    }),
  );
  return rig;
}
/** Paint its empty paws, if they aren't yet: it fishes, or is about to. */
export function askHands(rig: PlazaRig, look: SkinLook | null) {
  if (rig.handsAsked || !rig.ready || rig.dropped) return;
  rig.handsAsked = true;
  painting.add(
    rig,
    YOURS,
    paintHands(rig, look, (hands) => (rig.hands = hands)),
  );
}
/** The Plaza opened (true) or closed: closing stops painting (see below). */
export function plazaRigsRunning(on: boolean) {
  if (on) return painting.run();
  // Painting stops; what was half painted is let go. Rigs already painted
  // are kept (at most KEEP, the least recently asked going first), as the
  // looks' sprites are: coming back to the Plaza paints none of them
  // again. Repainting yours (three views) and the nearest few's on every
  // visit took the quiet moments the townsfolk's sprites and the animals
  // bake in, so on a slow phone (and CI) those landed seconds later.
  painting.stop();
  for (const [key, r] of rigs)
    if (!r.ready) {
      free(r);
      rigs.delete(key);
    } else if (!r.hands) r.handsAsked = false;
}

/** `emotePose` as this rig's paws can play it, for a fighter facing `face`. */
export const rigEmote = (
  rig: PlazaRig,
  move: EmoteMove,
  age: number,
  left: number,
  {
    calm,
    out,
    face = -1,
  }: { calm?: boolean; out?: EmotePose; face?: number } = {},
) =>
  standOnGround(
    rig,
    gestureWithOtherPaw(
      move,
      emotePose(move, age, left, calm, rig.prop, out),
      rig,
      standsTurned(move, rig, face),
    ),
  );
/** How `rig` walks or stands (plaza-gait.ts), written into `out`. */
export const rigGait = (
  rig: PlazaRig,
  gait: Omit<GaitInput, "id" | "view" | "prop">,
  out?: EmotePose,
) => {
  const { id, view, prop } = rig;
  return bendTail(
    rig,
    standOnGround(rig, gaitPose({ ...gait, id, view, prop }, out), gait.ground),
    gait,
  );
};

/** Both arms of `pose`, where `drawn` have a raised drawing. */
const armsIn = (
  rig: PlazaRig,
  pose: Parameters<typeof plazaArms>[1],
  drawn: Record<Arm, boolean>,
) =>
  plazaArms(
    {
      view: rig.view,
      redesign: rig.redesign,
      drawn,
      holds: !!rig.prop,
      low: rig.low,
      mirrored: rig.mirrorArms,
    },
    pose,
  );
const NEVER: Record<Arm, boolean> = { armL: false, armR: false };
/** The same in their resting drawings, which the pose alone turns. */
const restingArms = (rig: PlazaRig, { armL, armR, tilt }: EmotePose) =>
  armsIn(rig, { armL, armR, tilt, raised: undefined }, NEVER);
/** Both arms of `pose` as this rig draws them. */
export function rigArms(rig: PlazaRig, pose: EmotePose) {
  const arms = armsIn(rig, pose, rig.raisedDrawn);
  for (const arm of ["armL", "armR"] as const) {
    if (!handOn(rig, pose, arm)) continue;
    const { rod, lift, fish } = pose.angler!;
    arms[arm] =
      arm === rod
        ? liftedArm(rig, arm, lift!)
        : claspingArm(rig, arm, arms[arm], fish ?? 0);
  }
  return arms;
}
/** An arm's picture with its paw empty, while that has the rod or a fish. */
function handOn(rig: PlazaRig, pose: EmotePose, arm: Arm) {
  const busy =
    arm === pose.angler?.rod ? pose.angler.lift != null : letGo(rig, pose);
  return busy ? rig.hands?.[arm] : undefined;
}
/** The paw without the rod is empty too: for a fish, or since what it held
 *  takes both. */
const letGo = (rig: PlazaRig, { angler }: EmotePose) =>
  angler?.fish != null || (angler?.lift != null && !!rig.hands?.together);
/** What a part is drawn as: the body without what both paws held, once one of
 *  them has let go of it; an arm as it is held; else as painted. */
function artOf(
  rig: PlazaRig,
  pose: EmotePose,
  p: RigPart,
  raised: boolean,
  face: number,
): RigArt {
  if (p.arm) {
    const hand = handOn(rig, pose, p.arm);
    if (hand) return hand;
  } else if (p.part === "body" && rig.hands?.body && letGo(rig, pose))
    return rig.hands.body;
  return (raised && p.raised) || (face > 0 && p.fromRight) || p;
}
/** Duskveil's lantern hangs from a pole, a part of its own: put away with the
 *  paw that holds it. */
const putAway = (rig: PlazaRig, pose: EmotePose, { part }: RigPart) =>
  rig.id === "duskveil" && part === "tail" && !!handOn(rig, pose, "armR");

/** Art units → px from the feet, unmirrored (`s` and `top` as in
 *  `drawPlazaRig`). */
export function rigScale(s: number, top: number) {
  const A = s / 200,
    // Vertically, and the art y the feet sit on.
    Ay = (s * PLAZA_SPRITE_TALL) / 202,
    ground = -12 + (top * s) / Ay;
  return {
    A,
    Ay,
    tx: (ax: number) => (ax - 100) * A,
    ty: (ay: number) => (ay - ground) * Ay,
  };
}

/** The height (px from the feet) a fighter leans about: between head and hips,
 *  as champion-moves' `tilt` (a rig unit is half an art unit). */
export const leanAbout = ({
  A,
  ty,
}: Pick<ReturnType<typeof rigScale>, "A" | "ty">) => ty(130) - 44 * A;

/** How far `pose` holds a fighter facing `face` from its ground point
 *  (Plaza px): its shadow goes along. */
export function poseOffGround(pose: EmotePose, face: number) {
  const R = 2 * rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP).A;
  return {
    aside: pose.x * R * (face > 0 ? -1 : 1),
    hop: Math.max(0, -pose.y * R),
  };
}

/** What turns with the body, on the body's joint. */
const onTorso = ({ part, strapAgain }: RigPart) =>
  part === "backpiece" || strapAgain;
/** Its parts from back to front, a raised arm over the torso as in battle. */
const partsInOrder = (
  { parts, view, suffix }: PlazaRig,
  { armL, armR }: ReturnType<typeof rigArms>,
) =>
  view === "left"
    ? parts
    : raisedOverTorso(
        parts,
        { armL: armL.raised, armR: armR.raised },
        ({ part }) => part,
        view,
        {
          skin: skinOfSuffix(suffix),
          strapAgain: parts.some((part) => part.strapAgain),
        },
      );

/**
 * Draw `rig` in `pose` with its feet at (x, feet): `s` Plaza px for the
 * art's 200-unit width, `top` the sprite frame's top above the feet in
 * sprite widths (PLAZA_SPRITE_TOP; its 202 units are PLAZA_SPRITE_TALL·s
 * high), mirrored to face right when `face` > 0, as the sprite is. `only`:
 * that arm by itself, where it is on the whole fighter.
 */
export function drawPlazaRig(
  g: CanvasRenderingContext2D,
  rig: PlazaRig,
  pose: EmotePose,
  x: number,
  feet: number,
  s: number,
  top: number,
  face: number,
  only?: Arm,
) {
  const { A, Ay, tx, ty } = rigScale(s, top),
    R = 2 * A; // a rig unit is half an art unit
  g.save();
  g.translate(x, feet);
  if (face > 0) g.scale(-1, 1);
  // (Its shadow is the Plaza's: plaza-ground-marks.ts.)
  // The whole fighter: shift, then lean about its middle, then squash about
  // the feet.
  g.translate(pose.x * R, pose.y * R);
  if (pose.tilt) {
    const mid = leanAbout({ A, ty });
    g.translate(0, mid);
    g.rotate(pose.tilt);
    g.translate(0, -mid);
  }
  const arms = rigArms(rig, pose);
  for (const p of partsInOrder(rig, arms)) {
    if (only && p.arm !== only) continue;
    if (putAway(rig, pose, p)) continue;
    if (p.strapAgain && !arms.armL.raised && !arms.armR.raised) continue;
    const arm = p.arm ? arms[p.arm] : null,
      art = artOf(rig, pose, p, !!arm?.raised, face);
    const im = p.faces ? (p.faces.get(pose.mood) ?? p.image) : art.image;
    if (!im) continue;
    // (A paw that fishes has let go of what it hugs.)
    const hugs =
      arm && p.hugged && !handOn(rig, pose, p.arm!)
        ? { ...p.hugged, at: hugging(rig, pose, p.hugged.grip, arm, p.arm!) }
        : null;
    let joint: DOMMatrix | undefined;
    g.save();
    if (p.hx !== undefined) {
      // The head and all it carries: where the squashed body puts the neck
      // (sunk a little, never lifted), turned, never squashed
      // (keepHeadRigid).
      g.translate(tx(p.hx) * pose.sx, (ty(p.hy!) + pose.sink * R) * pose.sy);
      if (pose.head) g.rotate(pose.head);
    } else {
      g.scale(pose.sx, pose.sy);
      const [aside, lift] =
        p.part === "legL"
          ? [pose.stepL, pose.liftL]
          : p.part === "legR"
            ? [pose.stepR, pose.liftR]
            : p.part === "tail"
              ? [pose.tailAside ?? 0, pose.tailUp ?? 0]
              : [arm?.x ?? 0, 0];
      g.translate(tx(p.jx) + aside * R, ty(p.jy) - lift * R);
      if (hugs?.light) drawHugged(g, p, { ...hugs, ...hugs.light }, A, Ay);
      if (hugs?.at.over) joint = g.getTransform();
      else if (hugs) drawHugged(g, p, hugs, A, Ay);
      // A back piece (creature-design BACK_PIECE_LAYER) turns with the body,
      // on the body's joint.
      const turn =
        p.part === "scarf"
          ? 0
          : (arm?.rotation ??
            pose[(onTorso(p) ? "body" : p.part) as EmoteJoint] ??
            0);
      if (turn) g.rotate(turn);
      if (arm && arm.scaleY !== 1) g.scale(1, arm.scaleY);
      if (p.part === "wings" && pose.flap) g.scale(1 + pose.flap, 1);
    }
    const left = -(p.jx - p.bx - art.ix) * A,
      up = -(p.jy - p.by - art.iy) * Ay,
      wide = art.iw * A,
      tall = art.ih * Ay,
      held = pose.angler?.fish;
    if (held && p.arm && p.arm !== pose.angler!.rod)
      clipShoulder(g, left, up, wide, tall, (held * wide) / 2);
    if (!(
      p.part === "tail" && drawBentTail(g, rig, p, pose, [left, up, wide, tall])
    ))
      g.drawImage(im, left, up, wide, tall);
    if (hugs && joint) {
      g.setTransform(joint);
      drawHugged(g, p, hugs, A, Ay);
    }
    g.restore();
  }
  g.restore();
}

/** Where that arm has what it hugs. */
function hugging(
  rig: PlazaRig,
  pose: EmotePose,
  grip: HuggedGrip,
  arm: ArmPose,
  name: Arm,
) {
  const { rotation: turn } = arm.raised ? restingArms(rig, pose)[name] : arm;
  return huggedPose(grip, { scaleX: 1, ...arm, turn });
}

/** What arm `p` hugs, from that arm's joint, where `at` has it. */
function drawHugged(
  g: CanvasRenderingContext2D,
  p: RigPart,
  {
    image,
    ix,
    iy,
    iw,
    ih,
    grip,
    at,
  }: NonNullable<RigPart["hugged"]> & { at: ReturnType<typeof huggedPose> },
  A: number,
  Ay: number,
) {
  if (!image) return;
  const [gx, gy] = grip.at;
  g.save();
  g.translate(at.x * A, at.y * Ay);
  g.rotate(at.rotation);
  g.drawImage(
    image,
    (p.bx + ix - gx) * A,
    (p.by + iy - gy) * Ay,
    iw * A,
    ih * Ay,
  );
  g.restore();
}

/** Round the top of the arm that lies across the belly, over a fish: a sleeve
 *  is cut straight at the shoulder, which its own place on the body hides, and
 *  was a square patch there. */
function clipShoulder(
  g: CanvasRenderingContext2D,
  left: number,
  up: number,
  wide: number,
  tall: number,
  r: number,
) {
  g.beginPath();
  g.arc(left + r, up + r, r, Math.PI, 1.5 * Math.PI);
  g.arc(left + wide - r, up + r, r, 1.5 * Math.PI, 2 * Math.PI);
  g.lineTo(left + wide, up + tall);
  g.lineTo(left, up + tall);
  g.closePath();
  g.clip();
}
