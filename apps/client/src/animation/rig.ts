import {
  actBody,
  actEars,
  actHead,
  leanOf,
  squeezed,
  type Arm,
} from "./acting";
import { BentArms, type ArmsNow } from "./bent-arms";
import { battleCurves } from "../battle-curves";
import {
  groundHeight,
  WORLD_ART,
} from "../../../../packages/shared/src/world-art";
import {
  profilePartOrder,
  profileEmissionPoint,
  PROFILE_HEAD_WIDTH,
  PROFILE_FACE_PARTS,
  REAR_ARMS_MIRRORED,
} from "../creature-profile";
import { seenPoint, type PartViews } from "./part-point";
import { drawElementGlyph } from "../element-effects";
import type Phaser from "phaser";
import { turnAbout, type Point } from "./turn-about";
import type { SceneLayers } from "../stage-scene/scene-canvas";
import type { PlayedLook } from "../shop-preview-layout";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { beatenMove } from "./beaten-move";
import { calmEnding, endingAt, type Waver } from "./calm-ending";
import { expressionFor, squashFor } from "./expression";
import {
  ENTRANCES,
  MAX_TURN,
  MIN_WIDTH,
  SETTLED,
  VICTORIES,
  ease,
  keepHeadRigid,
  type MoveAccent,
  type MoveStage,
} from "./champion-moves";
import { plainWave } from "./plain-wave";
import { fainting, stillAloft } from "./fainting";
import { Hover, HOVER_LIFT, hoverBob } from "./hover";
import {
  FAR_SOLE,
  floorUnder,
  groundHolds,
  layTail,
  type Stance,
} from "./on-ground";
import { bendLike, bendPicture, bentAside } from "./bent-picture";
import { TailCharge } from "./tail-charge";
import { bendOf, tailLean } from "./tail-bend";
import { tailShade } from "./tail-shade";
import { ownSway, tailTurn } from "./tail-act";
import { beatNow, tailBeat, tailSway } from "./tail-sway";
import { AuralynxFloat } from "./auralynx-float";
import {
  clothTucked,
  floatOf,
  rising,
  backpieceUp,
  seatPose,
  sinking,
} from "./champion-sits";
import { seatedKey } from "./seat-cloth";
import { SeatedLegs } from "./seated-legs";
import { HuggingArms } from "./hugging-arms";
import {
  AnimationController,
  facing,
  type AnimationPose,
  type AnimationState,
  type Facing,
} from "./controller";
import { CastLightImages } from "./cast-light-images";
import { mirroredArt } from "./mirrored-art";
import { emptyArt } from "./empty-art";
import {
  loadRigTextures,
  showCopy,
  showTexture,
  sizeByResolution,
  turnLike,
} from "./rig-textures";
import {
  BACK_WEAPON_LAYER,
  type BackWeapon,
} from "../champion-redesign/back-weapon";
import {
  DrawnWeapon,
  moveUnder,
  pointedFrom,
  weaponInImage,
} from "./drawn-weapon";
import { HeldMallet } from "./held-mallet";
import { huggingArm } from "./hugged-pose";
import { HuggedThing } from "./hugged-thing";
import { drawnOnCanvas, RigRings } from "./rig-rings";
import {
  headKey,
  moodKey,
  huggedArt,
  raisedArt,
  wornLayers,
  hungOverTail,
  onlyRaised,
  holdsUp,
  earsOverHat,
  putAwayKey,
  raisedKey,
  partsFor,
  HEAD_TOP_ART,
  rigAnchorsFor,
  rigKey,
  rigAssets,
  rigPoint,
  skinOfSuffix,
  skinSuffix,
  lumeLayers,
  artOrigins,
  type LumeKind,
  type Part,
  type RigAsset,
} from "./assets";
import {
  frontPartOrder,
  HOVERING,
  paletteFor,
  type SkinLook,
} from "../creature-design";
import { chinOverScarf, raisedOverTorso } from "../art/creature-part-order";
import { fadeWhole } from "./whole-fade";
import { rigGroundDrop } from "../ground";
import {
  castingHand,
  castingHands,
  handAt,
  handLights,
  lightOver,
  midpoint,
} from "../champion-redesign/cast-light";
import {
  isLateral,
  redesignOf,
  type Redesign,
} from "../champion-redesign/registry";
import { closeLids } from "./closed-lids";
import { FaceChange } from "./face-change";
import { isStoryMood, type ToldFace } from "../art/story-faces";
import { headBack } from "../skins/head-seat";
import {
  settleTail,
  standAlone,
  foldWings,
  holdInHat,
  keepLow,
  lieOnShoulder,
  meetRestingPaw,
  reachLimbs,
  strikeOutOf,
  type RaisedArms,
  rootCrest,
  sewOn,
  nudgeFlap,
  swingLimbs,
} from "../champion-redesign/rig-limbs";
import { ownScene } from "../skins/own-scene";
import { hexToNumber, moveColor, wornArt } from "../skins/skin-art";
import { trailBack } from "../skins/trail-back";
import { Walk } from "./walk";
import { gaitOf, legOf, placeLeg } from "./walk-legs";
import { RIG_TIER } from "./rig-depth";
import { TwinOrder } from "./twin-order";
import {
  drawAnyParticle,
  stepParticle,
  drawSkinFx,
  type FxContext,
  type FxShape,
} from "../skins/skin-fx";
import { approach, eased } from "./presence-fade";
import { drawTunnelMound } from "./tunnel-mound";
import { StillMoment, type MomentAsked } from "./still-moment";
import {
  stillPiece,
  type PieceSlot,
  type StillWearer,
} from "../skins/still-piece";
import { stillSkinPiece } from "../skins/still-skin-piece";
import {
  restOffFace,
  runUp,
  STILL_AT_MS,
  type Chance,
} from "../skins/still-skin";
import { faceOf, type Box } from "../skins/face-guard";
import { strokeGroundRing } from "../skins/fx-ground";
import { SIGNATURE_VICTORIES } from "../skins/signature";
import { riseThenThin } from "./fade-curves";
import {
  drawCollectionEntrance,
  drawCollectionVictory,
  entranceLift,
  hasOwnFinale,
  playCollectionEntrance,
  victoryLift,
  victoryPlate,
} from "../skins/collection-fx";

/** Skinned texture sets already requested, per scene (loaded on first sight). */
const requested = new WeakMap<Phaser.Scene, Map<string, string[]>>();

/**
 * Follow-through: these parts hang on damped springs, so they trail behind
 * when the fighter moves and wobble when it lands or gets hit. `drag` is how
 * far (radians per px/s) they lean against the motion.
 */
interface Spring {
  drag: number;
  stiff: number;
  damp: number;
}
const SPRINGS: Partial<Record<Part, Spring>> = {
  tail: { drag: 1 / 420, stiff: 70, damp: 9 },
  ears: { drag: 1 / 1100, stiff: 160, damp: 14 },
  flame: { drag: 1 / 650, stiff: 110, damp: 10 },
  scarf: { drag: 1 / 520, stiff: 90, damp: 10 },
  wings: { drag: 1 / 1600, stiff: 120, damp: 12 },
};
/** Duskveil's lantern swings like a pendulum. */
const LANTERN: Spring = { drag: 1 / 240, stiff: 32, damp: 3.2 };
/** Rig pixels from the root (body pivot) down to the feet. */
const FEET = WORLD_ART.fighterFeet;
/** How far ahead of the chest's middle a shoulder goes along with an arm held
 *  out side on (rig units). */
const SHOULDER_GOES = 7;
/** How far the arms turn down to hang, side on, radians (armsLow). */
const ARM_HANGS = 1.1;
/**
 * How far above its layer's pivot (assets.ts, "flame") a champion's crest
 * grows from its head, art units: where a story comic bends it.
 */
const CREST_ROOT: Partial<Record<CharacterId, number>> = {
  // (creature-design.ts: its sprout's stem starts at 100, 52.)
  pangrove: 13,
};

/** How much lower Duskveil's wisps circle while it is beaten, rig units. */
const BEATEN_WISP_DROP = 9;
/** When a held move is back on the ground (AnimationPose.landed), seconds. */
const TOUCHDOWN = [1.9, 2.4] as const;
/** The states whose feet are its own to walk with (walk.ts); in an attack too. */
const ON_FEET: ReadonlySet<AnimationState> = new Set([
  "idle",
  "blink",
  "walk",
  "run",
  "hurt",
]);
const LEGS = ["legL", "legR"] as const;
/** How far the arms swing against the legs, and how far the body leans into
 *  its way (radians): at a walk, and so much more at a full run. */
const ARMS_SWING = { walk: 0.2, more: 0.14 };
const LEANS = { walk: 0.06, more: 0.04 };
/** How far it leans to the foe as it backs away (radians). */
const GUARDED = 0.13;
/** How much of the body's rise the head doesn't go along with. */
const HEAD_STAYS = 0.4;
/**
 * Near-paw props that stand upright from the paw, above the shoulder:
 * Astrabun's mallet (and each skin's re-forged mallet or wand). The prop is
 * painted on the arm, so raising that arm overhead turns it upside down onto
 * the body. Greetings and victories hold that arm (armR, before the side
 * mirror) near the angle where the prop stands up (radians; front and back
 * views, and side views, where it rests over the shoulder), within `swing`;
 * the free paw does the big moves.
 */
export const UPRIGHT_PROP_ARM: Partial<
  Record<
    CharacterId,
    { front: number; side: number; swing: number; sideSwing?: number }
  >
> = {
  // (Measured by sweeping the arm, 28 Nov 2026. The owner: "the mallet arm
  // can't move, it looks paralysed". Seen from the front or back the mallet
  // clears the body from held high beside the head (-0.55) to swung out
  // level (1.15); side on it sits behind the back, clear from over the
  // shoulder (0.45) down to the ground behind (-1.25). So the arm swings
  // freely in that range; `front` and `side` are its middle.)
  astrabun: { front: 0.3, side: -0.4, swing: 0.85 },
  // Tidefin's blade is painted on the near paw too. Seen from the front it
  // clears the body only while that arm turns outward (about -0.4 to 1.6
  // rad): turned inward, the blade lies across the chest (owner, 28 Nov
  // 2026: "it looks like it stabs its own body"). Side on, the blade is
  // edge-on and the arm swings freely.
  tidefin: { front: 0.6, side: 0, swing: 1, sideSwing: 2.6 },
};
/** The range of the paw that holds a prop, here and on the Plaza. None for a
 *  design that wears its weapon on its back: both its paws are free. */
export function propArmOf(id: CharacterId, design?: Redesign) {
  if (design?.backWeapon) return undefined;
  return design?.propArm ?? UPRIGHT_PROP_ARM[id];
}
const MAX_PARTICLES = 48;

type ParticleShape = FxShape;
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: number;
  shape: ParticleShape;
  spin?: number;
  behind?: boolean;
  /** Part of an entrance's burst: kept while the rig is full. */
  held?: boolean;
}

/**
 * Add a particle to a rig's list; when it is full, the oldest one that
 * isn't part of an entrance's burst (`held`) makes room. An entrance's
 * burst may fill the whole rig, so until 4 Dec 2026 the next spark or puff
 * a skin gave off dropped its first particles (owner, 4 Dec). While only a burst's particles are
 * left, a new one waits for room instead.
 */
export function addParticle<T extends { held?: boolean }>(
  list: T[],
  p: T,
  max = MAX_PARTICLES,
) {
  if (list.length >= max) {
    const i = list.findIndex((q) => !q.held);
    if (i >= 0) list.splice(i, 1);
    else if (p.held) list.shift();
    else return;
  }
  list.push(p);
}

/** Where a layer drawn in world coordinates stands. */
const WORLD: Point = { x: 0, y: 0 };

/** When a fighter blinks next: every three to seven seconds. */
const nextBlink = (now: number) => now + 3000 + Math.random() * 4000;
/** In a comic, its own blink waits this long after the eyes were shut for
 *  another reason: two in a row look like a flutter. */
const BLINKS_APART = 1500;
/** When one just come on screen first tilts its head. */
const firstTilt = (now: number) => now + 4000 + Math.random() * 3000;
/** Carries a part with the torso as it leans and breathes; `still` leaves the
 *  breath out. */
function rideOn(
  body: Phaser.GameObjects.Image,
  part: Phaser.GameObjects.Image,
  still = false,
) {
  const cos = Math.cos(body.rotation),
    sin = Math.sin(body.rotation),
    dx = ((part.x - body.x) * (still ? 0.5 : body.scaleX)) / 0.5,
    dy = ((part.y - body.y) * (still ? 0.5 : body.scaleY)) / 0.5;
  part.setPosition(body.x + dx * cos - dy * sin, body.y + dx * sin + dy * cos);
  part.rotation += body.rotation;
}

/** A fighter not drawn for this long comes on screen anew. */
const UNSEEN_MS = 1000;

export class FighterRig {
  readonly controller = new AnimationController();
  readonly root: Phaser.GameObjects.Container;
  /** How much of its name and bar its skin's scene lets show this frame. */
  plateSeen = 1;
  /** How large its skin's own scene is drawn (FxContext.sceneSize). */
  sceneSize = 1;
  /** How long the fight has been on, seconds. */
  private fightingFor = 0;
  /** Keeps each wash and light right over its part. */
  private readonly twins: TwinOrder;
  /** What it sits on, where its scene has them. */
  private readonly seatedLegs: SeatedLegs;
  private readonly tailCharge: TailCharge;
  private readonly huggingArms: HuggingArms;
  private readonly bentArms: BentArms;
  private images = new Map<Part, Phaser.GameObjects.Image>();
  private effects: Phaser.GameObjects.Graphics;
  private dir: Facing = "down";
  /** The head hangs or has fallen: its chin lies over the scarf
   *  (chinOverScarf). */
  private chinOver = false;
  private previousRotations = new Map<Part, number>();
  /** Its arms were turned over in the last frame (REAR_ARMS_MIRRORED). */
  private armsTurnedOver = false;
  private carriedRotation = 0;
  /** How far a part is turned past its pose: a raised arm to start from its
   *  resting paw, one that hangs (armsLow), a flap its tail nudged, what a
   *  story comic leans or bends (headLean, crest). The next frame carries on
   *  from the pose alone, or the turn would add up. */
  private met = new Map<Part, number>();
  private lastRender = 0;
  private blinkAt = 0;
  private blinkUntil = 0;
  private readonly walk: Walk;
  /** Spring state (angle, angular velocity) per follow-through part. */
  private springs = new Map<Part, { a: number; v: number }>();
  /** The turn of the flap over its tail's root (nudgeFlap). */
  private flapTurn = 0;
  private particles: Particle[] = [];
  /** AnimationPose.noSparks, of the pose it draws. */
  private noSparks = false;
  private lastX = NaN;
  /** How far it had gone in depth (AnimationPose.treads). */
  private trod = 0;
  private lastY = NaN;
  private velocityX = 0;
  private velocityY = 0;
  private lastState: AnimationState = "idle";
  /** How high what it stands on is this frame (rig units): Rockslide's pile,
   *  a winners' podium. */
  private pile = 0;
  /** How far into Rockslide Flex it was in the last frame. */
  private pileT = 0;
  /** Drawn under the fighter. */
  private under: Phaser.GameObjects.Graphics;
  /**
   * A Mythical's ring pictures and the layers over them, on a stage (drawn
   * on a 2D canvas: rig-rings.ts). A fight draws its rings live.
   */
  private rings?: RigRings;
  /** How far what it stands on raises it this frame (world px): its name goes
   *  up with it. */
  get propped() {
    return this.pile * this.baseY;
  }
  /** Its long cloth is tucked away under it: it sits (seat-cloth.ts). */
  private tucked = false;
  /** How far down it was when it last sat, and when that was (`now`). */
  private seat = { depth: 0, at: 0, inAir: false };
  /** A back halo in front of the fighter, under its pet (rig-depth.ts). */
  private halo: Phaser.GameObjects.Graphics;
  private readonly hover: Hover;
  /** This frame's steady hover lift, rig units, its bob left out. */
  private restLift = 0;
  /** Where its tail's own beat starts (tail-sway.ts). */
  private beat?: number;
  /** How high Auralynx is over its hover. */
  private readonly float = new AuralynxFloat();
  /** How far off the ground its move has it this frame, rig units, a
   *  floating champion's steady hover left out. */
  lift = 0;
  /** How far aside its move has it this frame, rig units. */
  aside = 0;
  /**
   * On the results' stage a move that goes aside takes the ground under it
   * along: here the skin's effects, floor rings among them, and the caller's
   * shadow and aura (by `aside`). Elsewhere they stay where it stands. A
   * scene stands still everywhere (FxContext.standX).
   */
  groundFollows = false;
  private lastProgress = 0;
  /** The champion's own move last frame, and how far into it (seconds). */
  private moveState: AnimationState = "idle";
  private moveT = 0;
  /** The scale the caller asked for (view zoom, giants); squash multiplies it. */
  private baseX = 1;
  private baseY = 1;
  private setX = NaN;
  private setY = NaN;
  private tiltAt = 0;
  private tiltUntil = 0;
  private tiltSide = 1;
  /** Texture suffix of the Shop skin being shown ("" = the champion's own). */
  private suffix = "";
  /** The state skin effects last saw (to fire one-off bursts once). */
  private fxState: AnimationState = "idle";
  /** A twin of each part drawn in one flat colour over it (pose.wash). */
  private readonly washes = new Map<
    Phaser.GameObjects.Image,
    Phaser.GameObjects.Image
  >();
  /** The weapon on its back, which its paw takes for a strike. */
  private weapon = new DrawnWeapon();
  /** The mallet in its paw, put away while a move swings a bigger one. */
  private mallet: HeldMallet;
  /** What a costume has it hug, where that has an up. */
  private hugged: HuggedThing;
  /** The change from one of a story comic's faces to the next. */
  private readonly faceChange = new FaceChange();
  /** Light layers over glowing costume pieces, by texture key. */
  private glows?: Map<string, Phaser.GameObjects.Image>;
  /** Auralynx's ring keeps its phase when its speed or the scene clock changes. */
  private auraRingAngle = 0;
  /** The cast glyph's and the ultimate-ready ring's presence (0..1): they
   *  ease in and out rather than popping (presence-fade.ts). */
  private castLit = 0;
  /** Reduce motion: the Entrance or Victory, still, fading in and out. */
  private moment: StillMoment;
  /** The victory its skin brings, still, apart from the one it wears. */
  private skinMoment: StillMoment;
  /** Reduce motion this frame: nothing new is shed... */
  private still = false;
  /** ...but by a skin, while its own effects run up to the moment held: by
   *  this chance, which has no luck in it (runUp). */
  private runningUp?: Chance;
  private shedding = false;
  /** What the skin shed, held still, by look and facing (heldSparks). */
  private held = new Map<string, Particle[]>();
  /** Which of them it holds now. */
  /** Its face at the moment held, which they keep off (restOffFace). */
  private heldFace?: Box;
  /** Where its head is as it holds still, for a piece round it. */
  private heldWearer?: StillWearer;
  private castRadius = 6;
  /** The soft light at a redesigned champion's hand as it casts. */
  private castLight?: CastLightImages;
  private ultLit = 0;
  /** Height/width of the ground plane skin rings lie on. The fitting room's
   * floor is flatter than the arena's, so its preview sets its own. */
  groundFlat: number = WORLD_ART.groundY;
  /**
   * The edges of the canvas this rig draws on, in its world (the Lobby's
   * stage, shop-preview.ts): particles fade out as they near them instead
   * of being sliced at the edge (owner, 5 Dec: "lẹm"). Unset in a match,
   * where the court has room.
   */
  fadeBounds?: { x0: number; y0: number; x1: number; y1: number };
  /**
   * Where the entrance or victory it wears, and the one its skin brings
   * (skins/own-scene.ts), are drawn, on a stage that plays it
   * on a canvas of its own (scene-canvas.ts), and that canvas's edges, for
   * the entrance's burst (`held`). Unset elsewhere: the rig's own layers.
   */
  worn?: SceneLayers & { bounds: NonNullable<FighterRig["fadeBounds"]> };
  /** Rig units from the feet line down to this champion's ground (ground.ts):
   * where its shadow and aura lie, so its floor effects (skin rings, the
   * ultimate-ready ring, entrance and victory floors) lie there too. */
  private get drop() {
    return rigGroundDrop(this.character);
  }
  /** The given layers by key, and the suffix of their look. */
  private layers = new Map<string, RigAsset>();
  private layersSuffix = "";
  private readonly layerKeys: Partial<
    Record<Facing, Partial<Record<Part, string>>>
  > = {};
  private raised: RaisedArms = { armL: false, armR: false };
  /** The parts with nothing to draw as they are shown now. */
  private readonly empty = new Set<Part>();
  /**
   * `assets` may be a Shop skin's set (its keys end in the skin's suffix):
   * the rig then starts in it, and the battle needn't load the champion's
   * own look for a fighter who never shows it. A part's joint is the same
   * in every look; a costume's wider crop moves only its texture's origin,
   * which the images take from the texture (sizeByResolution).
   */
  constructor(
    private scene: Phaser.Scene,
    readonly character: CharacterId,
    assets: RigAsset[],
  ) {
    this.walk = new Walk(gaitOf(character));
    const body = rigKey(character, "down", "body");
    this.layersSuffix = this.suffix =
      assets
        .find((a) => a.key.startsWith(body) && !a.key.includes("~lume-"))
        ?.key.slice(body.length) ?? "";
    for (const a of assets) this.layers.set(a.key, a);
    this.root = scene.add.container(0, 0);
    fadeWhole(scene, this.root);
    this.twins = new TwinOrder(this.root);
    this.effects = battleCurves(scene.add.graphics());
    this.under = battleCurves(scene.add.graphics());
    if (redesignOf(character))
      this.castLight = new CastLightImages(
        scene,
        this.skillColor(skinOfSuffix(this.suffix)),
      );
    this.halo = battleCurves(scene.add.graphics());
    if (drawnOnCanvas(scene)) this.rings = new RigRings(scene);
    this.moment = new StillMoment(scene);
    this.skinMoment = new StillMoment(scene);
    this.setDepth(2);
    for (const part of partsFor(character)) {
      const asset = this.layer("down", part)!;
      const image = sizeByResolution(
        scene.add.image(asset.x, asset.y, asset.key),
      )
        .setOrigin(asset.originX, asset.originY)
        .setScale(0.5);
      this.images.set(part, image);
      this.root.add(image);
      if (this.isEmpty("down", part)) this.empty.add(part);
    }
    this.hugged = new HuggedThing(scene, this.twins);
    this.seatedLegs = new SeatedLegs(scene, this.twins);
    this.tailCharge = new TailCharge(scene, this.twins);
    this.hover = new Hover(character);
    this.huggingArms = new HuggingArms(scene, this.twins);
    this.bentArms = new BentArms(scene, this.twins);
    this.mallet = new HeldMallet(scene, this.images.get("armR")!, this.twins);
    this.blinkAt = nextBlink(scene.time.now);
    this.tiltAt = firstTilt(scene.time.now);
  }
  /** The layer of a part in a facing, from the set the rig was given. */
  /**
   * The screen height of a point on the head (art height `art`) at rest: the
   * head on its anchor, without the frame's bob, tilt, squash or offsets,
   * from the champion's own art; a floating champion at its hover height.
   */
  private headPointAtRest(dir: Facing, y: number, art: number) {
    let [ax, ay] = [100, art];
    if (dir !== "down")
      [ax, ay] = profileEmissionPoint(this.character, dir, "head", ax, ay);
    const asset = this.layer(dir, "head")!;
    const rest = rigAnchorsFor(this.character, dir).headY;
    const point = rest + rigPoint("head", ax, ay).y - asset.y;
    return y + (point - this.restLift) * this.baseY;
  }
  /** Give each arm of a redesigned champion the drawing for its angle. */
  private showArms(dir: Facing, raised: RaisedArms) {
    const was = this.raised;
    this.raised = raised;
    if (was.armL !== raised.armL || was.armR !== raised.armR) this.stack(dir);
    for (const arm of ["armL", "armR"] as const) {
      const image = this.images.get(arm)!;
      const own = rigKey(this.character, dir, arm, this.suffix);
      const art = raised[arm] ? this.raisedArt(dir, arm) : undefined;
      if (!art && this.empty.has(arm)) continue;
      const lent = art ? undefined : this.lentFor(own);
      const key = art?.key ?? lent?.key ?? own;
      const flipX = !!(art?.flipX || lent);
      const shown = image.texture.key;
      if ((shown === key || shown === putAwayKey(key)) && image.flipX === flipX)
        continue;
      const origin =
        art?.origin ??
        (lent
          ? ([lent.originX, lent.originY] as const)
          : (artOrigins.get(key) ?? ([image.originX, image.originY] as const)));
      showTexture(image, key, origin, flipX);
    }
  }
  /** A part turned further, over its own easing: the next frame eases on from
   *  where it was without it. */
  private meets(part: Part, by: number) {
    this.met.set(part, (this.met.get(part) ?? 0) + by);
  }
  /** The turn its pose gave a part that was drawn at `shown`: that alone is
   *  carried on from, not what the frame put on top of it. */
  private posedTurn(part: Part, shown: number) {
    const turn = shown - (part === "body" ? 0 : this.carriedRotation),
      over = this.armsTurnedOver && (part === "armL" || part === "armR");
    return (over ? -turn : turn) - (this.met.get(part) ?? 0);
  }
  /** What its bent arms are made from (bent-arms.ts). */
  private armsNow(
    dir: Facing,
    { acting, reach, offer }: Pick<AnimationPose, "acting" | "reach" | "offer">,
    posed: ArmsNow["posed"],
  ): ArmsNow {
    const asDrawn = (arm: Arm) => {
      const own = rigKey(this.character, dir, arm, this.suffix),
        lent = this.lentFor(own),
        origin = lent
          ? ([lent.originX, lent.originY] as const)
          : artOrigins.get(own)!;
      return { key: lent?.key ?? own, flipX: !!lent, origin };
    };
    return {
      id: this.character,
      dir,
      skin: skinOfSuffix(this.suffix),
      posed,
      carried: this.carriedRotation + (acting ? leanOf(acting, dir) : 0),
      shoulder: (arm) => this.layer(dir, arm)!,
      resting: asDrawn,
      raised: (arm) => this.raisedArt(dir, arm),
      holds: (arm) =>
        this.holdsUp(dir, arm) ||
        // What it hugs is a picture apart, and would stay behind.
        huggedArt.has(rigKey(this.character, dir, arm, this.suffix)) ||
        this.empty.has(arm) ||
        // A pose holds it out to something: that is its own business.
        !!(arm === "armR" ? reach : offer) ||
        (arm === "armR" && this.propHold() !== undefined),
    };
  }
  /** From the front, whether its own things leave only its paw on the reader's
   *  left to act with (a comic's: its body then leans that way too). */
  leadsLeft() {
    const posed = (part: "armL" | "armR" | "body") => this.images.get(part)!;
    return this.bentArms.leadsLeft(
      this.armsNow(
        "down",
        {},
        {
          armL: posed("armL"),
          armR: posed("armR"),
          body: posed("body"),
        },
      ),
    );
  }
  /** What a costume has it hug, upright in its paw. */
  private showHugged(dir: Facing) {
    const arm = huggingArm(dir),
      image = arm && this.images.get(arm),
      leans = this.carriedRotation;
    if (!arm || !image) return this.hugged.hide();
    this.hugged.show(
      huggedArt.get(rigKey(this.character, dir, arm, this.suffix)),
      image,
      {
        raised: this.raised[arm],
        turn: image.rotation - leans - (this.met.get(arm) ?? 0),
      },
      leans,
    );
  }
  /** Every picture it shows: its parts, and what it hugs apart from its arm. */
  private get pictures(): Iterable<
    readonly [Part | undefined, Phaser.GameObjects.Image]
  > {
    const { pictures } = this.hugged;
    return pictures.length
      ? [...this.images, ...pictures.map((p) => [undefined, p] as const)]
      : this.images;
  }
  /** Which arms have a raised drawing in this view, as this look wears them. */
  private raisedDrawn(dir: Facing): RaisedArms {
    const has = (arm: "armL" | "armR") => {
      const art = this.raisedArt(dir, arm);
      return !!art && this.scene.textures.exists(art.key);
    };
    return { armL: has("armL"), armR: has("armR") };
  }
  /** Whether a layer carries a piece of a costume on a redesigned champion. */
  private wears(dir: Facing, part: Part) {
    return (
      !!redesignOf(this.character) &&
      wornLayers.has(rigKey(this.character, dir, part, this.suffix))
    );
  }
  /** Whether this paw holds a costume's thing up, as this look wears it. */
  private holdsUp(dir: Facing, arm: "armL" | "armR") {
    return holdsUp.has(rigKey(this.character, dir, arm, this.suffix));
  }
  /** What it waves with: an arm that holds nothing up, better one that is
   *  drawn raised; its wings, if it has no arms. */
  private wavesWith(dir: Facing): Waver {
    if (this.empty.has("armL") && this.empty.has("armR"))
      return { part: "wings" };
    const drawn = this.raisedDrawn(dir),
      free = (["armR", "armL"] as const).filter(
        (arm) =>
          !(arm === "armR" && this.propHold() !== undefined) &&
          !this.holdsUp(dir, arm),
      );
    const redesign = redesignOf(this.character);
    return {
      part: free.find((arm) => drawn[arm]) ?? free[0] ?? "armR",
      beats: !!redesign && !redesign.armReach,
    };
  }
  /** How long the victory scene lasts that it wears or its skin brings (s). */
  private sceneSeconds({ look, skin }: AnimationPose) {
    const worn = look?.victory;
    return (
      (worn ? SIGNATURE_VICTORIES[worn] : ownScene("victory", skin?.skin, worn))
        ?.length ?? 0
    );
  }
  private raisedArt(dir: Facing, arm: "armL" | "armR") {
    return raisedArt.get(raisedKey(this.character, dir, arm, this.suffix));
  }
  private layer(dir: Facing, part: Part) {
    const key = this.layerKey(dir, part);
    return this.layers.get(key) ?? mirroredArt.get(key) ?? emptyArt.get(key);
  }
  /** Its key, written once: a fight asks for every part in every frame. */
  private layerKey(dir: Facing, part: Part) {
    const keys = (this.layerKeys[dir] ??= {});
    return (keys[part] ??= rigKey(
      this.character,
      dir,
      part,
      this.layersSuffix,
    ));
  }
  /** Whether this look puts nothing on a layer in a view (empty-art.ts). */
  private isEmpty(dir: Facing, part: Part) {
    return emptyArt.has(rigKey(this.character, dir, part, this.suffix));
  }
  /** The picture a view borrows for a part it has none of its own for. */
  private lentFor(own: string) {
    return this.scene.textures.exists(own) ? undefined : mirroredArt.get(own);
  }
  /** Show a part as this look draws it in a view, or as that view borrows it. */
  private show(image: Phaser.GameObjects.Image, dir: Facing, part: Part) {
    const own = rigKey(this.character, dir, part, this.suffix);
    if (emptyArt.has(own)) {
      this.empty.add(part);
      return;
    }
    this.empty.delete(part);
    const lent = this.lentFor(own);
    // The worn texture's own pivot: a costume's crop can be wider.
    const { originX, originY } = lent ?? image,
      origin = lent ? undefined : artOrigins.get(own);
    showTexture(image, lent?.key ?? own, origin ?? [originX, originY], !!lent);
  }
  /** Whether its shoulder layer is the torso's own strap or stone again. */
  private strapAgain(dir: Facing) {
    return (
      this.images.has("shoulder") &&
      onlyRaised.has(rigKey(this.character, dir, "shoulder", this.suffix))
    );
  }
  /** That layer, while neither arm is raised. */
  private unneeded(dir: Facing, part: Part) {
    const { armL, armR } = this.raised;
    return part === "shoulder" && !armL && !armR && this.strapAgain(dir);
  }
  /** A face's eyes, and the head with its mouth. */
  private showFace(
    dir: Facing,
    { mood, gaze }: ToldFace,
    { eyes, head }: Record<"eyes" | "head", Phaser.GameObjects.Image>,
  ) {
    const has = (key: string) => this.scene.textures.exists(key);
    const looking = moodKey(this.character, dir, mood, this.suffix, gaze),
      // (Eyes that are closed, or crossed, have no other way to look.)
      eyesKey = has(looking)
        ? looking
        : moodKey(this.character, dir, mood, this.suffix);
    if (eyes.texture.key !== eyesKey && has(eyesKey)) eyes.setTexture(eyesKey);
    const face = headKey(this.character, dir, mood, this.suffix);
    if (has(face)) {
      if (head.texture.key === face) return;
      // (The head before may be another view's, mirrored.)
      head.setFlipX(false);
      head.setTexture(face);
    } else {
      const lent = mirroredArt.get(face);
      if (lent && head.texture.key !== lent.key) this.show(head, dir, "head");
    }
  }
  /** The color of its moves: its element's, or a costume's own. */
  private skillColor(skin: string | undefined) {
    return moveColor(this.character, skin ? { skin } : undefined);
  }
  /** Its parts from back to front; a weapon in the paw lies under that arm. */
  private stack(dir: Facing) {
    const upright =
        dir === "down"
          ? frontPartOrder(this.character)
          : profilePartOrder(dir, this.character),
      // From behind the neck's back is the nearer, however the head hangs.
      atRest = this.chinOver && dir !== "up" ? chinOverScarf(upright) : upright,
      order = (
        dir === "left" || dir === "right"
          ? atRest
          : raisedOverTorso(atRest, this.raised, (part) => part, dir, {
              skin: skinOfSuffix(this.suffix),
              strapAgain: this.strapAgain(dir),
            })
      ).filter((part) => this.images.has(part));
    if (this.weapon.inPaw) moveUnder(order, BACK_WEAPON_LAYER, "armR");
    order.forEach((part, index) =>
      this.root.moveTo(this.images.get(part)!, index),
    );
  }
  /** A part's picture, just rendered: a comic lays sunglasses over the eyes. */
  picture(part: Part) {
    return this.images.get(part);
  }
  trigger(
    state: AnimationState,
    now: number,
    duration = 300,
    eventId?: number,
  ) {
    return this.controller.trigger(state, now, duration, eventId);
  }
  setVisible(visible: boolean) {
    this.root.setVisible(visible);
    this.effects.setVisible(visible);
    this.under.setVisible(visible);
    this.castLight?.setVisible(visible);
    this.halo.setVisible(visible);
    this.rings?.setVisible(visible);
    this.moment.setVisible(visible);
    this.skinMoment.setVisible(visible);
  }
  /**
   * The layer drawn over the fighter (world coordinates), cleared at the
   * start of each render: draw on it after render() to pass in front. It
   * is the end of the frame's drawing, over a Mythic ring's picture.
   */
  get front() {
    return this.rings?.top("over") ?? this.effects;
  }
  /** The layer just under the fighter, cleared like `front`. */
  get behind() {
    return this.rings?.top("under") ?? this.under;
  }
  /** Sort the fighter (with its effects and ground layer) among other objects. */
  setDepth(depth: number) {
    this.under.setDepth(depth + RIG_TIER.under);
    this.castLight?.setDepth(depth);
    this.root.setDepth(depth);
    this.halo.setDepth(depth + RIG_TIER.halo);
    this.effects.setDepth(depth + RIG_TIER.front);
    this.rings?.setDepths({
      under: depth + RIG_TIER.under,
      halo: depth + RIG_TIER.halo,
      over: depth + RIG_TIER.front,
    });
    this.moment.setDepth(depth);
    this.skinMoment.setDepth(depth);
  }
  /**
   * Turn the whole fighter, just rendered, by `angle` radians about a point
   * of the world: its body and every effect layer with it (a comic's
   * sleeper lying down, a halo still round its head). After each render().
   */
  turn(pivot: Point, angle: number) {
    turnAbout(this.root, this.root, pivot, angle);
    for (const layer of [this.under, this.halo, this.effects])
      turnAbout(layer, WORLD, pivot, angle);
    this.rings?.turn(pivot, angle);
  }
  destroy() {
    this.bentArms.destroy();
    this.root.destroy(true);
    this.effects.destroy();
    this.under.destroy();
    this.castLight?.destroy();
    this.halo.destroy();
    this.rings?.destroy();
    this.moment.destroy();
    this.skinMoment.destroy();
  }
  /** Kick every spring (a landing thump, a hit). */
  private kick(amount: number) {
    for (const s of this.springs.values()) s.v += amount;
  }
  /**
   * Start over from a still stand, as the Shop's stage does when a piece is
   * pressed again: the next greeting or finale is a new one, so its burst
   * (and a skin's greeting flourish) plays from the start, with the last
   * play's particles gone. Resetting the controller alone left the rig
   * remembering the greeting it was in, and the replay came without its
   * burst.
   */
  restart() {
    this.controller.reset();
    this.fxState = "idle";
    this.lastState = "idle";
    this.particles = [];
    this.moment.clear();
    this.skinMoment.clear();
  }
  /**
   * Of what it wears, what plays now: an entrance until the last of its
   * burst is gone, a victory while it is held; and the scene of its skin's
   * own that goes with the move (scene-canvas.ts).
   */
  playing(look: PlayedLook, skin?: string): PlayedLook {
    const { state } = this.controller,
      slot = MOMENT_OF[state];
    return {
      entrance:
        state === "wave" || this.particles.some((p) => p.held)
          ? look.entrance
          : undefined,
      victory: state === "victory" ? look.victory : undefined,
      own: slot && ownScene(slot, skin, look[slot]),
    };
  }
  private emit(p: Omit<Particle, "age">) {
    if (this.noSparks) return;
    if (this.still && !this.shedding) return;
    addParticle(this.particles, { ...p, age: 0 }, MAX_PARTICLES);
  }
  /** Spawn on average `rate` particles a second. */
  private chance(rate: number, dt: number) {
    return this.runningUp?.(rate, dt) ?? Math.random() < rate * dt;
  }
  /** How far down it sits now: sinking, seated, or getting up again. */
  private seatDepth(sits: boolean, t: number, now: number, reduced: boolean) {
    if (sits) {
      this.seat.depth = reduced ? 1 : sinking(t);
      this.seat.at = now;
    }
    const { depth, at } = this.seat;
    if (sits || !depth) return depth;
    const left = reduced ? 0 : rising(depth, (now - at) / 1000);
    if (!left) this.seat.depth = 0;
    return left;
  }
  /** Draw the body with its long cloth under it, or hanging again. */
  private tuckCloth(seated: boolean) {
    const body = this.images.get("body")!;
    const own = rigKey(this.character, this.dir, "body", this.suffix);
    const lent = this.lentFor(own);
    const copy = seatedKey(lent?.key ?? own);
    const key = seated && this.scene.textures.exists(copy) ? copy : own;
    if (body.texture.key !== key) {
      if (key === own) this.show(body, this.dir, "body");
      else showCopy(body, key, !!lent);
    }
    this.tucked = seated;
  }
  /**
   * Show a Shop skin (or the champion's own look). Skinned textures load the
   * first time they are needed; until then the fighter keeps its own look.
   */
  wear(look: SkinLook | null | undefined) {
    const suffix = skinSuffix(this.character, look);
    if (suffix === this.suffix) return;
    const probe = rigKey(this.character, "down", "body", suffix);
    let asked = requested.get(this.scene);
    const pending = asked?.get(suffix);
    // The body can finish before arms, accessories or expression textures.
    // Keep the current form until the entire requested set is ready.
    if (
      !this.scene.textures.exists(probe) ||
      pending?.some((key) => !this.scene.textures.exists(key))
    ) {
      if (!asked) requested.set(this.scene, (asked = new Map()));
      if (!asked.has(suffix)) {
        const assets = rigAssets(this.character, look ?? null);
        asked.set(
          suffix,
          assets.map((a) => a.key),
        );
        loadRigTextures(this.scene, assets);
        if (!this.scene.load.isLoading()) this.scene.load.start();
      }
      return;
    }
    this.suffix = suffix;
    this.castLight?.prepare(this.skillColor(skinOfSuffix(this.suffix)));
    for (const [part, image] of this.images) this.show(image, this.dir, part);
  }
  /** Its body over the floor as it was last drawn. */
  private stance?: Stance;
  /** How far past its rim, `rim` from its middle, its shadow goes on under its
   *  tail (rig units), as it was last drawn, from the front. */
  tailShade(rim: number) {
    const tail = this.images.get("tail");
    return tail && this.stance ? tailShade({ ...this.stance, tail }, rim) : 0;
  }
  /**
   * Pose and draw the fighter standing at (x, y), its feet line's origin.
   * `groundY` is the screen y of its ground point (its shadow's centre)
   * where the caller lifts `y` off it (a jump or glide in a match): the
   * floor effects lie there (skin rings, seals, the ultimate-ready ring,
   * entrance and victory floors), pinned with the shadow and the Aura
   * while the body rises (owner, 16 Dec). Unset, it is the ground under
   * `y` (`groundPointY`).
   */
  render(
    pose: AnimationPose,
    x: number,
    y: number,
    now: number,
    alpha = 1,
    reduced = false,
    groundY?: number,
  ) {
    for (const [part, image] of this.images)
      this.previousRotations.set(part, this.posedTurn(part, image.rotation));
    this.wear(pose.skin);
    this.noSparks = !!pose.noSparks;
    const dt = this.lastRender
      ? Math.min(0.05, Math.max(0, now - this.lastRender) / 1000)
      : 0;
    const blend = this.lastRender
      ? 1 - Math.exp(-Math.max(0, now - this.lastRender) / 35)
      : 1;
    // A blink that fell due while it wasn't drawn is not owed as it shows: a
    // comic's page made ahead opened on shut eyes, every time.
    if (now - this.lastRender > UNSEEN_MS) {
      this.blinkAt = nextBlink(now);
      this.tiltAt = firstTilt(now);
    }
    this.lastRender = now;
    // The caller sets the scale before each render; keep it as the base.
    if (this.root.scaleX !== this.setX || this.root.scaleY !== this.setY) {
      this.baseX = this.root.scaleX;
      this.baseY = this.root.scaleY;
    }
    const ground = groundY ?? this.groundPointY(y);
    // Smoothed on-screen velocity drives the follow-through.
    if (dt > 0 && Number.isFinite(this.lastX)) {
      const k = 1 - Math.exp(-dt / 0.08);
      this.velocityX += ((x - this.lastX) / dt - this.velocityX) * k;
      this.velocityY += ((y - this.lastY) / dt - this.velocityY) * k;
    }
    const teleported = !(Math.hypot(x - this.lastX, y - this.lastY) <= 200);
    // Teleported (new round, respawn): no whiplash.
    if (teleported) this.velocityX = this.velocityY = 0;
    const went = teleported
      ? { dx: 0, dy: 0 }
      : {
          dx: (x - this.lastX) / this.baseX,
          dy: (y - this.lastY) / this.baseY,
        };
    this.lastX = x;
    this.lastY = y;
    if (pose.treads) went.dy = this.trod - pose.treads.gone;
    this.trod = pose.treads?.gone ?? 0;
    const speed = CHARACTERS[this.character].speed;
    const state = this.controller.update(pose, now, speed * 0.65);
    const dir = facing(pose.angle);
    const turned = dir !== this.dir,
      chinOver = state === "beaten" || state === "defeat";
    if (turned || chinOver !== this.chinOver) {
      this.dir = dir;
      this.chinOver = chinOver;
      this.stack(dir);
    }
    if (turned)
      for (const [part, image] of this.images) {
        const asset = this.layer(dir, part)!;
        this.show(image, dir, part);
        image.setPosition(asset.x, asset.y);
      }
    const rigAnchors = rigAnchorsFor(this.character, dir);
    const t = (now - this.controller.started) / 1000;
    // (It gets up from the seat it had: in the air, or on the ground.)
    if (state === "sit") this.seat.inAir = !!pose.meditates;
    const seated = this.seatDepth(state === "sit", t, now, reduced),
      { inAir } = this.seat,
      // (Its ground counts for it then.)
      onSeat = inAir ? 0 : seated;
    if (seated || this.tucked) this.tuckCloth(clothTucked(seated));
    const moving = state === "walk" || state === "run";
    const heavy =
      this.character === "terradon" || this.character === "wombolder";
    // Floating champions keep their feet tucked and glide instead of stepping.
    const floats = HOVERING.includes(this.character);
    const idle = Math.sin(now / 430);
    const progress = Math.min(
      1,
      (now - this.controller.started) /
        Math.max(1, this.controller.until - this.controller.started),
    );
    const skill = state.startsWith("skill") ? Number(state.slice(5)) : -1;
    const attack = state === "basic" || skill >= 0;
    const kit = CHARACTERS[this.character];
    const ability =
      state === "basic"
        ? kit.basic
        : skill >= 0
          ? kit.skills[skill]
          : undefined;
    const kind = ability?.kind;
    // Wind-up, strike, settle. It follows authorization; it never delays play.
    const punch = attack
      ? progress < 0.2
        ? -progress * 2
        : progress < 0.55
          ? Math.sin(((progress - 0.2) / 0.35) * Math.PI) * 1.3
          : (1 - progress) * 0.5
      : 0;
    const windup = attack && progress < 0.2 ? progress / 0.2 : 0;
    const strike =
      attack && progress >= 0.2 && progress < 0.6
        ? Math.sin(((progress - 0.2) / 0.4) * Math.PI)
        : 0;
    const aimX = Math.cos(pose.angle),
      aimY = Math.sin(pose.angle);
    const body = this.images.get("body")!,
      head = this.images.get("head")!,
      eyes = this.images.get("eyes")!,
      ears = this.images.get("ears")!,
      tail = this.images.get("tail")!,
      flame = this.images.get("flame")!,
      wings = this.images.get("wings")!,
      scarf = this.images.get("scarf")!;
    this.root.setPosition(x, y).setAlpha(alpha).setAngle(0);
    for (const [part, image] of this.images) {
      const asset = this.layer(dir, part)!;
      image
        .setPosition(asset.x, asset.y)
        .setRotation(0)
        .setScale(0.5)
        .setTint(
          state === "hurt"
            ? (pose.hurtTint ?? 0xffb4b4)
            : (pose.tint ?? 0xffffff),
        );
    }
    let [sx, sy] = reduced ? [1, 1] : squashFor(state, progress, t, pose.angle);
    if (pose.acting?.squeeze) [sx, sy] = squeezed(pose.acting.squeeze, sx, sy);
    let offsetX = 0,
      offsetY = 0;
    body.setScale(0.5, 0.5 + (reduced ? 0 : idle * 0.009));
    head.y = rigAnchors.headY + (reduced ? 0 : idle * 0.55);
    head.rotation = reduced ? 0 : idle * 0.025;
    ears.rotation = reduced ? 0 : Math.sin(now / 250) * 0.04;
    this.beat ??= tailBeat(this.character, x);
    tail.rotation =
      pose.tailHeld !== undefined
        ? tailTurn(this.character, dir, 0, pose.tailHeld)
        : reduced
          ? 0
          : tailSway(now, this.beat);
    wings.setScale(0.5 + (reduced ? 0 : Math.sin(now / 360) * 0.025), 0.5);
    const browGearSet = !!redesignOf(this.character)?.browGearSet;
    const rigidHeadwear =
      browGearSet ||
      this.character === "voltkit" ||
      this.character === "tidefin" ||
      this.character === "auralynx" ||
      this.wears(dir, "flame");
    const livingFlame = !reduced && this.character === "cindrake";
    flame.setScale(
      0.5 + (livingFlame ? Math.sin(now / 90) * 0.04 : 0),
      0.5 + (livingFlame ? Math.cos(now / 75) * 0.06 : 0),
    );
    flame.rotation = 0;
    scarf.rotation = reduced ? 0 : Math.sin(now / 200) * 0.06;
    // ---- Expression.
    // (Asleep, its everyday eyes shut: a mood's own shape wouldn't close.)
    const ending =
      pose.settles && !reduced
        ? endingAt(state, t, this.sceneSeconds(pose), pose.settles)
        : undefined;
    const mood = pose.asleep
      ? "normal"
      : (ending?.mood ?? expressionFor(dir, state, pose));
    const wanted = { mood, gaze: pose.asleep ? undefined : pose.gaze };
    if (dir === "up") this.faceChange.unseen();
    const { face, open: opens } =
      dir !== "up" && (pose.easesFace || ending)
        ? this.faceChange.at(wanted, now)
        : { face: wanted, open: 1 };
    this.showFace(dir, face, { eyes, head });
    const canBlink =
      face.mood === "normal" ||
      face.mood === "focus" ||
      face.mood === "beaten" ||
      isStoryMood(face.mood);
    const open = canBlink ? opens * (pose.lids ?? 1) : opens;
    if (pose.easesFace && (state === "blink" || open < 1))
      this.blinkAt = Math.max(this.blinkAt, now + BLINKS_APART);
    if (now >= this.blinkAt) {
      this.blinkUntil = now + 125;
      this.blinkAt = nextBlink(now);
    }
    eyes.setScale(
      0.5,
      pose.asleep || (canBlink && (state === "blink" || now < this.blinkUntil))
        ? 0.055
        : Math.max(0.055, 0.5 * open),
    );
    eyes.y = head.y - rigAnchors.eyesLift;
    const armL = this.images.get("armL")!,
      armR = this.images.get("armR")!,
      legL = this.images.get("legL")!,
      legR = this.images.get("legR")!;
    const profile = dir !== "down";
    if (this.character === "auralynx" && !profile) {
      armL.rotation = -0.35;
      armR.rotation = 0.35;
    }
    if (this.character === "tidefin" && !profile) {
      body.setScale(0.53, 0.47);
      legL.rotation = -0.18;
      legR.rotation = 0.18;
    }
    // Floating champions hover: a steady lift and a slow bob. The lift is
    // part of the head at rest too (headPointAtRest), the bob is not.
    const hovers =
      reduced || pose.landed
        ? 0
        : this.hover.share(now, {
            seated,
            out: state === "defeat" ? t : undefined,
          });
    this.restLift = hovers * HOVER_LIFT;
    let hovered = 0;
    if (hovers) {
      // (Its bob stops as it is knocked out: a fall never goes up.)
      const bobs = state === "defeat" ? this.controller.started : now;
      hovered = this.restLift + hovers * hoverBob(this.character, bobs);
      offsetY -= hovered;
    }
    const stride = reduced
      ? undefined
      : this.walk.step(dt, {
          ...went,
          every: pose.treads?.every,
          walks: pose.speed > 12,
          // (Up off its seat first: two hands on one leg would jerk it.)
          onFeet: !seated && (ON_FEET.has(state) || attack),
          stands: [this.layer(dir, "legL")!.x, this.layer(dir, "legR")!.x],
          lateral: isLateral(dir),
        });
    if (stride) {
      const { going, run, rise, arms, toX, toY } = stride,
        // Along the way it faces, or backing away from a foe.
        along = aimX * toX + aimY * toY;
      if (this.character === "auralynx") {
        // Relaxed meditation arms and tucked feet.
        armL.rotation = -0.12;
        armR.rotation = 0.12;
        legL.rotation = -0.08;
        legR.rotation = 0.08;
      } else if (this.character === "lumoth") {
        armL.rotation = -0.1 + Math.sin(now / 310) * 0.025;
        armR.rotation = 0.1 - Math.sin(now / 310) * 0.025;
        legL.rotation = -0.05;
        legR.rotation = 0.05;
      } else {
        const swing = arms * (ARMS_SWING.walk + ARMS_SWING.more * run);
        armL.rotation += swing;
        armR.rotation -= swing;
      }
      body.rotation =
        aimX *
        going *
        (along > 0
          ? along * (LEANS.walk + LEANS.more * run)
          : -along * GUARDED);
      // Cloth streams behind the walk, whichever way the face looks.
      scarf.rotation += toX * 0.16 * going;
      offsetY -= rise;
      head.y += rise * HEAD_STAYS;
    }
    // ---- Attacks: a pose for each kind of move.
    if (attack) {
      armR.rotation = -punch * 1.3;
      armL.rotation = punch * 0.7;
      head.rotation = -punch * 0.06;
      body.rotation = (dir === "left" ? -1 : 1) * punch * 0.08;
      if (
        kind === "projectile" ||
        kind === "barrage" ||
        kind === "charged" ||
        kind === "beam"
      ) {
        // Release, then recoil away from the shot.
        const recoil =
          progress > 0.25 && progress < 0.7
            ? Math.sin(((progress - 0.25) / 0.45) * Math.PI)
            : 0;
        offsetX -= aimX * recoil * 3;
        offsetY -= aimY * recoil * 2;
        if (kind === "beam" || kind === "charged") {
          armL.rotation = -0.9 - strike * 0.3;
          armR.rotation = 0.9 + strike * 0.3;
        }
      } else if (kind === "melee") {
        // Lunge into the swing.
        offsetX += aimX * Math.max(0, punch) * 6;
        offsetY += aimY * Math.max(0, punch) * 4;
        body.rotation = aimX * punch * 0.14;
        legL.rotation = -0.2 * strike;
        legR.rotation = 0.25 * strike;
      } else if (kind === "cone") {
        armL.rotation = -0.9;
        armR.rotation = 0.9;
        body.rotation = aimX * 0.1;
        flame.setScale(0.6, 0.62);
      } else if (kind === "nova") {
        // Crouch to gather, then burst up and out.
        sy *= 1 - 0.1 * windup + 0.08 * strike;
        sx *= 1 + 0.08 * windup - 0.04 * strike;
        armL.rotation = 1.4 * strike - 0.4 * windup;
        armR.rotation = -1.4 * strike + 0.4 * windup;
      } else if (kind === "zone") {
        // Arms up, then slam down and plant.
        const raise =
          progress < 0.2
            ? windup
            : progress < 0.35
              ? 1
              : Math.max(0, 1 - (progress - 0.35) / 0.15);
        armL.rotation = 2.3 * raise;
        armR.rotation = -armL.rotation;
        if (progress > 0.3 && progress < 0.55) sy *= 0.92;
      } else if (kind) {
        // Guards, buffs, rests: a braced, upright stance.
        armL.rotation = -1.0;
        armR.rotation = 1.0;
        sy *= 1 + 0.04 * strike;
      }
      if (skill === 3) {
        // Ultimates get a hover and a bigger reach.
        offsetY -= Math.sin(progress * Math.PI) * 6;
        wings.setScale(0.58, 0.5);
      }
    }
    if (attack) {
      if (this.character === "voltkit") {
        ears.rotation = punch * 0.14;
        if (skill === 2) {
          armL.rotation = 0.6;
          armR.rotation = -0.6;
          head.y += 2;
        }
        if (skill === 3) tail.rotation += punch * 0.3;
      } else if (this.character === "cindrake") {
        wings.setScale(0.55 + punch * 0.05, 0.5);
        // The crest flares on every attack.
        flame.setScale(0.5 + strike * 0.12, 0.5 + strike * 0.18);
        if (state === "basic" || skill === 0) {
          head.y -= punch * 3;
          head.rotation = punch * 0.16;
        }
        if (skill === 1) {
          armL.rotation = -1.6;
          armR.rotation = 1.6;
          wings.rotation = punch * 0.12;
        }
      } else if (this.character === "tidefin") {
        scarf.rotation = punch * 0.3;
        if (skill === 0) {
          armR.rotation = -punch * 2;
          // A redesigned one's arm reaches by itself (reachLimbs): with its
          // shoulder moved too, it came off the body.
          if (!redesignOf(this.character)) armR.x += punch * 4;
        }
        if (skill === 1) legR.rotation = punch * 0.9;
        if (skill === 3) {
          armL.rotation = Math.sin(progress * 22) * 1.4;
          armR.rotation = -armL.rotation;
        }
      } else if (this.character === "auralynx") {
        // A redesigned champion's arms reach by themselves (reachLimbs,
        // strikeOutOf): moving a shoulder too would take it off the body, and
        // paws brought together would pull it back from the target.
        const reaches = !!redesignOf(this.character);
        if (state === "basic") {
          legR.rotation = punch * 0.8;
          if (!reaches) armR.x += punch * 5;
        }
        if ((skill === 0 || skill === 3) && !reaches) {
          armL.x += 5;
          armR.x -= 5;
        }
      } else if (this.character === "mystowl") {
        // The third eye pulses as it gathers power.
        flame.setScale(0.5 + windup * 0.15 + strike * 0.08);
      } else if (this.character === "terradon" && strike > 0.6) {
        offsetX += (Math.random() - 0.5) * 2;
      }
    }
    // ---- Signature idles.
    if (this.character === "auralynx") {
      if (!reduced) {
        const celebrating =
          state === "victory" &&
          t < 2.2 &&
          pose.look?.victory !== "rockslide-flex";
        const speed = celebrating
          ? 6
          : pose.charging || attack
            ? 1 / 0.42
            : 1 / 1.4;
        this.auraRingAngle = (this.auraRingAngle + dt * speed) % (Math.PI * 2);
      }
      wings.rotation = this.auraRingAngle;
    }
    if (!reduced) {
      if (this.character === "auralynx") {
        const { meditates, rest, lift } = this.float.step(now, {
          idle: !pose.landed && state === "idle" ? t : undefined,
          gathers: pose.charging || (attack && skill === 3) ? t : undefined,
          faints: state === "defeat",
        });
        this.restLift += rest;
        offsetY -= lift;
        // Its limbs fold for it; an attack poses them itself.
        if (meditates && !attack) {
          const folds = (limb: Phaser.GameObjects.Image, turn: number) =>
            (limb.rotation += (turn - limb.rotation) * meditates);
          folds(legL, 0.5);
          folds(legR, -0.5);
          folds(armL, -0.6);
          folds(armR, 0.6);
        }
      }
      if (this.character === "lumoth")
        // Moth wings flutter, faster while moving.
        wings.setScale(
          0.5 + Math.sin(now / (moving ? 45 : 140)) * 0.04,
          0.5 + Math.sin(now / (moving ? 45 : 140)) * 0.015,
        );
      if (this.character === "terradon") {
        if (!moving) body.setScale(0.5 + idle * 0.015, 0.5 + idle * 0.02);
        // The sapling sways.
        flame.rotation = Math.sin(now / 300) * 0.09;
      }
      if (this.character === "tidefin")
        // Gill fronds ripple.
        ears.setScale(
          0.5 + Math.sin(now / 170) * 0.02,
          0.5 + Math.sin(now / 170 + 1.2) * 0.03,
        );
      if (this.character === "duskveil")
        // Robe tatters ripple.
        body.setScale(0.5 + Math.sin(now / 180) * 0.012, 0.5);
      if (this.character === "glacelle") {
        // Wing-flaps paddle the water; snow crystals drift round.
        armL.rotation += Math.sin(now / 220) * 0.16;
        armR.rotation -= Math.sin(now / 220) * 0.16;
        wings.rotation = Math.sin(now / 900) * 0.08;
      }
      if (this.character === "shadopus" && !moving) {
        // Tentacles never quite keep still.
        armL.rotation = Math.sin(now / 260) * 0.12;
        armR.rotation = -Math.sin(now / 290) * 0.12;
        legL.rotation = Math.sin(now / 330) * 0.06;
        legR.rotation = -Math.sin(now / 310) * 0.06;
      }
      if (this.character === "sunbara")
        // The yuzu rocks as if floating in a hot spring.
        flame.rotation = Math.sin(now / 520) * 0.06;
      if (this.character === "halcyra" || this.character === "astrabun")
        // A crest that ruffles; long ears that twitch.
        ears.rotation +=
          Math.sin(now / (this.character === "astrabun" ? 160 : 210)) * 0.03;
      if (this.character === "voltkit" && state === "dash")
        // Glider membranes spread mid-dash.
        wings.setScale(0.64, 0.56);
      if (this.character === "mystowl" && state === "idle") {
        // An owlish head tilt now and then.
        if (now >= this.tiltAt) {
          this.tiltUntil = now + 900;
          this.tiltAt = now + 4500 + Math.random() * 4000;
          this.tiltSide = Math.random() < 0.5 ? -1 : 1;
        }
        if (now < this.tiltUntil)
          head.rotation +=
            this.tiltSide *
            0.26 *
            Math.sin(((this.tiltUntil - now) / 900) * Math.PI);
      }
      if (pose.charging && this.character === "auralynx")
        body.setTint(0xffddff);
    }
    // ---- Movement and reactions.
    if (state === "dash") {
      armL.rotation = -0.9;
      armR.rotation = 0.9;
      legL.rotation = 0.6;
      legR.rotation = -0.6;
      scarf.rotation = 0.25;
      body.rotation = aimX * 0.15;
    }
    if (state === "jump") {
      armL.rotation = -1.1;
      armR.rotation = 1.1;
      legL.rotation = 0.7;
      legR.rotation = -0.7;
    }
    if (state === "land") {
      legL.rotation = -0.3;
      legR.rotation = 0.3;
      head.y += 3 * (1 - progress);
    }
    if (state === "hurt") {
      offsetX -= aimX * Math.sin(progress * Math.PI) * 5;
      armL.rotation = 0.5;
      armR.rotation = -0.5;
      head.rotation = -0.12;
    }
    if (state === "defeat") {
      const faint = fainting(t);
      body.rotation = faint * 0.75;
      head.rotation = faint * 0.7;
      head.y += faint * 14;
      armL.rotation = 0.8;
      armR.rotation = -0.7;
      this.root.setAlpha(alpha * 0.65);
    }
    // ---- Entrances (the round's greeting) and victories, one for each
    // champion (champion-moves.ts). An equipped Victory reward that brings
    // its own action (Rockslide Flex) replaces the champion's victory move.
    const played =
      state === "wave"
        ? pose.noEffects
          ? plainWave
          : ENTRANCES[this.character]
        : state === "victory" && pose.look?.victory !== "rockslide-flex"
          ? VICTORIES[this.character]
          : state === "beaten"
            ? beatenMove
            : undefined;
    const ownMove = ending
      ? calmEnding(played, ending, this.wavesWith(dir))
      : played;
    const accents: [MoveAccent, number][] = [];
    if (ownMove || seated) {
      const at = reduced ? SETTLED : t;
      const before =
        this.moveState === state && this.moveT <= at ? this.moveT : -1;
      // Where a flier has landed, a move that ends in the air comes down.
      const [from, to] = TOUCHDOWN,
        aloft = pose.landed ? 1 - ease(at, from, to) : 1;
      const stage: MoveStage = {
        t: at,
        calm: reduced,
        facing: dir,
        side: dir === "left" ? -1 : 1,
        p: {
          head,
          body,
          armL,
          armR,
          legL,
          legR,
          tail,
          wings,
          flame,
          ears,
          scarf,
        },
        move: (dx, dy) => {
          offsetX += dx;
          offsetY += Math.min(0, dy) * aloft + Math.max(0, dy);
        },
        squash: (x, y) => {
          sx *= x;
          sy *= y;
        },
        spin: (angle) => {
          this.root.rotation += angle;
        },
        mood: (wanted) => {
          if (dir === "up") return;
          const key = moodKey(this.character, dir, wanted, this.suffix);
          if (eyes.texture.key !== key && this.scene.textures.exists(key))
            eyes.setTexture(key);
        },
        shut: (amount) => {
          eyes.scaleY = Math.max(0.055, 0.5 * (1 - amount));
        },
        fade: (k) => {
          this.root.setAlpha(this.root.alpha * Math.max(0, Math.min(1, k)));
        },
        sway: (speed, phase = 0) =>
          reduced ? 0 : Math.sin(at * speed + phase),
        passed: (moment) => !reduced && before < moment && at >= moment,
        accent: (kind, count) => {
          accents.push([kind, count]);
        },
      };
      const neck = head.y;
      ownMove?.(stage);
      if (seated)
        seatPose(
          this.character,
          stage,
          seated,
          !inAir && this.seatedLegs.has([legL, legR]),
          inAir ? floatOf(this.character) : 0,
          skinOfSuffix(this.suffix),
        );
      // Nothing leaves the body: the head stays on its neck (it may sink,
      // never lift) and barely tilts; a headpiece drawn across the head
      // (gills, ears) never widens off it.
      head.y = Math.max(neck, head.y);
      head.rotation = Math.max(-0.16, Math.min(0.16, head.rotation));
      ears.scaleX = Math.min(0.54, ears.scaleX);
      // No spins: the art is flat, so a turn past a lean, or a squash that
      // narrows it to fake turning edge-on, reads as paper flipping over.
      this.root.rotation = Math.max(
        -MAX_TURN,
        Math.min(MAX_TURN, this.root.rotation),
      );
      sx = Math.max(MIN_WIDTH, sx);
      this.moveT = at;
    }
    this.moveState = ownMove ? state : "idle";
    for (const [kind, count] of accents) this.moveAccent(kind, count, x, y);
    // Rockslide Flex (a Victory reward): a pile of rocks rises under the
    // fighter, who stands on top flexing while pebbles bounce away.
    this.still = reduced;
    const asked = reduced ? momentAsked(state, pose, t) : undefined;
    this.moment.step(asked, dt, !!pose.oneFrame);
    const askedSkin = reduced ? skinMomentAsked(state, pose, t) : undefined;
    this.skinMoment.step(askedSkin, dt, !!pose.oneFrame);
    const flexing =
      state === "victory" && pose.look?.victory === "rockslide-flex";
    const lastPileT = this.pileT;
    this.pileT = flexing ? t : 0;
    // What it wears may raise it: that pile, a winners' podium. Still, that
    // stands at its scene's own moment, and the fighter comes up onto it as it
    // fades in.
    this.pile = asked
      ? asked.piece.lift * this.moment.lit
      : raisedBy(state, pose, t);
    offsetY -= this.pile;
    if (flexing) {
      offsetX = 0;
      if (reduced ? this.pile > 0 : t > 0.4 && t < 2.6) {
        const pump = reduced ? 0 : Math.sin((t - 0.4) * 7);
        armL.rotation = 2.45 + pump * 0.18;
        // An upright prop is pumped beside the head instead (UPRIGHT_PROP_ARM).
        const held = this.propHold();
        armR.rotation =
          held === undefined ? -2.45 - pump * 0.18 : held - pump * 0.25;
        body.rotation = 0;
        head.rotation = -0.06;
        sy *= 1 + Math.max(0, pump) * 0.03;
      }
      // Pebbles burst when the pile lands, and with each flex.
      const pumps = (v: number) =>
        Math.floor((Math.max(0, v - 0.4) * 7) / Math.PI);
      if (lastPileT < 0.35 && t >= 0.35) this.pebbles(x, ground, 16);
      else if (t < 2.6 && pumps(t) > pumps(lastPileT))
        this.pebbles(x, ground, 3);
    }
    // An upright prop stays upright: its arm never swings overhead.
    const prop = this.propHold();
    if (prop !== undefined && (state === "wave" || state === "victory")) {
      const held = this.propArm!;
      const swing =
        (this.dir === "left" || this.dir === "right"
          ? held.sideSwing
          : undefined) ?? held.swing;
      armR.rotation = Math.max(
        prop - swing,
        Math.min(prop + swing, armR.rotation),
      );
    }
    // The same prop in an attack, seen from the front or back: a swing that
    // would carry it inward (the blade across the chest, the mallet upside
    // down on the belly) goes outward by as much instead (owner, 28 Nov
    // 2026: props never cut into the body). Side on, the swing is free.
    if (prop !== undefined && attack && (dir === "down" || dir === "up")) {
      const inner = prop - this.propArm!.swing;
      if (armR.rotation < inner)
        armR.rotation = Math.min(
          prop + this.propArm!.swing,
          2 * inner - armR.rotation,
        );
    }
    // A redesigned champion's limbs take the pose their own way.
    const redesign = redesignOf(this.character);
    if (redesign) {
      swingLimbs(redesign, { armL, armR }, dir, {
        casting: attack,
        acting: state === "wave" || state === "victory",
        lean: dir === "left" ? -this.root.rotation : this.root.rotation,
        fallen: state === "defeat" ? body.rotation : 0,
      });
      if (this.holdsUp(dir, "armL")) keepLow(armL, dir);
      if (this.holdsUp(dir, "armR")) keepLow(armR, dir);
      rootCrest(redesign, ears, 0.5);
      foldWings(redesign, wings, 0.5);
      const lid = moodKey(this.character, dir, "happy", this.suffix);
      if (dir !== "up" && this.scene.textures.exists(lid))
        closeLids(eyes, lid, 0.5);
    }
    if (pose.reach) armR.rotation += pose.reach;
    if (pose.offer) {
      armL.rotation += pose.offer;
      // Out from its side it would leave the body: its shoulder goes in and
      // up under the cheek with it, and stays covered.
      const out = Math.sin(Math.min(pose.offer, Math.PI / 2));
      armL.x += (profile ? 5 : 2) * out;
      armL.y -= (profile ? 2 : 1) * out;
      armL.scaleY = Math.max(armL.scaleY, 0.5);
    }
    // Side drawings are mirrored; their local limb poses must mirror too.
    // World-space lean, lunge and wind already use the aiming direction.
    if (dir === "left") {
      for (const part of [
        "head",
        "ears",
        "flame",
        "armL",
        "armR",
        "legL",
        "legR",
        "tail",
        "wings",
      ] as Part[]) {
        if (part === "wings" && (this.character === "auralynx" || heavy))
          continue;
        this.images.get(part)!.rotation *= -1;
      }
      for (const part of ["armL", "armR"] as Part[]) {
        const asset = this.layer(dir, part)!;
        const image = this.images.get(part)!;
        image.x = 2 * asset.x - image.x;
      }
    }
    // Smooth hand-offs between poses (springy parts integrate on their own).
    for (const [part, image] of this.images) {
      // This is a rotating ring, not a wing. Its phase is already continuous;
      // a spring would snap backwards when Phaser wraps +PI to -PI.
      if (part === "wings" && (this.character === "auralynx" || heavy))
        continue;
      if (!reduced && SPRINGS[part]) continue;
      const old = this.previousRotations.get(part) ?? 0;
      const delta = Math.atan2(
        Math.sin(image.rotation - old),
        Math.cos(image.rotation - old),
      );
      image.rotation = old + delta * blend;
    }
    this.met.clear();
    if (redesign) {
      strikeOutOf(redesign, armR, dir);
      this.showArms(
        dir,
        reachLimbs(redesign, { armL, armR }, dir, this.raised, {
          drawn: this.raisedDrawn(dir),
          still: prop === undefined ? undefined : "armR",
        }),
      );
      if (!isLateral(dir))
        for (const [name, arm, out] of [
          ["armL", armL, -1],
          ["armR", armR, 1],
        ] as const)
          if (this.raised[name])
            this.met.set(name, meetRestingPaw(redesign, arm, dir, out, 0.5));
      lieOnShoulder(redesign, this.images.get("shoulder"), armR, dir);
    }
    // Held out side on, the arm keeps its length and its shoulder goes along.
    if (pose.reach && profile) {
      armR.scaleY = Math.max(armR.scaleY, 0.5);
      const ahead = dir === "left" ? -1 : 1,
        goes = SHOULDER_GOES * Math.abs(Math.sin(pose.reach)) - armR.x * ahead;
      if (goes > 0) armR.x += goes * ahead;
    }
    // (After reachLimbs, which takes a turned arm for a raised one.)
    if (pose.armsLow && profile) {
      const down = dir === "left" ? -ARM_HANGS : ARM_HANGS;
      for (const arm of ["armL", "armR"] as const) {
        this.images.get(arm)!.rotation += down;
        this.met.set(arm, down);
      }
    }
    // ---- Follow-through springs.
    // What a story comic bends (its springs carry it there and settle).
    if (pose.crest) flame.rotation += pose.crest;
    if (!reduced && dt > 0) {
      if (state !== this.lastState) {
        if (state === "land") this.kick(2.5);
        if (state === "hurt") this.kick(Math.random() < 0.5 ? -4 : 4);
        if (state === "dash") this.kick(-aimX * 3);
      }
      for (const part of Object.keys(SPRINGS) as Part[]) {
        if (part === "flame" && rigidHeadwear) continue;
        if (part === "wings" && (this.character === "auralynx" || heavy))
          continue;
        const image = this.images.get(part)!;
        const spring =
          part === "tail" && this.character === "duskveil"
            ? LANTERN
            : SPRINGS[part]!;
        // A tail it is dragged by goes first, and nothing trails it.
        const drag = part === "tail" && pose.acting?.trails ? 0 : spring.drag;
        const target =
          image.rotation +
          Math.max(-0.55, Math.min(0.55, -this.velocityX * drag));
        const s = this.springs.get(part) ?? { a: target, v: 0 };
        const accel = spring.stiff * (target - s.a) - spring.damp * s.v;
        s.v += accel * dt;
        s.a += s.v * dt;
        if (!Number.isFinite(s.a)) {
          s.a = target;
          s.v = 0;
        }
        this.springs.set(part, s);
        image.rotation = s.a;
      }
    } else if (reduced) this.springs.clear();
    if (redesign) settleTail(redesign, tail, dir);
    if (redesign) sewOn(scarf);
    const flap = this.images.get("shoulder");
    if (
      flap &&
      hungOverTail.has(rigKey(this.character, dir, "shoulder", this.suffix))
    ) {
      this.flapTurn = nudgeFlap(
        flap,
        tail,
        reduced ? 0 : this.flapTurn,
        reduced ? 0 : dt,
      );
      this.met.set("shoulder", this.flapTurn);
    }
    // A shell is rigid: it follows the torso, without feather flutter or wing springs.
    if (heavy) wings.setScale(0.5, 0.5).setRotation(0);
    this.lastState = state;
    // Keep independently animated facial parts attached to the head, including recoil/fainting.
    head.rotation += pose.headLean ?? 0;
    const told =
      (pose.headLean ?? 0) +
      (pose.acting ? actHead(pose.acting, dir, head) : 0);
    // (The ears and the crest turn with the head, just below.)
    for (const part of ["head", "ears", "flame"] as const)
      this.meets(part, told);
    this.meets("flame", pose.crest ?? 0);
    eyes.rotation = head.rotation;
    eyes.setPosition(
      Math.sin(head.rotation) * rigAnchors.eyesLift,
      head.y - Math.cos(head.rotation) * rigAnchors.eyesLift,
    );
    if (earsOverHat.has(rigKey(this.character, dir, "ears", this.suffix)))
      holdInHat(ears);
    ears.rotation += head.rotation;
    ears.setPosition(
      Math.sin(head.rotation) * rigAnchors.earsLift,
      head.y - Math.cos(head.rotation) * rigAnchors.earsLift,
    );
    if (pose.acting) this.meets("ears", actEars(pose.acting, dir, ears));
    const earFar = this.images.get("earFar")!;
    earFar
      .setPosition(ears.x, ears.y)
      .setRotation(ears.rotation)
      .setScale(ears.scaleX, ears.scaleY);
    flame.setPosition(ears.x, ears.y);
    // Side on, what swells would leave the brow it is set in.
    if (this.wears(dir, "flame") || (browGearSet && isLateral(dir)))
      flame.setScale(0.5);
    if (pose.crest) {
      // Bent at its root, not at its layer's pivot under it.
      const root = (CREST_ROOT[this.character] ?? 0) * flame.scaleY;
      flame.x -= root * Math.sin(flame.rotation);
      flame.y -= root * (1 - Math.cos(flame.rotation));
    }
    flame.rotation = rigidHeadwear
      ? head.rotation
      : flame.rotation + head.rotation;
    // A skin's headwear over an animated crest rides the head rigidly: no
    // flicker, sway, spring or attack swell (creature-design ANIMATED_CRESTS).
    this.images
      .get("hat")
      ?.setPosition(ears.x, ears.y)
      .setRotation(head.rotation)
      .setScale(0.5);
    if (reduced) {
      // Poses only: no bobbing, lunging or squashing. A pile it stands on
      // still holds it up.
      offsetX = 0;
      offsetY = -this.pile;
      sx = 1;
      sy = 1;
    }
    this.lift = Math.max(0, -offsetY - this.restLift);
    this.aside = offsetX;
    // ---- Root: squash/stretch about the feet, and the pose offsets.
    const scaleX = this.baseX * sx,
      scaleY = this.baseY * sy;
    this.root.setScale(scaleX, scaleY);
    this.setX = this.root.scaleX;
    this.setY = this.root.scaleY;
    this.root.x += offsetX * this.baseX;
    this.root.y += offsetY * this.baseY + FEET * this.baseY * (1 - sy);
    // A skin's back piece on a champion whose own wings aren't a back layer
    // (Auralynx's spinning ring, Mystowl's folded wing: creature-design
    // BACK_PIECE_LAYER) is worn on the body: it moves, leans and breathes
    // with the torso, on the torso's joint, and never turns with a ring. (Side and rear views get the lean below.)
    this.images
      .get("backpiece")
      ?.setPosition(
        body.x,
        body.y -
          (onSeat &&
            backpieceUp(this.character, dir, skinOfSuffix(this.suffix)) *
              onSeat),
      )
      .setScale(body.scaleX, body.scaleY)
      .setRotation(dir === "down" ? body.rotation : 0);
    // Seen from behind, a champion whose near paw holds something has its
    // arms mirrored (REAR_ARMS_MIRRORED): mirror their poses too, so a swing
    // or a held prop moves the same way it does from the front.
    this.armsTurnedOver =
      dir === "up" && REAR_ARMS_MIRRORED.has(this.character);
    if (this.armsTurnedOver)
      for (const part of ["armL", "armR"] as const) {
        const image = this.images.get(part);
        const asset = this.layer(dir, part);
        if (!image || !asset) continue;
        image.x = 2 * asset.x - image.x;
        image.rotation = -image.rotation;
      }
    // Carry complete side/rear parts with the torso. Their own shoulder/hip
    // pivots remain independent, including the hidden overlap at each joint.
    if (dir !== "down") {
      // Standing or walking, a breath fills the chest: the feet stay put.
      const stands = !floats && (state === "idle" || moving);
      for (const [part, image] of this.images)
        if (part !== "body")
          rideOn(body, image, stands && (part === "legL" || part === "legR"));
    }
    if (this.strapAgain(dir)) {
      // Over the strap on the torso, to the pixel.
      const strap = this.images.get("shoulder")!;
      if (dir === "down") rideOn(body, strap);
      strap.setScale(body.scaleX, body.scaleY).setRotation(body.rotation);
    }
    this.carriedRotation = dir === "down" ? 0 : body.rotation;
    if (pose.acting)
      for (const [part, turned] of actBody(
        pose.acting,
        this.character,
        dir,
        this.images,
      ))
        this.meets(part, turned);
    // Its feet stay on the ground, however the body over them leans or rises.
    if (stride && !floats)
      for (const [i, part] of LEGS.entries())
        this.met.set(
          part,
          placeLeg(
            this.images.get(part)!,
            this.layer(dir, part)!,
            stride.feet[i]!,
            stride,
            legOf(this.character),
          ),
        );
    // The last turn of all, so that the tail is laid on the ground after it.
    this.root.rotation += pose.lean ?? 0;
    const lifted = Math.max(0, (ground - this.groundPointY(y)) / this.baseY),
      stands =
        (state === "defeat" ? stillAloft(t) : 1) *
        (inAir ? 1 - seated : 1) *
        groundHolds(lifted);
    if (!floats && isLateral(dir)) legL.y -= FAR_SOLE * stands * (1 - onSeat);
    this.stance = {
      id: this.character,
      suffix: this.suffix,
      dir,
      // (Squashed about its feet, the line over its soles; who hovers has it
      // where its feet are.)
      floor: floorUnder(onSeat) - (offsetY + hovered) / sy,
      turn: this.root.rotation,
      stands,
      seated: onSeat,
    };
    this.meets("tail", layTail(tail, this.stance));
    const bend = bendOf(this.character);
    if (bend)
      bendPicture(
        tail,
        bend,
        reduced
          ? 0
          : // (Seen from its left it swings the other way round.)
            tailLean(
              bend,
              dir,
              beatNow(now, this.beat) + (dir === "left" ? Math.PI : 0),
            ) *
              ownSway(pose) *
              (state === "defeat" ? stillAloft(t) : 1),
      );
    if (redesign?.backWeapon)
      this.carryWeapon(redesign, redesign.backWeapon, attack, dt * 1000);
    // A champion's own move never flattens the face: the squash or stretch
    // is the body's, and the head with all it carries keeps its size and
    // shape, riding on top (owner, 28 Nov 2026).
    if (ownMove && (sx !== 1 || sy !== 1))
      keepHeadRigid(
        PROFILE_FACE_PARTS.flatMap((part) => this.images.get(part) ?? []),
        { x: head.x, y: head.y },
        sx,
        sy,
      );
    for (const [part, image] of this.images)
      image.setVisible(!this.empty.has(part) && !this.unneeded(dir, part));
    if (onSeat || this.seatedLegs.shown)
      this.seatedLegs.show(
        dir,
        onSeat,
        { legL, legR, body },
        { sx, sy, lowered: offsetY },
        pose.acting?.feet,
      );
    this.huggingArms.show(!!pose.hugs, dir, { armL, armR, body });
    this.bentArms.show(pose.hugs ? undefined : pose.acting, () =>
      this.armsNow(dir, pose, { armL, armR, body }),
    );
    // Shell Up: head, limbs and sprout tuck away; only the mossy shell shows.
    if (pose.shell) {
      for (const [part, image] of this.images)
        if (part !== "wings") image.setVisible(false);
      if (redesign) standAlone(redesign, wings, this.layer(dir, "wings")!, dir);
    }
    // Underground (Tunnel): only its mound of dirt shows.
    if (pose.mound)
      for (const image of this.images.values()) image.setVisible(false);
    if (redesign && !this.raised.armR && !this.empty.has("armR")) {
      const own = rigKey(this.character, dir, "armR", this.suffix);
      this.mallet.show(
        this.lentFor(own)?.key ?? own,
        !!pose.swinging,
        dt * 1000,
      );
    }
    this.showHugged(dir);
    this.syncWash(pose.wash);
    this.syncGlow(now, pose, reduced);
    this.tailCharge.show(
      tail,
      paletteFor(this.character, pose.skin).glow,
      pose.tailCharge,
    );
    this.effects.clear();
    this.under.clear();
    this.castLight?.clear();
    this.halo.clear();
    this.worn?.behind.clear();
    this.worn?.front.clear();
    this.rings?.begin();
    if (pose.mound) this.drawMound(pose.mound, x, y, alpha, reduced);
    if (reduced) {
      this.castLit = 0;
      this.holdEffects(pose, state, x, y, ground, dir);
      const floor = ground - FEET * this.baseX,
        view = {
          flat: this.groundFlat,
          plain: pose.plain,
          who: this.character,
          wearer: this.heldWearer,
        };
      this.skinMoment.show(x, floor, this.baseX, !!askedSkin, view);
      this.moment.show(x, floor, this.baseX, !!asked, view);
      // The ultimate being ready is a signal in play: it shows with less
      // motion too, as a still ring.
      this.drawUltReady(pose, state, x, ground, now, dt, true);
      return;
    }
    this.drawEffects(
      pose,
      state,
      x,
      y,
      ground,
      now,
      dt,
      t,
      progress,
      skill,
      attack,
      moving,
      dir,
    );
    this.lastProgress = progress;
  }

  /**
   * Reduce motion: the skin's own effects at one moment of theirs, moving
   * only as the body does. Nothing orbits, pulses or flies.
   */
  private holdEffects(
    pose: AnimationPose,
    state: AnimationState,
    x: number,
    y: number,
    ground: number,
    dir: Facing,
  ) {
    const draw = (now: number, dt: number) =>
      this.drawEffects(
        pose,
        state === "defeat" ? "defeat" : "idle",
        x,
        y,
        ground,
        now,
        dt,
        0,
        0,
        -1,
        false,
        false,
        dir,
        true,
      );
    const key = `${this.suffix}:${pose.skin?.stage ?? 1}:${dir}`;
    let sparks = this.held.get(key);
    // What it sheds is run this once until some is in the air.
    if (!sparks) {
      this.particles = [];
      runUp((now, dt, chance) => {
        this.runningUp = chance;
        draw(now, dt);
      });
      this.runningUp = undefined;
      sparks = restOffFace(this.particles, this.heldFace).map((p) => ({
        ...p,
        x: p.x - x,
        y: p.y - y,
      }));
      this.held.set(key, sparks);
      this.effects.clear();
      this.under.clear();
      this.castLight?.clear();
      this.halo.clear();
      this.rings?.begin();
    }
    this.particles = sparks.map((p) => ({ ...p, x: p.x + x, y: p.y + y }));
    draw(STILL_AT_MS, 0);
    this.particles = [];
  }

  /**
   * The wash: each part's twin, just above it, in the wash colour (its
   * texture, frame, place and pose copied once the part is posed). Made the
   * first time a pose asks for it; hidden when a pose doesn't.
   */
  private syncWash(wash: AnimationPose["wash"]) {
    if (!wash) {
      for (const w of this.washes.values()) w.setVisible(false);
      return;
    }
    for (const [, image] of this.pictures) {
      let twin = this.washes.get(image);
      if (!twin) {
        twin = sizeByResolution(this.scene.add.image(0, 0, image.texture.key));
        this.washes.set(image, twin);
        this.twins.add(twin);
      }
      this.twins.seat(twin, image);
      if (twin.texture.key !== image.texture.key)
        twin.setTexture(image.texture.key);
      twin
        .setOrigin(image.originX, image.originY)
        .setPosition(image.x, image.y)
        .setScale(image.scaleX, image.scaleY)
        .setRotation(image.rotation)
        .setFlip(image.flipX, image.flipY)
        .setVisible(image.visible)
        .setAlpha(image.alpha * wash.alpha)
        .setTintFill(wash.color);
      bendLike(twin, image);
    }
  }

  /**
   * Light on glowing costume pieces: each light layer of a part (see
   * `lumeLayers`) rides just above it with additive blending, its strength
   * following the way it glows. Only fighters with the ambient budget get
   * them (on Low, only you): the costume's texture already shows the lit colours,
   * so without them the pieces simply hold still. Blinks stay at one flash a
   * second per light, far under the three-flashes-a-second safety line.
   */
  private syncGlow(
    now: number,
    { ambient = true, livingLights = true }: AnimationPose,
    reduced: boolean,
  ) {
    if (!this.glows && (!this.suffix || !ambient)) return;
    const shown = new Set<string>();
    if (ambient && this.suffix)
      for (const [part, image] of this.pictures) {
        const layers = lumeLayers.get(image.texture.key);
        if (!layers) continue;
        for (const l of layers) {
          if (l.living && !livingLights) continue;
          if (!this.scene.textures.exists(l.key)) continue;
          this.glows ??= new Map();
          let twin = this.glows.get(l.key);
          if (!twin) {
            twin = sizeByResolution(
              this.scene.add.image(0, 0, l.key),
            ).setBlendMode(l.living ? "NORMAL" : "ADD");
            this.glows.set(l.key, twin);
            this.twins.add(twin);
          }
          this.twins.seat(twin, image);
          shown.add(l.key);
          turnLike(twin, image);
          twin
            .setPosition(image.x, image.y)
            .setScale(image.scaleX, image.scaleY)
            .setRotation(image.rotation)
            .setVisible(image.visible)
            .setAlpha(
              ((part && this.bentArms.lights(part)) ?? image.alpha) *
                (reduced ? 0.5 : lumeStrength(l.kind, l.phase, now / 1000)),
            );
          bendLike(twin, image);
        }
      }
    if (this.glows)
      for (const [key, twin] of this.glows)
        if (!shown.has(key)) twin.setVisible(false);
  }

  /**
   * The ground under a fighter whose feet line's origin is at `y`: the
   * feet line lowered by its champion's drop (ground.ts), where its shadow
   * and aura lie.
   */
  private groundPointY(y: number) {
    return y + (FEET + this.drop) * this.baseX;
  }
  /** A point in rig pixels on a part, where that part is posed now. */
  private screenPoint(part: Part, p: { x: number; y: number }) {
    const { x, y } = this.inRig(part, p);
    return {
      x: this.root.x + x * this.root.scaleX,
      y: this.root.y + y * this.root.scaleY,
    };
  }
  /** The same in the rig's own space. */
  private inRig(part: Part, p: { x: number; y: number }) {
    const asset = this.layer(this.dir, part)!;
    const drawn = this.images.get(part)!;
    const image =
      part === BACK_WEAPON_LAYER ? this.weapon.poseOf(drawn) : drawn;
    const aside = bentAside(drawn, (p.y - asset.y) / 0.5),
      dx = ((p.x - asset.x) / 0.5 + aside) * image.scaleX,
      dy = ((p.y - asset.y) * image.scaleY) / 0.5;
    const cos = Math.cos(image.rotation),
      sin = Math.sin(image.rotation);
    return {
      x: image.x + dx * cos - dy * sin,
      y: image.y + dx * sin + dy * cos,
    };
  }
  /** A landmark of the front art (200×190 canvas), as it faces and stands now. */
  private artPoint(part: Part, ax: number, ay: number) {
    if (this.dir !== "down")
      [ax, ay] = profileEmissionPoint(this.character, this.dir, part, ax, ay);
    return this.screenPoint(part, rigPoint(part, ax, ay));
  }
  /**
   * Where a landmark of the champion's art is drawn right now, for effects
   * that leave a paw, a tail or a crest (skill-fx/). Undefined for a part
   * this champion doesn't have.
   */
  partPoint(part: Part, ax: number, ay: number, views?: PartViews) {
    if (!this.images.has(part) || !this.layer(this.dir, part)) return undefined;
    const up = (part === "armL" || part === "armR") && this.raised[part],
      [x, y] = seenPoint(this.character, this.dir, part, [ax, ay], views, {
        raised: up,
        skin: skinOfSuffix(this.suffix),
      });
    return this.screenPoint(part, rigPoint(part, x, y));
  }
  /** A burst of bouncing pebbles from the top of the victory rock pile,
   * which stands on the ground at `ground`. */
  private pebbles(x: number, ground: number, count: number) {
    const sc = this.baseX;
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = 70 + Math.random() * 120;
      this.emit({
        x: x + (Math.random() - 0.5) * 34 * sc,
        y: ground - (this.drop + this.pile) * sc,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 40,
        life: 0.7 + Math.random() * 0.4,
        size: (2.2 + Math.random() * 2.4) * sc,
        color: [0x8a7a68, 0xa99782, 0x6f6152, 0xffc46b][i % 4],
        shape: "pebble",
      });
    }
  }
  /**
   * The ultimate-ready ring on the ground at the feet. It eases in when the
   * ultimate fills and out when it is spent; each pulse rises from nothing.
   * Like every floor ring it lies on the ground: its far arc behind the
   * fighter (`under`), its near arc in front (fx-ground.ts). With less
   * motion it stands still: no pulse, the ring at rest.
   */
  private drawUltReady(
    pose: AnimationPose,
    state: AnimationState,
    x: number,
    ground: number,
    now: number,
    dt: number,
    reduced: boolean,
  ) {
    this.ultLit = approach(
      this.ultLit,
      !!pose.ultReady && state !== "defeat",
      dt * 1000,
      200,
      200,
    );
    if (this.ultLit <= 0) return;
    const g = this.effects,
      under = this.under,
      sc = this.baseX,
      lit = eased(this.ultLit),
      color = this.skillColor(pose.skin?.skin);
    const pulse = reduced ? 0.3 : (now / 900) % 1,
      wide = (44 + pulse * 26) * sc,
      rim = 44 * sc;
    strokeGroundRing(
      g,
      under,
      x,
      ground,
      wide / 2,
      groundHeight(wide) / 2,
      color,
      (reduced ? 0.5 : 0.55 * riseThenThin(pulse)) * lit,
      2.5,
    );
    strokeGroundRing(
      g,
      under,
      x,
      ground,
      rim / 2,
      groundHeight(rim) / 2,
      0xffffff,
      0.35 * lit,
      1.5,
    );
  }

  /** The weapon on its back, or in the paw that strikes with it. */
  private carryWeapon(
    design: Redesign,
    own: BackWeapon,
    drawn: boolean,
    dtMs: number,
  ) {
    const image = this.images.get(BACK_WEAPON_LAYER)!,
      arm = this.images.get("armR")!,
      dir = this.dir;
    const weapon = weaponInImage(
      this.character,
      dir,
      this.layer(dir, BACK_WEAPON_LAYER)!,
      skinOfSuffix(this.suffix),
    )!;
    const hand = castingHand(design, dir === "right" ? "left" : dir);
    const [hx, hy] = handAt(hand, this.raised);
    const paw = this.inRig(
      "armR",
      rigPoint("armR", dir === "right" ? 200 - hx : hx, hy),
    );
    const angle = pointedFrom(own, dir, arm, paw);
    const wasInPaw = this.weapon.inPaw;
    this.weapon.carry(image, weapon, { ...paw, angle }, drawn, dtMs);
    if (this.weapon.inPaw !== wasInPaw) this.stack(dir);
  }

  /** The arm angle that keeps an upright prop standing (UPRIGHT_PROP_ARM). */
  private get propArm() {
    return propArmOf(this.character, redesignOf(this.character));
  }
  private propHold() {
    const prop = this.propArm;
    if (!prop) return undefined;
    return this.dir === "left" || this.dir === "right" ? prop.side : prop.front;
  }

  /** A few particles that belong to a champion's move (champion-moves.ts). */
  private moveAccent(kind: MoveAccent, count: number, x: number, y: number) {
    const sc = this.baseX,
      feet = y + FEET * this.baseY;
    for (let i = 0; i < Math.min(count, 6); i++) {
      const out = (i / Math.max(1, count - 1) - 0.5) * 2 || 0;
      if (kind === "ember")
        this.emit({
          x: x + out * 12 * sc,
          y: y - 44 * this.baseY,
          vx: out * 40,
          vy: -50 - Math.random() * 40,
          life: 0.6,
          size: (1.6 + Math.random() * 1.4) * sc,
          color: i % 2 ? 0xffd34d : 0xff7a4f,
          shape: "dot",
        });
      else
        this.emit({
          x: x + (out * 14 + (Math.random() - 0.5) * 6) * sc,
          y: feet - (2 + Math.random() * 5) * sc,
          vx: out * (kind === "dust" ? 46 : 70) * (0.6 + Math.random() * 0.8),
          vy:
            kind === "dust"
              ? -18 - Math.random() * 14
              : -60 - Math.random() * 50,
          life: kind === "dust" ? 0.45 : 0.4,
          size: (kind === "dust" ? 2.6 : kind === "spark" ? 4.5 : 2.4) * sc,
          color:
            kind === "spark" ? 0x7ff3ff : kind === "drop" ? 0xbff6ff : 0xcbb89a,
          shape:
            kind === "spark" ? "spark" : kind === "drop" ? "bubble" : "dot",
        });
    }
  }

  /** Pangrove underground (Tunnel), at its feet (tunnel-mound.ts). */
  private drawMound(
    mound: { churn: number; heading: number },
    x: number,
    y: number,
    alpha: number,
    reduced: boolean,
  ) {
    const r = 30 * (this.baseX / 0.7);
    drawTunnelMound(
      this.effects,
      reduced ? { ...mound, churn: 0 } : mound,
      { x, y: y + FEET * this.baseY - r * 0.35, r },
      alpha,
    );
  }
  private drawEffects(
    pose: AnimationPose,
    state: AnimationState,
    x: number,
    y: number,
    ground: number,
    now: number,
    dt: number,
    t: number,
    progress: number,
    skill: number,
    attack: boolean,
    moving: boolean,
    dir: Facing,
    held = false,
  ) {
    let g = this.effects,
      under = this.under;
    const art = wornArt(this.character, pose.skin);
    const stage = pose.skin?.stage ?? 1;
    // Epic and Mythical skins recolour the cast glyph, rings and sparks.
    const color = this.skillColor(pose.skin?.skin);
    const glow = art
      ? hexToNumber(paletteFor(this.character, pose.skin).glow)
      : undefined;
    const sc = this.baseX;
    const screenPoint = (part: Part, p: { x: number; y: number }) =>
      this.screenPoint(part, p);
    const at = (part: Part, ax: number, ay: number) =>
      this.artPoint(part, ax, ay);
    const mount = (part: Part, ax: number, ay: number) => {
      if (
        (dir === "left" || dir === "right") &&
        PROFILE_FACE_PARTS.includes(part)
      )
        ax = 100 + (ax - 100) * PROFILE_HEAD_WIDTH;
      return screenPoint(part, { x: (ax - 100) * 0.5, y: (ay - 130) * 0.5 });
    };
    // The tail tip sits on the far side when facing right, and on the
    // left from behind (the rear tail is mirrored).
    const tailX = (ax: number) =>
      dir === "right" || dir === "up" ? 200 - ax : ax;
    // ---- Signature particles.
    if (this.character === "voltkit" && this.chance(moving ? 6 : 2.5, dt)) {
      const tip = at("tail", tailX(168), 84);
      this.emit({
        x: tip.x + (Math.random() - 0.5) * 8 * sc,
        y: tip.y + (Math.random() - 0.5) * 8 * sc,
        vx: (Math.random() - 0.5) * 30,
        vy: -10 - Math.random() * 20,
        life: 0.25,
        size: 5 * sc,
        color: glow ?? 0x7ff3ff,
        shape: "spark",
      });
    }
    if (this.character === "cindrake" && this.chance(attack ? 14 : 5, dt)) {
      const crest = at("flame", 100 + (Math.random() - 0.5) * 30, 20);
      this.emit({
        x: crest.x,
        y: crest.y,
        vx: (Math.random() - 0.5) * 18,
        vy: -30 - Math.random() * 30,
        life: 0.7,
        size: (1.4 + Math.random() * 1.4) * sc,
        color:
          Math.random() < 0.5
            ? (glow ?? 0xffd34d)
            : art
              ? hexToNumber(paletteFor(this.character, pose.skin).mid)
              : 0xff7a4f,
        shape: "dot",
      });
    }
    if (this.character === "tidefin" && moving && this.chance(7, dt)) {
      this.emit({
        x:
          x +
          Math.cos(trailBack(pose)) * 14 * sc +
          (Math.random() - 0.5) * 10 * sc,
        y: y + 16 * sc,
        vx: (Math.random() - 0.5) * 10,
        vy: -14 - Math.random() * 10,
        life: 0.6,
        size: (2 + Math.random() * 2) * sc,
        color: glow ?? 0xbff6ff,
        shape: "bubble",
      });
    }
    if (this.character === "lumoth" && this.chance(moving ? 10 : 2.5, dt)) {
      const side = Math.random() < 0.5 ? 40 : 160;
      const wing = at("wings", side, 80 + Math.random() * 60);
      this.emit({
        x: wing.x,
        y: wing.y,
        vx: (Math.random() - 0.5) * 16,
        vy: 6 + Math.random() * 10,
        life: 0.9,
        size: (2 + Math.random() * 1.5) * sc,
        color: glow ?? 0xfff1a0,
        shape: "star",
      });
    }
    if (
      this.character === "terradon" &&
      skill >= 0 &&
      this.lastProgress < 0.3 &&
      progress >= 0.3
    ) {
      // Stomp: dust puffs kick out from the feet.
      for (let i = 0; i < 5; i++) {
        const side = i % 2 ? 1 : -1;
        this.emit({
          x: x + side * (8 + Math.random() * 14) * sc,
          y: y + (FEET - 2 + Math.random() * 4) * sc,
          vx: side * (18 + Math.random() * 22),
          vy: -6 - Math.random() * 10,
          life: 0.45 + Math.random() * 0.2,
          size: (2.5 + Math.random() * 2) * sc,
          color: 0xead9b6,
          shape: "puff",
        });
      }
    }
    if (pose.ultReady && this.chance(4, dt)) {
      // Charged ultimate: motes rise around the fighter, those from the far
      // side behind it.
      const a = Math.random() * Math.PI * 2;
      this.emit({
        behind: Math.sin(a) < 0,
        x: x + Math.cos(a) * 22 * sc,
        y: y + 14 * sc + Math.sin(a) * 6 * sc,
        vx: 0,
        vy: -36,
        life: 0.8,
        size: 2.2 * sc,
        color,
        shape: "star",
      });
    }
    if (
      state === "victory" &&
      t < 1.2 &&
      !hasOwnFinale(pose.look?.victory) &&
      this.chance(18, dt)
    ) {
      const a = Math.random() * Math.PI * 2;
      this.emit({
        x: x + Math.cos(a) * 10 * sc,
        y: y - 20 * sc,
        vx: Math.cos(a) * 70,
        vy: Math.sin(a) * 70 - 20,
        life: 0.6,
        size: 2.6 * sc,
        color: Math.random() < 0.5 ? color : 0xffffff,
        shape: "star",
        // Victory sparkles stay behind the fighter, off its face.
        behind: true,
      });
    }
    // ---- Shop skin extras (trails, details, Mythical Awakening effects).
    // A still scene past the name fades it by as much as it shows itself.
    this.plateSeen = Math.min(
      ...[this.skinMoment, this.moment].map((m) =>
        m.piece?.piece.overPlate ? 1 - m.lit : 1,
      ),
    );
    this.fightingFor = pose.fighting ? this.fightingFor + dt : 0;
    if (art && !pose.noEffects) {
      const top = at("head", 100, HEAD_TOP_ART);
      const fx: FxContext = {
        wearer: this,
        g,
        under,
        halo: this.halo,
        emit: (p) => this.emit(p),
        chance: (rate, d) => this.chance(rate, d),
        x: this.groundFollows ? x + this.aside * sc : x,
        standX: x,
        y,
        headX: top.x,
        headY: top.y,
        headBack: headBack(this.character),
        standing:
          this.groundPointY(y) - this.headPointAtRest(dir, y, HEAD_TOP_ART),
        sc,
        hop: this.lift,
        now,
        dt,
        angle: pose.angle,
        moveAngle: pose.moveAngle,
        moving,
        dashing: state === "dash",
        hurt: state === "hurt",
        defeated: state === "defeat",
        chinDown: state === "beaten",
        greeting: state === "wave" && this.fxState !== "wave",
        celebrating: state === "victory" && this.fxState !== "victory",
        sceneOut: wornIn(state, pose) ? "worn" : undefined,
        sceneSize: this.sceneSize,
        fighting: this.fightingFor,
        knockedOut: state === "defeat" && this.fxState !== "defeat",
        // A wind-up holds the same pose, but nothing has gone off yet.
        ultimate:
          skill === 3 &&
          !this.controller.windingUp &&
          this.lastProgress < 0.3 &&
          progress >= 0.3,
        ultimateWindingUp: this.controller.ultimateWindsUp(pose, now),
        ultimateAt: this.controller.ultimateAt,
        ambient: pose.ambient !== false,
        plain: pose.plain,
        held,
        stillScene: this.skinMoment.lit,
        mount,
        facing: dir,
        flat: this.groundFlat,
        drop: this.drop,
        groundY: ground,
        wornOnly: pose.wornOnly,
        scene: this.worn,
        showWearer: (seen) => this.root.setAlpha(this.root.alpha * seen),
        showPlate: (seen) => (this.plateSeen = seen),
      };
      if (held) {
        this.heldFace = faceOf(fx);
        this.heldWearer = {
          standing: fx.standing! / sc,
          headX: (top.x - x) / sc,
          angle: pose.angle,
        };
      }
      // A stage places a Mythical's still rings as pictures (rig-rings.ts).
      fx.rings = this.rings?.sink(
        fx,
        Math.max(this.scene.cameras.main.zoomX, this.scene.cameras.main.zoomY),
        now,
      );
      this.shedding = !!this.runningUp;
      drawSkinFx(fx, art, stage);
      this.shedding = false;
      // The rest of the frame draws over any ring picture it placed
      // (rig-rings.ts): on the layers the effects ended on.
      g = fx.g;
      under = fx.under;
    }
    // ---- Shop collection pieces: entrance burst and victory finale.
    // Their floors (bursts, Rainbow's clouds) stand on the champion's ground.
    const floor = ground - FEET * sc;
    // On layers of their own where the stage has some (scene-canvas.ts).
    const { behind = under, front = g } = this.worn ?? {};
    if (
      state === "wave" &&
      this.fxState !== "wave" &&
      pose.look?.entrance &&
      !pose.noEffects
    )
      playCollectionEntrance(
        (p) => this.emit({ ...p, held: true }),
        pose.look.entrance,
        x,
        floor,
        sc,
      );
    // An entrance that draws as well (Rainbow's arch), behind the fighter;
    // what lies on the ground's near half (a season's ring) in front of it.
    if (state === "wave" && pose.look?.entrance && !pose.noEffects)
      drawCollectionEntrance(
        behind,
        pose.look.entrance,
        x,
        floor,
        sc,
        t,
        front,
        this.groundFlat,
        pose.plain,
      );
    if (state === "victory" && pose.look?.victory && !pose.noEffects) {
      this.plateSeen = Math.min(
        this.plateSeen,
        victoryPlate(pose.look.victory, t),
      );
      drawCollectionVictory(
        behind,
        pose.look.victory,
        x,
        floor,
        sc,
        t,
        this.groundFlat,
        pose.plain,
        pose.noBackRow,
        this.character,
      );
    }
    this.fxState = state;
    // ---- Update and draw particles.
    for (const p of this.particles) stepParticle(p, dt);
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const p of this.particles) {
      // An entrance's burst is part of its scene, with the scene's room.
      const worn = p.held ? this.worn : undefined,
        bounds = worn?.bounds ?? this.fadeBounds;
      let fade = 1 - p.age / p.life;
      if (bounds) {
        // Room for the particle itself (grown, and its halo), then 28 units
        // to fade over.
        // Effects' particles carry FxParticle's shaping (skins/skin-fx.ts).
        const fx = p as Particle & { grow?: number; glow?: boolean };
        // A ring, a shockwave and a puff grow with age, far past their
        // size (drawFxParticle, skins/skin-fx.ts): Nova's widest ring is
        // 72 px when it starts and over 470 px near its end, a few pixels
        // from its canvas's bottom edge while still visible. So their room
        // is measured from the rim they have reached, a shockwave's flat
        // one across and down apart.
        let reachX: number, reachY: number;
        if (p.shape === "ring") reachX = reachY = p.size * (1 + p.age * 6) + 2;
        else if (p.shape === "shock") {
          reachX = p.size * (1 + p.age * 9) * 1.05 + 3;
          reachY = p.size * (1 + p.age * 9) * 0.4 + 3;
        } else {
          reachX = reachY =
            p.size *
            Math.max(1, fx.grow ?? 1) *
            Math.max(fx.glow ? 3 : 1.5, p.shape === "puff" ? 1 + p.age * 2 : 0);
        }
        const room = Math.min(
          p.x - bounds.x0 - reachX,
          bounds.x1 - p.x - reachX,
          p.y - bounds.y0 - reachY,
          bounds.y1 - p.y - reachY,
        );
        fade *= Math.max(0, Math.min(1, room / 28));
        if (fade <= 0) continue;
      }
      drawAnyParticle(
        p.behind ? (worn?.behind ?? under) : (worn?.front ?? g),
        p,
        fade,
        pose.softPuffs,
      );
    }
    // ---- Duskveil's wisps orbit, and fade with its body, being part of it;
    // dizzy stars circle a fainted head. (A skin worn without its aura, in a
    // comic, has no dots circling it either.)
    const bareSkin = !!pose.wornOnly && !!pose.skin;
    if (this.character === "duskveil" && state !== "defeat" && !bareSkin) {
      // A beaten head hangs: they circle under its chin, off its mouth.
      const low = state === "beaten" ? BEATEN_WISP_DROP * ease(t, 0, 0.5) : 0,
        strength = this.root.alpha;
      for (let i = 0; i < 2; i++) {
        const a = now / 700 + i * Math.PI;
        const wx = x + Math.cos(a) * 30 * sc,
          wy = y - (12 - low) * sc + Math.sin(a) * 10 * sc;
        // The near half of the circle passes in front, the far half behind.
        const near = Math.sin(a),
          layer = near > 0 ? g : under,
          d = 1 + 0.18 * near;
        layer
          .fillStyle(glow ?? 0x7dffe1, 0.18 * strength)
          .fillCircle(wx, wy, 5 * sc * d);
        layer
          .fillStyle(glow ?? 0x7dffe1, 0.85 * (0.8 + 0.2 * near) * strength)
          .fillCircle(wx, wy, 1.8 * sc * d);
      }
    }
    if (state === "defeat") {
      const top = at("head", 100, 46);
      for (let i = 0; i < 3; i++) {
        const a = now / 260 + (i * Math.PI * 2) / 3;
        const s = 3 * sc;
        const sx = top.x + Math.cos(a) * 14 * sc,
          sy = top.y + Math.sin(a) * 4 * sc;
        g.fillStyle(0xfff1a0, 0.9)
          .fillTriangle(sx - s * 0.4, sy, sx + s * 0.4, sy, sx, sy - s * 1.2)
          .fillTriangle(sx - s * 0.4, sy, sx + s * 0.4, sy, sx, sy + s * 1.2)
          .fillTriangle(sx, sy - s * 0.4, sx, sy + s * 0.4, sx - s * 1.2, sy)
          .fillTriangle(sx, sy - s * 0.4, sx, sy + s * 0.4, sx + s * 1.2, sy);
      }
    }
    // (Reduce motion draws its own still ring: render.)
    if (!this.still) this.drawUltReady(pose, state, x, ground, now, dt, false);
    // ---- Cast glyph: the element sigil where the move leaves. It eases in
    // over about 80 ms and out over 120 ms (keeping its size as it goes).
    // Not while the hand it is in is out of sight (a shell, a tunnel).
    const tucked = !!pose.shell || !!pose.mound,
      casting = !tucked && (attack || !!pose.charging);
    if (casting) this.castRadius = skill === 3 ? 12 : skill === 1 ? 9 : 6;
    this.castLit = approach(this.castLit, casting, dt * 1000, 80, 120);
    const redesign = redesignOf(this.character);
    if (this.castLit > 0 && redesign) {
      const view = dir === "right" ? "left" : dir,
        hands = castingHands(redesign, view),
        [x0, y0] = midpoint(
          hands.map((hand) => {
            const [hx, hy] = handAt(hand, this.raised);
            return at(hand.part, dir === "right" ? 200 - hx : hx, hy);
          }),
        );
      this.castLight?.place(
        x0,
        y0,
        color,
        handLights(lightOver(hands[0], view, (x0 - x) / sc), {
          radius: this.castRadius,
          lit: eased(this.castLit),
          unit: sc,
        }),
      );
    } else if (this.castLit > 0) {
      const lit = eased(this.castLit);
      const radius = this.castRadius;
      g.lineStyle(2, color, 0.65 * lit).strokeCircle(
        x + Math.cos(pose.angle) * 25,
        y + Math.sin(pose.angle) * 25 - 10,
        radius + Math.sin(now / 65) * 2,
      );
      drawElementGlyph(
        g,
        CHARACTERS[this.character].element,
        x + Math.cos(pose.angle) * 25,
        y + Math.sin(pose.angle) * 25 - 10,
        radius,
        color,
        0.7 * lit,
        now,
      );
      if (this.character === "cindrake" && state === "basic") {
        g.fillStyle(color, 0.3 * lit).fillTriangle(
          x,
          y - 12,
          x + Math.cos(pose.angle) * 45 + Math.sin(pose.angle) * 9,
          y + Math.sin(pose.angle) * 45 - 12,
          x + Math.cos(pose.angle) * 45 - Math.sin(pose.angle) * 9,
          y + Math.sin(pose.angle) * 45 - 12,
        );
      }
    }
    if (state === "dash")
      for (let i = 1; i < 4; i++)
        g.lineStyle(2, color, 0.3 / i).lineBetween(
          x - Math.cos(pose.angle) * i * 14,
          y - Math.sin(pose.angle) * i * 14,
          x - Math.cos(pose.angle) * (i * 14 + 16),
          y - Math.sin(pose.angle) * (i * 14 + 16),
        );
  }
}

/** Which piece goes with which move. */
const MOMENT_OF: Partial<Record<AnimationState, PieceSlot>> = {
  wave: "entrance",
  victory: "victory",
};
/** The Entrance or Victory the fighter wears for what it does now. */
const wornIn = (state: AnimationState, { look }: AnimationPose) => {
  const slot = MOMENT_OF[state];
  return slot && look?.[slot];
};
/** How high what it wears for that move raises its feet, `t` seconds in. */
function raisedBy(state: AnimationState, pose: AnimationPose, t: number) {
  const id = pose.noEffects ? undefined : wornIn(state, pose);
  if (!id) return 0;
  return state === "wave" ? entranceLift(id, t) : victoryLift(id, t);
}
/** The Entrance or Victory a fighter plays now, if it owns one. */
function momentAsked(
  state: AnimationState,
  pose: AnimationPose,
  t: number,
): MomentAsked | undefined {
  const slot = MOMENT_OF[state],
    id = wornIn(state, pose);
  if (slot && id) return { slot, id, piece: stillPiece(slot, id), t };
}
/** The same for the landing or the victory a Legendary skin brings. */
function skinMomentAsked(
  state: AnimationState,
  pose: AnimationPose,
  t: number,
): MomentAsked | undefined {
  if (pose.wornOnly) return undefined;
  const slot = MOMENT_OF[state],
    skin = pose.skin?.skin,
    piece = slot && stillSkinPiece(slot, skin, wornIn(state, pose));
  if (skin && piece) return { slot, id: skin, piece, t };
}

/** How strongly a light layer shines at time `t` (seconds), 0..1. */
export function lumeStrength(kind: LumeKind, phase: number, t: number) {
  const TAU = Math.PI * 2;
  switch (kind) {
    case "pulse":
      return 0.1 + 0.9 * (0.5 - 0.5 * Math.cos((TAU * t) / 2.2));
    case "blink":
      // One flash a second, the odd lights half a second after the even.
      return (t + phase * 0.5) % 1 < 0.3 ? 1 : 0.1;
    case "chase":
      // Even and odd lights take turns, like marquee bulbs.
      return (
        0.15 + 0.85 * (0.5 + 0.5 * Math.cos(TAU * (t / 1.2 - phase * 0.5)))
      );
    case "twinkle":
      return Math.max(0, Math.cos(TAU * (t / 2.6 - phase * 0.5))) ** 8;
  }
}
