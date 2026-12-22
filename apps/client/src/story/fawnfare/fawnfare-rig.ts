// Fawnfare in a Phaser scene. Its pieces are painted once into an atlas
// (atlas.ts) while the scene loads; each frame only places, turns, scales
// and swaps images from it (placement.ts says which and where). Like the
// bosses' rigs (boss-snoozaku-rig.ts), the images live in a container that
// follows a graphics layer of the scene, just above it, and go away with
// that layer.
//
// Behaviour (the escort, the First Tussle) is the story's step c; this is
// only the creature: its looks, its four poses, its three views.
import type Phaser from "phaser";
import { HOOF_Y, type Stage } from "./anatomy";
import { readyAtlas, type FawnAtlas } from "./atlas";
import type { Expression } from "./face";
import { soundFork, type ForkSound } from "./fork-sound";
import { jointOf } from "./joints";
import { drawnView, placeFawn, type Facing, type Placement } from "./placement";
import { mixPose } from "./pose-mix";
import { fawnPose, type FawnMove } from "./poses";

/** What to show this frame. */
export interface FawnLook {
  /** Where it stands: the ground under its middle, in the layer. */
  x: number;
  y: number;
  stage: Stage;
  move: FawnMove;
  /** Seconds since the move began. */
  t: number;
  /** The scene's clock in seconds (breathing, blinking). */
  time: number;
  facing: Facing;
  expression?: Expression;
  /** The move it comes from, `mix` of the way into this one (0–1). */
  from?: { move: FawnMove; t: number; mix: number };
  /**
   * Its coat turning into another stage's, `mix` of the way (0–1): each
   * new piece fades in on its own old one, both on the same joints, under the pieces nearer you, and
   * the old ones go once they are covered, so nothing is seen through it.
   * Kept as it was if the other stage's atlas isn't painted.
   */
  turning?: { to: Stage; mix: number };
  /** Its fork sounds (fork-sound.ts): only in a pose that shows it whole. */
  sounds?: ForkSound;
  /** No shadow of its own: whoever shows it draws one (a fight's). */
  noShadow?: boolean;
  /** Reduce motion (reduced-motion.ts `reducedMotion()`). */
  reduced?: boolean;
  /**
   * Its size: 1 is a champion's (an art unit is half a rig pixel, as the
   * champions' rig draws them).
   */
  scale?: number;
  /** The atlas's resolution, as painted (pixels per art unit). */
  q?: number;
  seed?: number;
}

/** An art unit in the layer's pixels at scale 1 (the champions' rig). */
export const ART_UNIT = 0.5;

interface Rig {
  root: Phaser.GameObjects.Container;
  images: Phaser.GameObjects.Image[];
  frame: number;
}
const rigs = new WeakMap<Phaser.GameObjects.Graphics, Rig>();

/** Which way it faces for a screen angle (radians; 0 is to the right). */
export function facingFor(angle: number): Facing {
  const a = Math.atan2(Math.sin(angle), Math.cos(angle));
  if (Math.abs(a) <= Math.PI / 4) return "right";
  if (Math.abs(a) >= (3 * Math.PI) / 4) return "left";
  return a > 0 ? "down" : "up";
}

/**
 * Show Fawnfare for this frame in the graphics layer `g`. Returns where its
 * fork's tips, head and mouth are in the layer (for its rings and notes),
 * or false when its atlas isn't painted or the layer isn't in a running
 * scene.
 */
export function paintFawnfare(g: Phaser.GameObjects.Graphics, o: FawnLook) {
  const scene = g.scene;
  if (!scene?.sys?.isActive?.()) return false;
  const q = o.q ?? 1;
  const turning = o.turning && o.turning.mix > 0 ? o.turning : undefined;
  const atlas = readyAtlas(scene, o.stage, q);
  const next = turning && readyAtlas(scene, turning.to, q);
  if (!atlas) return false;
  const rig = rigs.get(g) ?? createRig(g);
  const view = drawnView(o.facing);
  const now = fawnPose({ ...o, view });
  const pose =
    o.from && o.from.mix < 1
      ? mixPose(fawnPose({ ...o, ...o.from, view }), now, o.from.mix)
      : now;
  const shown = ({ part }: Placement) => !(o.noShadow && part === "shadow");
  const { pieces, anchors } = placeFawn(o.stage, o.facing, pose);
  const drawn: Drawn[] = pieces
    .filter(shown)
    .map((piece) => ({ piece, atlas, alpha: 1 }));
  if (turning && next) {
    const { incoming, outgoing } = coatLight(turning.mix);
    for (const d of drawn) d.alpha = outgoing;
    layCoat(drawn, {
      pieces: placeFawn(turning.to, o.facing, pose).pieces.filter(shown),
      atlas: next,
      alpha: incoming,
      mix: turning.mix,
    });
  }
  const unit = ART_UNIT * (o.scale ?? 1);
  rig.frame = scene.game.loop.frame;
  rig.root
    .setDepth(g.depth + 0.001)
    .setAlpha(g.alpha)
    .setData("view", o.facing)
    .setData("expression", pose.expression);
  const shows = o.sounds ? soundFork(drawn, o.sounds) : drawn;
  shows.forEach(({ piece: p, atlas, alpha }, i) => {
    const cell = atlas.cells.get(p.frame);
    if (!cell)
      throw Error(`fawnfare rig: the frame "${p.frame}" isn't in ${atlas.key}`);
    let img = rig.images[i];
    if (!img) {
      img = scene.add.image(0, 0, atlas.key, p.frame);
      rig.root.add(img);
      rig.images[i] = img;
    } else if (img.texture.key !== atlas.key || img.frame.name !== p.frame)
      img.setTexture(atlas.key, p.frame);
    img
      .setName(`fawnfare-${p.part}`)
      .setVisible(true)
      .setAlpha(alpha)
      .setOrigin(
        (p.pivot[0] - cell.box[0]) / cell.box[2],
        (p.pivot[1] - cell.box[1]) / cell.box[3],
      )
      .setPosition(o.x + p.x * unit, o.y + p.y * unit)
      .setRotation(p.rot)
      .setScale((p.sx * unit) / q, (p.sy * unit) / q);
  });
  for (let i = shows.length; i < rig.images.length; i++)
    rig.images[i].setVisible(false);
  const at = (a: { x: number; y: number }) => ({
    x: o.x + a.x * unit,
    y: o.y + a.y * unit,
  });
  return {
    forkTip: at(anchors.forkTip),
    head: at(anchors.head),
    mouth: at(anchors.mouth),
  };
}

/** One piece as drawn this frame. */
export interface Drawn {
  piece: Placement;
  atlas: FawnAtlas;
  alpha: number;
}

/** How far a coat has turned when its new pieces cover the old ones. */
const COVERED = 0.7;
/** How strongly the new and the old pieces show, `mix` of the way. */
export const coatLight = (mix: number) => ({
  incoming: Math.min(1, mix / COVERED),
  outgoing: Math.min(1, (1 - mix) / (1 - COVERED)),
});

/**
 * Lay the next coat's pieces over the old ones, each right above its own
 * and on the same joints (`mix` of the way between the two coats'), so a
 * turning face is one face; a piece only the next coat has goes above the
 * one before it.
 */
export function layCoat(
  drawn: Drawn[],
  next: { pieces: Placement[]; atlas: FawnAtlas; alpha: number; mix: number },
) {
  let above = 0;
  for (let piece of next.pieces) {
    const own = drawn.findIndex(
      (d, i) => i >= above && d.piece.part === piece.part,
    );
    if (own >= 0) {
      const old = drawn[own].piece;
      drawn[own].piece = movedOnto(old, piece, next.mix);
      piece = movedOnto(piece, old, 1 - next.mix);
      above = own + 1;
    }
    drawn.splice(above, 0, { piece, atlas: next.atlas, alpha: next.alpha });
    above++;
  }
}

/** Where a leg's hoof ends up. */
const hoofAt = (p: Placement) =>
  p.y + Math.cos(p.rot) * (HOOF_Y - p.pivot[1]) * p.sy;

/**
 * A piece moved `k` of the way onto the other coat's joint. A leg standing
 * on the ground in both stretches instead, so its hoof stays there.
 */
function movedOnto(piece: Placement, other: Placement, k: number): Placement {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const moved = {
    ...piece,
    x: lerp(piece.x, other.x),
    y: lerp(piece.y, other.y),
    rot: lerp(piece.rot, other.rot),
  };
  const stands =
    jointOf(piece.part) === "leg" &&
    Math.abs(hoofAt(piece) - hoofAt(other)) < 0.5;
  if (stands) moved.sy *= (hoofAt(piece) - moved.y) / (hoofAt(moved) - moved.y);
  return moved;
}

function createRig(g: Phaser.GameObjects.Graphics): Rig {
  const scene = g.scene;
  const root = scene.add.container(0, 0).setName("fawnfare");
  const rig: Rig = { root, images: [], frame: -1 };
  rigs.set(g, rig);
  const dispose = () => {
    scene.events.off("prerender", sync);
    g.off("destroy", dispose);
    root.destroy();
    rigs.delete(g);
  };
  // Follow the layer (camera, scale) and show only when drawn this frame.
  const sync = () => {
    if (scene.game.loop.frame - rig.frame > 120) {
      dispose();
      return;
    }
    const m = g.getWorldTransformMatrix();
    root
      .setPosition(m.tx, m.ty)
      .setRotation(m.rotation)
      .setScale(m.scaleX, m.scaleY)
      .setVisible(g.visible && g.active && rig.frame === scene.game.loop.frame);
  };
  scene.events.on("prerender", sync);
  g.once("destroy", dispose);
  return rig;
}
