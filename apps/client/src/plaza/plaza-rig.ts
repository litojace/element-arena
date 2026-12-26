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
} from "./plaza-arms";
import {
  PLAZA_SPRITE_PX,
  PLAZA_SPRITE_TALL,
  PLAZA_SPRITE_TOP,
} from "./plaza-cosmetics";
import { PaintQueue, type Lane } from "./plaza-paint-queue";
import { oneWayViews } from "./plaza-one-way";
import { paintRig } from "./plaza-rig-paint";
import type { PlazaView } from "./plaza-view";

/** One of a rig's pictures and its joint. */
export interface RigPart {
  part: CreaturePart;
  /** The arm it moves as: an arm, or a wing that is one (`wingArms`). */
  arm?: Arm;
  /** Painted, trimmed crop. */
  image: CanvasImageSource | null;
  /** Where the trimmed picture sits in the crop (art units). */
  ix: number;
  iy: number;
  iw: number;
  ih: number;
  /** The crop's box in art units, and its joint (art units). */
  bx: number;
  by: number;
  bw: number;
  bh: number;
  jx: number;
  jy: number;
  /** A part the head carries: the head's joint (art units), which it
   *  turns and sinks about. */
  hx?: number;
  hy?: number;
  /** A redesigned champion's arm drawn raised (plaza-arms.ts), in the same
   *  crop. */
  raised?: Pick<RigPart, "image" | "ix" | "iy" | "iw" | "ih">;
  /** Its own picture facing right, drawn facing left as they all are: a robe's
   *  front, which crosses otherwise there (plaza-one-way.ts). */
  fromRight?: Pick<RigPart, "image" | "ix" | "iy" | "iw" | "ih">;
  /** The head's pictures painted together, one per mood (the eyes). */
  faces?: Map<Mood, CanvasImageSource>;
}
export interface PlazaRig {
  id: CharacterId;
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
  for (const p of r.parts) {
    (p.image as ImageBitmap | null)?.close?.();
    for (const other of [p.raised, p.fromRight])
      (other?.image as ImageBitmap | null | undefined)?.close?.();
    for (const f of p.faces?.values() ?? []) (f as ImageBitmap).close?.();
  }
}
/** Paints the rigs' parts, a picture a step. */
const painting = new PaintQueue<PlazaRig>();
/**
 * What the Plaza paints first. Until the scene is whole (its ground and
 * your sprite: `scene`), no rig paints. After that, yours and those an
 * emote waits on go ahead, while the nearest few's walking rigs also wait
 * for the side and back views still to paint (`views`). A rig only adds
 * motion to a picture already there; those pictures are the scene, and on a
 * slow phone (or CI) the two fought for the same quiet moments: the views
 * and the townsfolk's sprites landed seconds late.
 */
export function plazaRigsWait(scene: () => boolean, views: () => boolean) {
  painting.hold((lane) => scene() || (lane !== "now" && views()));
}
/** Every view a fighter is drawn in. */
const VIEWS: readonly PlazaView[] = ["down", "left", "up"];

const idOf = (character: string) =>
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
  /** An emote waits on it (or you'll emote soon): paint it first. */
  soon = false,
): PlazaRig {
  const id = idOf(character),
    key = keyOf(id, look, view),
    lane: Lane = soon ? "now" : "near",
    known = rigs.get(key);
  if (known) {
    // Most recently asked last.
    rigs.delete(key);
    rigs.set(key, known);
    if (!known.ready) painting.hurry(known, lane);
    return known;
  }
  return newRig(id, look, view, lane);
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
      if (!rigs.has(keyOf(id, skin, view))) newRig(id, skin, view, "ahead");
    }
}
function newRig(
  id: CharacterId,
  look: SkinLook | null,
  view: PlazaView,
  lane: Lane,
) {
  const redesign = plazaDesign(id);
  const rig: PlazaRig = {
    id,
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
    lane,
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
    }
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
  gestureWithOtherPaw(
    move,
    emotePose(move, age, left, calm, rig.prop, out),
    rig,
    standsTurned(move, rig, face),
  );

/** Both arms of `pose` as this rig draws them. */
export const rigArms = (rig: PlazaRig, pose: EmotePose) =>
  plazaArms(
    {
      view: rig.view,
      redesign: rig.redesign,
      drawn: rig.raisedDrawn,
      holds: !!rig.prop,
      low: rig.low,
      mirrored: rig.mirrorArms,
    },
    pose,
  );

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

/**
 * Draw `rig` in `pose` with its feet at (x, feet): `s` Plaza px for the
 * art's 200-unit width, `top` the sprite frame's top above the feet in
 * sprite widths (PLAZA_SPRITE_TOP; its 202 units are PLAZA_SPRITE_TALL·s
 * high), mirrored to face right when `face` > 0, as the sprite is.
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
  for (const p of rig.parts) {
    const arm = p.arm ? arms[p.arm] : null,
      art = (arm?.raised && p.raised) || (face > 0 && p.fromRight) || p;
    const im = p.faces ? (p.faces.get(pose.mood) ?? p.image) : art.image;
    if (!im) continue;
    g.save();
    if (p.hx !== undefined) {
      // The head and all it carries: where the squashed body puts the neck
      // (sunk a little, never lifted), turned, never squashed
      // (keepHeadRigid).
      g.translate(tx(p.hx) * pose.sx, (ty(p.hy!) + pose.sink * R) * pose.sy);
      if (pose.head) g.rotate(pose.head);
    } else {
      g.scale(pose.sx, pose.sy);
      const lift =
        p.part === "legL" ? pose.liftL : p.part === "legR" ? pose.liftR : 0;
      g.translate(tx(p.jx) + (arm?.x ?? 0) * R, ty(p.jy) - lift * R);
      // A back piece (creature-design BACK_PIECE_LAYER) turns with the body,
      // on the body's joint.
      const turn =
        p.part === "scarf"
          ? 0
          : (arm?.rotation ??
            pose[(p.part === "backpiece" ? "body" : p.part) as EmoteJoint] ??
            0);
      if (turn) g.rotate(turn);
      if (arm && arm.scaleY !== 1) g.scale(1, arm.scaleY);
      if (p.part === "wings" && pose.flap) g.scale(1 + pose.flap, 1);
    }
    g.drawImage(
      im,
      -(p.jx - p.bx - art.ix) * A,
      -(p.jy - p.by - art.iy) * Ay,
      art.iw * A,
      art.ih * Ay,
    );
    g.restore();
  }
  g.restore();
}
