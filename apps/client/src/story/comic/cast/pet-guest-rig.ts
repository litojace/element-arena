/**
 * A villager drawn in a comic: a pet's painted parts (pets/pet-paint.ts),
 * moved by the pets' own animator (pets/pet-rig.ts), one image each.
 */
import type Phaser from "phaser";
import {
  PET_SKIN_BY_ID,
  type PetSkin,
} from "../../../../../../packages/shared/src/pets";
import type { AnimationState } from "../../../animation/controller";
import { turnAbout } from "../../../animation/turn-about";
import { addCanvasTexture } from "../../../canvas-texture";
import { PET_VIEWS, type PetView } from "../../../pets/pet-art";
import {
  PET_PAINT_RES,
  paintPetParts,
  type PetPart,
  type PetParts,
} from "../../../pets/pet-paint";
import {
  PET_TRICK_SECONDS,
  PetAnimator,
  decompose,
  mul,
  partsInOrder,
  trickPose,
  type Mat,
  type PetBone,
  type PetTrick,
} from "../../../pets/pet-rig";
import type { PoseOrder } from "../comic-actors";
import { drawAtShare } from "../../../animation/shrunk-texture";
import { closedEyes } from "./closed-eyes";
import type { GlassesPlace } from "./sunglasses";
import {
  FIGURE_MIDDLE,
  tiltOf,
  type ComicRig,
  type RigMaker,
  type RigPart,
} from "./guest";
import { TriggeredMove } from "./triggered-move";

/** Px an art unit is painted at: a villager stands small in its panel. */
const PAINT = PET_PAINT_RES[2];
/** The art's feet: the middle of its 100 units, 92 down. */
const FEET = { x: 50, y: 92 };
/** How far shut its eyes are when a panel says so (a hum, a smile). */
const SHUT = 0.12;

const VIEW: Record<PoseOrder["facing"], { view: PetView; flip: boolean }> = {
  down: { view: "front", flip: false },
  up: { view: "back", flip: false },
  // The art faces left.
  left: { view: "side", flip: false },
  right: { view: "side", flip: true },
};
/** The trick a champion's move is for a pet. */
const TRICKS: Partial<Record<AnimationState, PetTrick>> = {
  // (A pet's cheer is its hello: arms up, one waving.)
  wave: "cheer",
  victory: "dance",
  jump: "hop",
};

class PetGuest implements ComicRig {
  readonly parts: RigPart[] = [];
  private readonly images = new Map<PetPart, Phaser.GameObjects.Image>();
  private readonly root: Phaser.GameObjects.Container;
  private readonly anim: PetAnimator;
  private readonly move = new TriggeredMove();
  private readonly mats: Partial<Record<PetBone, Mat>> = {};
  private readonly order: PetPart[] = [];
  /** Each view's eyes, closed: made for the first panel it sleeps in. */
  private readonly lids = new Map<PetPart, Phaser.GameObjects.Image>();
  private last = 0;
  private heldSince = 0;
  private lastHeld: AnimationState = "idle";

  constructor(
    private readonly scene: Phaser.Scene,
    depth: number,
    private readonly skin: PetSkin,
    private readonly painted: PetParts,
  ) {
    this.anim = new PetAnimator(skin);
    this.root = scene.add.container(0, 0).setDepth(depth);
    for (const view of PET_VIEWS)
      for (const part of painted[view])
        this.images.set(part, this.image(part, `${view}-${part.layer}`));
  }
  /** A part's image, its texture made once however many panels show it. */
  private image(part: PetPart, name: string) {
    const { textures, add } = this.scene;
    const key = `comic-pet-${this.skin.id}-${name}`;
    const { image: full } = part;
    if (!textures.exists(key)) addCanvasTexture(textures, key, full);
    const image = add.image(0, 0, key).setOrigin(0, 0);
    this.root.add(image);
    this.parts.push({
      key,
      painted: full.width / part.w,
      setShare: (share) =>
        drawAtShare(
          textures.get(key),
          { image: full, width: full.width, height: full.height },
          share,
        ),
    });
    return image;
  }
  /** What shows of a part: itself, or for a sleeper's eyes, their lids. */
  private shown(part: PetPart, asleep: boolean) {
    if (!asleep || part.layer !== "eyes") return this.images.get(part)!;
    let lids = this.lids.get(part);
    if (!lids) {
      lids = this.image(closedEyes(part), `${this.anim.view}-asleep`);
      this.lids.set(part, lids);
    }
    return lids;
  }
  trigger(state: AnimationState, now: number, ms: number) {
    this.move.play(state, now, ms);
  }
  render(
    { order, held, speed, mood }: Parameters<ComicRig["render"]>[0],
    x: number,
    y: number,
    now: number,
    scale: number,
    alpha: number,
  ) {
    const { view, flip } = VIEW[order.facing];
    const first = !this.last;
    const dt = first ? 0 : Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (first) this.anim.reset(flip, view);
    if (held !== this.lastHeld) {
      this.lastHeld = held;
      this.heldSince = now;
    }
    const { move, k } = this.move.at(now, held);
    const trick = TRICKS[move] ?? null;
    // A held wave or cheer goes round again; a triggered one plays once.
    const p = !trick
      ? 0
      : move === held
        ? ((now - this.heldSince) / 1000 / PET_TRICK_SECONDS[trick]) % 1
        : k;
    this.anim.step({
      dt,
      t: now / 1000,
      speed: speed / 100,
      flip,
      airborne: false,
      trick,
      trickP: p,
      view,
      look: 0,
    });
    if (order.asleep) this.anim.pose.eyes.sy = 1;
    else if (mood === "happy") this.anim.pose.eyes.sy = SHUT;
    const pose = trick
      ? trickPose(trick, p, now / 1000)
      : { lift: 0, tilt: 0, sx: 1, sy: 1 };
    this.place(pose, !!order.asleep);
    this.root.setPosition(x, y).setScale(scale).setAlpha(alpha);
    const tilt = tiltOf(order);
    if (tilt)
      turnAbout(this.root, { x, y }, { x, y: y - FIGURE_MIDDLE * scale }, tilt);
  }
  /** Each part by its joint's matrix, back to front (as pet-follow.ts). */
  private place(
    pose: { lift: number; tilt: number; sx: number; sy: number },
    asleep: boolean,
  ) {
    const c = Math.cos(pose.tilt),
      s = Math.sin(pose.tilt),
      ax = this.anim.face * pose.sx,
      ay = pose.sy;
    const base: Mat = [
      c * ax,
      s * ax,
      -s * ay,
      c * ay,
      -(c * ax * FEET.x - s * ay * FEET.y),
      -pose.lift - (s * ax * FEET.x + c * ay * FEET.y),
    ];
    const mats = this.anim.matrices(this.mats);
    for (const images of [this.images, this.lids])
      for (const image of images.values()) image.setVisible(false);
    let index = 0;
    for (const part of partsInOrder(
      this.painted[this.anim.view],
      this.anim,
      this.order,
    )) {
      const bone = mats[part.layer];
      const unit = part.w / part.image.width;
      const d = decompose(
        mul(bone ? mul(base, bone) : base, [unit, 0, 0, unit, part.x, part.y]),
      );
      const image = this.shown(part, asleep);
      image
        .setVisible(true)
        .setPosition(d.x, d.y)
        .setRotation(d.rotation)
        .setScale(d.sx, d.sy);
      this.root.moveTo(image, index++);
    }
  }
  /** (Its art faces left, and is turned over with its joints.) */
  /** (None from behind: a villager seen so wears none yet.) */
  glassesOn(): readonly GlassesPlace[] {
    const { view, face } = this.anim;
    const part = this.painted[view].find((p) => p.layer === "eyes");
    const front = this.painted.front.find((p) => p.layer === "eyes");
    const image = part && this.images.get(part);
    if (!image || !front) return [];
    // From the picture's corner to its middle, as it is turned and squashed.
    const c = Math.cos(image.rotation),
      s = Math.sin(image.rotation),
      dx = (image.scaleX * part.image.width) / 2,
      dy = (image.scaleY * part.image.height) / 2;
    return [
      {
        over: image,
        x: image.x + c * dx - s * dy,
        y: image.y + s * dx + c * dy,
        rotation: face < 0 ? image.rotation - Math.PI : image.rotation,
        width: front.w,
        flip: face < 0,
      },
    ];
  }
  destroy() {
    this.root.destroy(true);
  }
}

/** Paint a look's parts, then make villagers of it. */
export async function preparePet(skinId: string): Promise<RigMaker> {
  const skin = PET_SKIN_BY_ID[skinId];
  if (!skin) throw new Error(`pet-guest-rig: no pet look "${skinId}"`);
  const parts = await paintPetParts(skin, PAINT);
  if (!parts) throw new Error(`pet-guest-rig: ${skinId} didn't paint`);
  return (scene, depth) => new PetGuest(scene, depth, skin, parts);
}
