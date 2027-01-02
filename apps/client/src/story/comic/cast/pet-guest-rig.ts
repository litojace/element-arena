/**
 * A villager drawn in a comic: a pet's painted parts (pets/pet-paint.ts),
 * moved by the pets' own animator (pets/pet-rig.ts), one image each.
 */
import type Phaser from "phaser";
import {
  PET_SKIN_BY_ID,
  type PetColors,
  type PetSkin,
} from "../../../../../../packages/shared/src/pets";
import type { AnimationState } from "../../../animation/controller";
import { turnAbout } from "../../../animation/turn-about";
import { addCanvasTexture } from "../../../canvas-texture";
import { PET_VIEWS, type PetView } from "../../../pets/pet-art";
import {
  PET_PAINT_RES,
  paintPetViewParts,
  type PetPart,
  type PetParts,
} from "../../../pets/pet-paint";
import {
  IDENTITY,
  PET_TRICK_SECONDS,
  PetAnimator,
  decompose,
  mul,
  partsInOrder,
  type Mat,
  type PetBone,
  type PetTrick,
} from "../../../pets/pet-rig";
import type { PoseOrder } from "../comic-actors";
import { VIEW, viewsToPaint } from "./pet-views";
import { drawAtShare } from "../../../animation/shrunk-texture";
import { canvasOf } from "../scenery/picture-canvas";
import { loadPictures } from "../scenery/pictures";
import type { Carried } from "./carried";
import { closedEyes, type Closed } from "./closed-eyes";
import {
  footShade,
  footShadeImage,
  fourLegs,
  layFootShade,
} from "./foot-shades";
import type { GlassesPlace } from "./sunglasses";
import {
  FIGURE_MIDDLE,
  tiltOf,
  type ComicRig,
  type RigMaker,
  type RigPart,
} from "./guest";
import {
  STANDING,
  leanOnFeet,
  petStance,
  sitDown,
  waveOnItsFeet,
} from "./pet-stance";
import { TriggeredMove } from "./triggered-move";

/** Px an art unit is painted at, unless its comic asks for more: a villager
 *  stands small in most panels. */
const PAINT = PET_PAINT_RES[2];
/** The art's feet: the middle of its 100 units, 92 down. */
const FEET = { x: 50, y: 92 };
/** How far (art units) and how slowly one in a bubble bobs. */
const ADRIFT = { by: 2.6, ms: 2800 };
/** How far (radians) and how slowly it paddles there, each foot in its turn. */
const PADDLE = { by: 0.2, ms: 1700 };
const FEET_IN_TURN = ["footL", "legBR", "legBL", "footR"] as const;
/** How far its rim light reaches past it, art units: over and to the right. */
const RIM = { x: 1.1, y: -1.5 };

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
  /** Each view's eyes, closed: made the first time it sleeps or smiles. */
  private readonly lids = {
    asleep: new Map<GuestPart, Phaser.GameObjects.Image>(),
    smiling: new Map<GuestPart, Phaser.GameObjects.Image>(),
  } satisfies Record<Closed, unknown>;
  /** Each part again in the rim's one color, behind them all. */
  private readonly rims = new Map<GuestPart, Phaser.GameObjects.Image>();
  /** The shade under each foot of one on four legs (foot-shades.ts). */
  private readonly shades: Phaser.GameObjects.Image[] = [];
  /** What its textures are named by: its look and what it carries. */
  private readonly look: string;
  private readonly root: Phaser.GameObjects.Container;
  private readonly anim: PetAnimator;
  private readonly species: PetSkin["species"];
  private readonly move = new TriggeredMove();
  private readonly mats: Partial<Record<PetBone, Mat>> = {};
  /** Where the whole of it lies, as last placed. */
  private base: Mat = IDENTITY;
  private readonly order: GuestPart[] = [];
  private last = 0;
  lift = 0;
  /** Why its eyes are closed now, if they are. */
  private closed?: Closed;
  /** In a bubble: it bobs, its feet on nothing. */
  private readonly floats: boolean;
  private heldSince = 0;
  private lastHeld: AnimationState = "idle";

  constructor(
    private readonly scene: Phaser.Scene,
    depth: number,
    skin: PetSkin,
    private readonly painted: GuestParts,
    private readonly carries: readonly Carried[],
    res: number,
    rim?: string,
  ) {
    this.anim = new PetAnimator(skin);
    this.species = skin.species;
    this.floats = carries.some((c) => !c.on);
    this.root = scene.add.container(0, 0).setDepth(depth);
    // (Two villagers of one look may carry different things.)
    this.look = [skin.id, res, ...carries.map((c) => c.picture)].join("+");
    for (const view of PET_VIEWS)
      painted[view].forEach((part, i) => {
        const name = `${view}-${i}-${part.layer}`;
        this.images.set(part, this.image(part, name));
        if (rim)
          this.rims.set(part, this.image(inOneColor(part, rim), `${name}-rim`));
      });
    const legs = Math.max(...PET_VIEWS.map((v) => fourLegs(painted[v]).length));
    for (let i = 0; i < legs; i++) this.shades.push(footShadeImage(scene));
    this.root.add(this.shades);
  }
  /** A part's image, its texture made once however many panels show it. */
  private image(part: GuestPart, name: string) {
    const { textures, add } = this.scene;
    const key = `comic-pet-${this.look}-${name}`;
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
  /** What shows of a part: itself, or for eyes that are closed, their lids. */
  private shown(part: GuestPart) {
    const { closed } = this;
    if (!closed || part.layer !== "eyes") return this.images.get(part)!;
    const made = this.lids[closed];
    let lids = made.get(part);
    if (!lids) {
      lids = this.image(
        closedEyes(part, closed),
        `${this.anim.view}-${closed}`,
      );
      made.set(part, lids);
    }
    return lids;
  }
  trigger(state: AnimationState, now: number, ms: number) {
    this.move.play(state, now, ms);
  }
  render(
    {
      order,
      held,
      speed,
      mood,
      ms,
      asleep = false,
      lids = 1,
      aloft = 0,
      lean = 0,
    }: Parameters<ComicRig["render"]>[0],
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
    const { move, k, seconds: played } = this.move.at(now, held);
    const trick = TRICKS[move] ?? null;
    // A held wave or cheer goes round again; a triggered one plays once.
    const goesOn = move === held;
    const seconds = goesOn ? (now - this.heldSince) / 1000 : played;
    const p = !trick
      ? 0
      : goesOn
        ? (seconds / PET_TRICK_SECONDS[trick]) % 1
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
    if (trick === "cheer" && seconds >= PET_TRICK_SECONDS.cheer)
      waveOnItsFeet(this.anim.pose, this.species, p);
    if (held === "sit" && !this.floats) sitDown(this.anim.pose, this.species);
    this.closed = asleep ? "asleep" : mood === "happy" ? "smiling" : undefined;
    const { eyes } = this.anim.pose;
    eyes.sy = this.closed ? 1 : Math.min(eyes.sy, Math.max(0.1, lids));
    // (The art looks left: its nose goes down as the head turns back.)
    if (order.nod) this.anim.pose.head.r -= (order.nod * Math.PI) / 180;
    if (this.floats)
      FEET_IN_TURN.forEach((foot, i) => {
        const turn = now / PADDLE.ms + i / FEET_IN_TURN.length;
        this.anim.pose[foot].r += PADDLE.by * Math.sin(turn * Math.PI * 2);
      });
    for (const { on, held } of this.carries)
      if (on && held) Object.assign(this.anim.pose[on], held);
    // A still stands on the ground as it does the trick: the panel stands
    // the figure by it, and one measured in the air would come down as far
    // under its spot when it lands (23 Dec: Coral waved off the boardwalk).
    const pose =
      trick && ms !== undefined
        ? petStance(this.species, trick, seconds, p)
        : STANDING;
    const tilt = tiltOf(order);
    this.place(pose, tilt, (lean * Math.PI) / 180);
    this.shadeFeet(order.onFloor ? aloft : Infinity);
    this.lift = pose.lift;
    const adrift = this.floats
      ? ADRIFT.by * Math.sin((now / ADRIFT.ms) * Math.PI * 2)
      : 0;
    this.root
      .setPosition(x, y + adrift * scale)
      .setScale(scale)
      .setAlpha(alpha);
    if (tilt)
      turnAbout(this.root, { x, y }, { x, y: y - FIGURE_MIDDLE * scale }, tilt);
  }
  /** Each part by its joint's matrix, back to front (as pet-follow.ts). */
  private place(
    pose: { lift: number; tilt: number; sx: number; sy: number },
    tilt: number,
    lean: number,
  ) {
    // Lit from over it whichever way up it is.
    const rimX = RIM.x * Math.cos(tilt) + RIM.y * Math.sin(tilt),
      rimY = RIM.y * Math.cos(tilt) - RIM.x * Math.sin(tilt);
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
    for (const images of [this.images, this.rims, ...Object.values(this.lids)])
      for (const image of images.values()) image.setVisible(false);
    this.base = base;
    // (Over its feet's shades; the rim's copies lie under every part.)
    const parts = this.painted[this.anim.view];
    // (The art is mirrored as it faces right; `lean` is the reader's.)
    const leans = leanOnFeet(parts, lean * Math.sign(this.anim.face));
    let index = this.shades.length;
    for (const image of this.rims.values()) this.root.moveTo(image, index++);
    for (const part of partsInOrder(parts, this.anim, this.order)) {
      const bone = part.loose ? undefined : mats[part.layer];
      const unit = part.w / part.image.width;
      const under = leans ? mul(base, leans(part.layer)) : base;
      const d = decompose(
        mul(bone ? mul(under, bone) : under, partMatrix(part, unit)),
      );
      const image = this.shown(part);
      const { shown } = this.anim.pose[part.layer];
      image
        .setVisible(true)
        .setAlpha(shown)
        .setPosition(d.x, d.y)
        .setRotation(d.rotation)
        .setScale(d.sx, d.sy);
      this.root.moveTo(image, index++);
      this.rims
        .get(part)
        ?.setVisible(true)
        .setAlpha(shown)
        .setPosition(d.x + rimX, d.y + rimY)
        .setRotation(d.rotation)
        .setScale(d.sx, d.sy);
    }
  }
  /** The shade under each foot, `aloft` over the ground (Infinity: none). */
  private shadeFeet(aloft: number) {
    const legs = fourLegs(this.painted[this.anim.view]);
    this.shades.forEach((image, i) => {
      const leg = legs[i];
      const bone = leg && this.mats[leg.layer];
      if (!leg || this.floats) {
        image.setVisible(false);
        return;
      }
      const now = bone ? mul(this.base, bone) : this.base;
      layFootShade(image, footShade(leg, now, FEET.y, aloft));
      this.root.moveTo(image, i);
    });
  }
  /** (None from behind: a villager seen so wears none yet.) */
  glassesOn(): readonly GlassesPlace[] {
    const { view, face } = this.anim;
    const part = this.painted[view].find((p) => p.layer === "eyes");
    const front = this.painted.front.find((p) => p.layer === "eyes");
    const image = part && this.shown(part);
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

/** The same part filled with one color: its shape, for the rim light. */
function inOneColor(part: GuestPart, color: string): GuestPart {
  const image = document.createElement("canvas");
  image.width = part.image.width;
  image.height = part.image.height;
  const g = image.getContext("2d");
  if (!g)
    throw new Error(`pet-guest-rig: no 2D context for ${part.layer}'s rim`);
  g.drawImage(part.image, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, image.width, image.height);
  return { ...part, image };
}

/** `parts` with what the villager carries over them, in each view. */
async function withCarried(
  parts: PetParts,
  carries: readonly Carried[],
): Promise<GuestParts> {
  if (!carries.length) return parts;
  const pictures = await loadPictures(carries.map((c) => c.picture));
  const carried = (view: PetView, inGrip: boolean): GuestPart[] =>
    carries.flatMap(({ picture, on, at, turn, gripped = false }) => {
      if (gripped !== inGrip) return [];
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
    ...carried(view, true),
    ...parts[view].filter((p) => holding.has(p.layer)),
    ...carried(view, false),
  ];
  return Object.fromEntries(
    PET_VIEWS.map((view) => [view, ordered(view)]),
  ) as GuestParts;
}

/**
 * Paint a look's parts, in its own colours but for `colors`, and load what
 * it carries, then make villagers of it. Only the views the poses `seen`
 * need are painted (all, if none are named): each is a picture of its own,
 * and most villagers never turn round. `rim`: villagers.ts.
 */
export async function preparePet(
  skinId: string,
  {
    carries = [],
    colors,
    seen,
    rest,
    rim,
    sharp = PAINT,
  }: {
    carries?: readonly Carried[];
    colors?: Partial<PetColors>;
    seen?: readonly PoseOrder[];
    rest?: () => Promise<void>;
    rim?: string;
    /** Px an art unit it fills at its biggest (Guest.prepare). */
    sharp?: number;
  } = {},
): Promise<RigMaker> {
  const own = PET_SKIN_BY_ID[skinId];
  if (!own) throw new Error(`pet-guest-rig: no pet look "${skinId}"`);
  // (Other colours are another look: its textures go by its id.)
  const skin: PetSkin = colors
    ? {
        ...own,
        id: [own.id, ...Object.values(colors)].join("-"),
        colors: { ...own.colors, ...colors },
      }
    : own;
  const views = seen ? viewsToPaint(seen) : PET_VIEWS;
  const res = Math.max(PAINT, sharp);
  const parts = await paintPetViewParts(skin, views, res, rest);
  if (!parts)
    throw new Error(
      `pet-guest-rig: ${skinId} didn't paint (${[...views].join(", ")})`,
    );
  const all = await withCarried(parts, carries);
  return (scene, depth) =>
    new PetGuest(scene, depth, skin, all, carries, res, rim);
}
