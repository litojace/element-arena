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
import { canvasOf } from "../scenery/picture-canvas";
import { loadPictures } from "../scenery/pictures";
import type { Carried } from "./carried";
import type { ComicRig, RigMaker, RigPart } from "./guest";
import { TriggeredMove } from "./triggered-move";

/** Px an art unit is painted at: a villager stands small in its panel. */
const PAINT = PET_PAINT_RES[2];
/** The art's feet: the middle of its 100 units, 92 down. */
const FEET = { x: 50, y: 92 };
/** How far (art units) and how slowly one in a bubble bobs. */
const ADRIFT = { by: 2.6, ms: 2800 };
/** How far (radians) and how slowly it paddles there, each foot in its turn. */
const PADDLE = { by: 0.2, ms: 1700 };
const FEET_IN_TURN = ["footL", "legBR", "legBL", "footR"] as const;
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

/** A pet's part, or something it carries: `loose`, on no part of it. */
type GuestPart = PetPart & { loose?: boolean; turn?: number };
type GuestParts = Record<PetView, GuestPart[]>;

class PetGuest implements ComicRig {
  readonly parts: RigPart[] = [];
  private readonly images = new Map<GuestPart, Phaser.GameObjects.Image>();
  private readonly root: Phaser.GameObjects.Container;
  private readonly anim: PetAnimator;
  private readonly move = new TriggeredMove();
  private readonly mats: Partial<Record<PetBone, Mat>> = {};
  private readonly order: GuestPart[] = [];
  private last = 0;
  /** In a bubble: it bobs, its feet on nothing. */
  private readonly floats: boolean;
  private heldSince = 0;
  private lastHeld: AnimationState = "idle";

  constructor(
    scene: Phaser.Scene,
    depth: number,
    skin: PetSkin,
    private readonly painted: GuestParts,
    private readonly carries: readonly Carried[],
  ) {
    this.anim = new PetAnimator(skin);
    this.floats = carries.some((c) => !c.on);
    this.root = scene.add.container(0, 0).setDepth(depth);
    // (Two villagers of one look may carry different things.)
    const look = [skin.id, ...carries.map((c) => c.picture)].join("+");
    for (const view of PET_VIEWS)
      painted[view].forEach((part, i) => {
        const key = `comic-pet-${look}-${view}-${i}-${part.layer}`;
        if (!scene.textures.exists(key))
          addCanvasTexture(scene.textures, key, part.image);
        const image = scene.add.image(0, 0, key).setOrigin(0, 0);
        this.root.add(image);
        this.images.set(part, image);
        const { image: full } = part;
        this.parts.push({
          key,
          painted: full.width / part.w,
          setShare: (share) =>
            drawAtShare(
              scene.textures.get(key),
              { image: full, width: full.width, height: full.height },
              share,
            ),
        });
      });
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
    if (mood === "happy") this.anim.pose.eyes.sy = SHUT;
    if (this.floats)
      FEET_IN_TURN.forEach((foot, i) => {
        const turn = now / PADDLE.ms + i / FEET_IN_TURN.length;
        this.anim.pose[foot].r += PADDLE.by * Math.sin(turn * Math.PI * 2);
      });
    for (const { on, held } of this.carries)
      if (on && held) Object.assign(this.anim.pose[on], held);
    const pose = trick
      ? trickPose(trick, p, now / 1000)
      : { lift: 0, tilt: 0, sx: 1, sy: 1 };
    this.place(pose);
    const adrift = this.floats
      ? ADRIFT.by * Math.sin((now / ADRIFT.ms) * Math.PI * 2)
      : 0;
    this.root
      .setPosition(x, y + adrift * scale)
      .setScale(scale)
      .setAlpha(alpha);
  }
  /** Each part by its joint's matrix, back to front (as pet-follow.ts). */
  private place(pose: { lift: number; tilt: number; sx: number; sy: number }) {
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
    for (const image of this.images.values()) image.setVisible(false);
    let index = 0;
    for (const part of partsInOrder(
      this.painted[this.anim.view],
      this.anim,
      this.order,
    )) {
      const bone = part.loose ? undefined : mats[part.layer];
      const unit = part.w / part.image.width;
      const d = decompose(
        mul(bone ? mul(base, bone) : base, partMatrix(part, unit)),
      );
      const image = this.images.get(part)!;
      image
        .setVisible(true)
        .setPosition(d.x, d.y)
        .setRotation(d.rotation)
        .setScale(d.sx, d.sy);
      this.root.moveTo(image, index++);
    }
  }
  destroy() {
    this.root.destroy(true);
  }
}

/** Where a part's picture lies on its joint, `unit` art units a pixel. */
function partMatrix({ x, y, w, h, turn = 0 }: GuestPart, unit: number): Mat {
  if (!turn) return [unit, 0, 0, unit, x, y];
  const c = Math.cos(turn),
    s = Math.sin(turn);
  return [
    c * unit,
    s * unit,
    -s * unit,
    c * unit,
    x + w / 2 - (c * w - s * h) / 2,
    y + h / 2 - (s * w + c * h) / 2,
  ];
}

/** `parts` with what the villager carries over them, in each view. */
async function withCarried(
  parts: PetParts,
  carries: readonly Carried[],
): Promise<GuestParts> {
  if (!carries.length) return parts;
  const pictures = await loadPictures(carries.map((c) => c.picture));
  const carried = (view: PetView): GuestPart[] =>
    carries.flatMap(({ picture, on, at, turn }) => {
      const source = pictures.get(picture);
      const box = at[view];
      if (!source || !box) return [];
      const image = canvasOf(source);
      return {
        layer: on ?? "accTop",
        loose: !on,
        turn,
        image,
        ...box,
        h: (box.w * image.height) / image.width,
      };
    });
  // The flipper that holds something up is in front of the body, too.
  const holding = new Set(carries.flatMap((c) => (c.held && c.on) ?? []));
  const ordered = (view: PetView): GuestPart[] => [
    ...parts[view].filter((p) => !holding.has(p.layer)),
    ...parts[view].filter((p) => holding.has(p.layer)),
    ...carried(view),
  ];
  return Object.fromEntries(
    PET_VIEWS.map((view) => [view, ordered(view)]),
  ) as GuestParts;
}

/** Paint a look's parts and load what it carries, then make villagers of it. */
export async function preparePet(
  skinId: string,
  carries: readonly Carried[] = [],
): Promise<RigMaker> {
  const skin = PET_SKIN_BY_ID[skinId];
  if (!skin) throw new Error(`pet-guest-rig: no pet look "${skinId}"`);
  const parts = await paintPetParts(skin, PAINT);
  if (!parts) throw new Error(`pet-guest-rig: ${skinId} didn't paint`);
  const all = await withCarried(parts, carries);
  return (scene, depth) => new PetGuest(scene, depth, skin, all, carries);
}
