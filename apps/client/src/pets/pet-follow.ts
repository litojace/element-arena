/**
 * A pet in battle (packages/shared/src/pets.ts): its art painted once into
 * a texture (pet-art.ts), then one image that trots after its champion,
 * a little behind and to the side, smaller than the champion (owner,
 * 3 Dec: "hơi nhỏ so với tướng").
 *
 * It shows its face, side or back as a fighter does (pet-art.ts): the way
 * it trots while it moves, and the way its champion faces while it stands.
 *
 * Per frame it costs one image and one shadow ellipse on the scene's
 * shared graphics. Its skin's particles, glow and trail go through the
 * effects engine (fx-engine.ts), so the graphics levels thin them out
 * like any effect; Low and reduced motion draw none.
 */
import { mythicSprites, type MythicSprite } from "./mythic-fx";
import { drawMythicInFight } from "./mythic-fx-battle";
import { MYTHIC_STILL_S, mythicStill } from "./mythic-still";
import type { PetAura } from "../battle/own-first";
import type Phaser from "phaser";
import type { Fx, ParticleKind } from "../fx-engine";
import {
  PET_SKIN_BY_ID,
  type PetEffect,
  type PetPower,
  type PetSkin,
} from "../../../../packages/shared/src/pets";
import { PET_VIEWS, colorNumber, petShadowSpan, type PetView } from "./pet-art";
import { heelSpot } from "./pet-heel";
import {
  PET_STILL_BOX,
  PET_TEXTURE as TEXTURE,
  paintPetParts,
  paintPetViews,
  type PetPart,
  type PetParts,
} from "./pet-paint";
import { bossView, type BossView } from "../boss-facing";
import { facing } from "../animation/controller";
import {
  PET_MOVES,
  powerSeconds,
  trickSeconds,
  PetAnimator,
  decompose,
  mul,
  partsInOrder,
  spinTurn,
  trickPose,
  type Mat,
  type PetBone,
  type PetTrick,
} from "./pet-rig";
import { PetRoam, stroll } from "./pet-roam";
import {
  PET_FOLLOW_SCALE,
  PetGait,
  petLift,
  petShade,
  trickLift,
} from "./pet-gait";
export { preparePets } from "./pet-paint";
import { addCanvasTexture } from "../canvas-texture";
import { reducedMotion } from "../reduced-motion";

/**
 * The pet's box in world px (the art's 100 units). The drawn pet fills
 * about 80% of it: some 35 px, three fifths of its champion, "a bit
 * smaller" (owner, 3 Dec). 34 px read as a toy at the champion's feet.
 */
export const PET_SIZE = Math.round(44 * PET_FOLLOW_SCALE);
/**
 * Its victory routine while its side has taken a round (owner, 4 Dec:
 * "cho pet trong trận cũng làm trò khi thắng nha"; only between rounds,
 * not the match's win, which the results sheet covers), until the next
 * round: a cheer, a spin, a hop, a cheer and a dance, facing you.
 */
export const PET_VICTORY: readonly PetTrick[] = [
  "cheer",
  "spin",
  "hop",
  "cheer",
  "dance",
];
/**
 * Its errands while its champion stands (pet-roam.ts): good as gold at
 * heel (owner, 4 Dec: "đứng ngoan ngoãn hơn"), its first errand after 6 s
 * still and then one every 10–18 s: a few steps to a spot 46–66 world px
 * round it (outside its ground ring, as HEEL_BEHIND in pet-heel.ts) to sniff or do something
 * cute, and back; back to heel the moment it moves.
 */
export const PET_BATTLE_ROAM = {
  after: 6,
  rest: [10, 18],
  near: 46,
  far: 66,
  speed: 45,
  depth: 0.6,
} as const;

const PARTICLES: Record<
  PetEffect,
  { kind: ParticleKind; colors: (s: PetSkin) => number[] }
> = {
  sparkle: { kind: "spark", colors: () => [0xffffff, 0xfff3a8] },
  hearts: { kind: "mote", colors: () => [0xff6b9a, 0xffb3cc] },
  bubbles: { kind: "mote", colors: () => [0xe6fbff, 0x9fe3ff] },
  leaves: {
    kind: "debris",
    colors: (s) => [colorNumber(s.colors.accent), 0x7cbf3a],
  },
  petals: { kind: "debris", colors: () => [0xffc2dc, 0xfff0f6] },
  embers: { kind: "ember", colors: () => [0xff7b2e, 0xffd166] },
  snow: { kind: "mote", colors: () => [0xffffff, 0xdff3ff] },
  stars: {
    kind: "spark",
    colors: (s) => [0xffffff, colorNumber(s.colors.trim)],
  },
  notes: {
    kind: "mote",
    colors: (s) => [colorNumber(s.colors.trim), 0xffffff],
  },
};
export const PET_POWER_COLORS: Record<PetPower, number> = {
  mend: 0x7dffb0,
  thorns: 0xff8a5b,
  guard: 0x7fd8ff,
};

export interface PetFrame {
  /** The champion's ground point. */
  x: number;
  feetY: number;
  /** Which way the champion faces (radians) and how fast it moves. */
  angle: number;
  speed: number;
  /** Scene clock (ms) and the frame's length (ms). */
  now: number;
  delta: number;
  /**
   * Its depth among the scene's objects, from the ground point it stands
   * on: sorted by where it stands, not where its champion does (#1431).
   */
  depth: (groundY: number) => number;
  alpha: number;
  reduced: boolean;
  /** Effects engine, and whether this pet may give off particles. */
  fx: Fx;
  ambient: boolean;
  /** How its glow, and a Mythical's aura, show round it. */
  aura: PetAura;
  /** The scene's shared graphics, for the shadow. */
  ground: Phaser.GameObjects.Graphics;
  /** The ground's flatness (shadow ellipses). */
  flat: number;
  /** Open ground at a ground point (no wall or pillar), for its wanders. */
  free?: (x: number, y: number) => boolean;
  /** Its champion's side took the round (the break before the next): it celebrates. */
  victory?: boolean;
}

export class PetFollower {
  readonly skin: PetSkin;
  private image?: Phaser.GameObjects.Image;
  private x = NaN;
  private y = NaN;
  private side: -1 | 1 = -1;
  private flip = false;
  private procAt = -Infinity;
  private procColor = 0xffffff;
  private destroyed = false;
  private readonly key: string;
  /** Which way it shows itself, and when it last turned (scene ms). */
  view: PetView = "front";
  /** The view its one picture shows (a spin's, mid-spin). */
  private texView: PetView = "front";
  private heading: BossView = "front";
  private turnedAt = -Infinity;
  /**
   * Its parts, to move like a fighter (pet-rig.ts): one image each, used
   * while the battle has room for its decorations and motion is on;
   * otherwise the one picture.
   */
  private parts?: PetParts;
  private images = new Map<PetPart, Phaser.GameObjects.Image>();
  private partsAsked = false;
  private readonly anim: PetAnimator;
  private mats: Partial<Record<PetBone, Mat>> = {};
  /** A Mythical's sprites this frame (mythic-fx.ts), reused. */
  private sprites: MythicSprite[] = [];
  /** Whether it went anywhere this frame. */
  private going = false;
  private order: PetPart[] = [];
  /** The parts drawn last frame (one view's). */
  private shown?: readonly PetPart[];
  private speed = 0;
  /** Its own wanders and the trick it does there (pet-roam.ts). */
  readonly roam: PetRoam;
  private trick: PetTrick | null = null;
  private trickT = 0;
  /** Which move of its victory routine comes next. */
  private wonStep = 0;
  /** The way its champion faced last frame (radians). */
  private lastAngle = NaN;
  /** Flying while its champion moves, or on the ground (pet-gait.ts). */
  private gait: PetGait;
  /** Where its champion stood last frame. */
  private cx = NaN;
  private cy = NaN;
  constructor(
    private scene: Phaser.Scene,
    skinId: string,
    private id: string,
  ) {
    this.skin = PET_SKIN_BY_ID[skinId];
    this.key = `pet-art-${this.skin.id}`;
    this.anim = new PetAnimator(this.skin, hashId(id));
    this.roam = new PetRoam(PET_BATTLE_ROAM, hashId(id) + 1, this.skin.species);
    this.gait = new PetGait(this.skin);
    this.load();
  }
  /** While painting (or a failed paint's pause before trying again). */
  private waiting = false;
  /** Paints that failed: after two, the battle stops waiting for this pet. */
  private fails = 0;
  /**
   * Nothing more of this pet to make: its picture and its parts are
   * textures (or their painting kept failing). A match's loading screen
   * waits for it, so no pet is painted or uploaded in the fight.
   */
  get ready() {
    return (
      this.fails >= 2 ||
      (!!this.image && (!this.partsAsked || this.partsSettled))
    );
  }
  private partsSettled = false;
  /**
   * Its picture: at once if the game has it, else once painted. Not tied to
   * the scene having finished starting (a room's first snapshot can come
   * while it still does: the pet then never showed); only to this pet still
   * being wanted. A failed paint tries again a second later.
   */
  private load() {
    if (PET_VIEWS.every((v) => this.scene.textures.exists(this.keyOf(v))))
      return this.build();
    this.waiting = true;
    void paintPetViews(this.skin).then((canvases) => {
      if (this.destroyed) return;
      if (!canvases) {
        this.fails++;
        setTimeout(() => {
          this.waiting = false;
        }, 1000);
        return;
      }
      this.waiting = false;
      if (!this.scene.sys?.game) return;
      for (const view of PET_VIEWS)
        if (!this.scene.textures.exists(this.keyOf(view)))
          addCanvasTexture(
            this.scene.textures,
            this.keyOf(view),
            canvases[view],
          );
      this.build();
    });
  }
  /** Its picture's texture in a view (the face's is the plain key). */
  private keyOf(view: PetView) {
    return view === "front" ? this.key : `${this.key}-${view}`;
  }
  private build() {
    if (this.image) return;
    this.image = this.scene.add
      .image(0, 0, this.keyOf((this.texView = this.view)))
      // Its feet where the art's are, inside the room round it (PET_STILL_BOX).
      .setOrigin(
        (50 - PET_STILL_BOX.x) / PET_STILL_BOX.size,
        (92 - PET_STILL_BOX.y) / PET_STILL_BOX.size,
      )
      .setVisible(false);
    // Its parts with it, while the battle loads: they used to be made on
    // the first frame the battle had room for them, which on a phone that
    // starts at Low is the moment Auto steps up, mid-fight. (Never with
    // Reduce motion: there the one picture is all it is drawn with.)
    if (!this.partsAsked && !reducedMotion()) this.loadParts();
  }
  hide() {
    this.drawn = false;
    this.image?.setVisible(false);
    this.images.forEach((i) => i.setVisible(false));
  }
  /**
   * Its parts as images, once painted (painted ahead with the room's pets,
   * preparePets). Each part's texture is shared by every pet of its skin.
   */
  private loadParts() {
    this.partsAsked = true;
    void paintPetParts(this.skin).then((parts) => {
      this.partsSettled = true;
      if (this.destroyed || !parts || !this.scene.sys?.game) return;
      // Every view's parts at once: a turn mid-fight loads nothing.
      for (const view of PET_VIEWS)
        for (const part of parts[view]) {
          const key = `pet-part-${this.skin.id}-${view}-${part.layer}`;
          if (!this.scene.textures.exists(key))
            addCanvasTexture(this.scene.textures, key, part.image);
          this.images.set(
            part,
            this.scene.add.image(0, 0, key).setOrigin(0, 0).setVisible(false),
          );
        }
      this.parts = parts;
      this.anim.reset(this.flip, this.view);
    });
  }
  /**
   * A cheer or a spin of its victory routine: a few sparks of its colours
   * (through the effects engine: the graphics levels thin them; Low and
   * Reduce motion draw none).
   */
  private confetti(f: PetFrame, trick: PetTrick) {
    if (f.reduced || !f.ambient || f.alpha < 1) return;
    if (trick !== "cheer" && trick !== "spin") return;
    f.fx.burst({
      x: this.x,
      y: this.y,
      z: 26,
      count: 6,
      kind: "spark",
      color: [0xffffff, 0xffd166, colorNumber(this.skin.colors.trim)],
      speed: [18, 42],
      up: [28, 56],
      life: [0.45, 0.75],
      size: [1.8, 2.8],
      grav: 60,
      drag: 1.5,
    });
  }
  /** Its power went off: a hop, a flash of the power's colour. */
  proc(power: PetPower, now: number) {
    this.procAt = now;
    this.powerFor = powerSeconds(this.skin.species);
    this.procColor = PET_POWER_COLORS[power];
  }
  /** How long its power's move lasts (s). */
  private powerFor = powerSeconds("sproutling");
  /** Drawn last frame, as one picture or in parts. */
  private drawn = false;
  /** Where it stands now (for the power's text), if it is drawn. */
  where() {
    return Number.isFinite(this.x) && this.drawn
      ? { x: this.x, y: this.y }
      : undefined;
  }
  update(f: PetFrame) {
    if (!this.image && !this.waiting) this.load();
    const img = this.image;
    if (!img) return;
    // Its place: behind the way the champion faces, a step to the side.
    const facingX = Math.cos(f.angle);
    // Its champion turned (aiming, even standing): busy fighting, so it
    // comes back to heel.
    const turn = Math.abs(
      Math.atan2(
        Math.sin(f.angle - this.lastAngle),
        Math.cos(f.angle - this.lastAngle),
      ),
    );
    if (turn > 0.35) this.roam.reset();
    this.lastAngle = f.angle;
    if (Math.abs(facingX) > 0.3) this.side = facingX > 0 ? -1 : 1;
    // Its heel, on open ground: never inside a court block (pet-heel.ts).
    const heel = heelSpot({
        x: f.x,
        feetY: f.feetY,
        side: this.side,
        free: f.free,
        at: { x: this.x, y: this.y },
      }),
      tx = heel.x,
      ty = heel.y;
    if (
      !Number.isFinite(this.x) ||
      Math.hypot(tx - this.x, ty - this.y) > 260
    ) {
      // First sight, a new round or a teleport: just be there.
      this.x = tx;
      this.y = ty;
      this.roam.reset();
      this.gait.reset();
      this.cx = f.x;
      this.cy = f.feetY;
    }
    const sec = Math.max(0, f.delta) / 1000;
    // Its champion on the move: a flier takes off (pet-gait.ts).
    const cv = Number.isFinite(this.cx)
      ? Math.hypot(f.x - this.cx, f.feetY - this.cy) / Math.max(1e-3, sec)
      : 0;
    this.cx = f.x;
    this.cy = f.feetY;
    // Its side won: its victory routine at its champion's heel, one move
    // after another (with Reduce motion it stays still, as for any trick).
    const won = !!f.victory && !f.reduced;
    if (!won) this.wonStep = 0;
    else if (this.trickT <= 0) {
      const next = PET_VICTORY[this.wonStep++ % PET_VICTORY.length];
      this.trick = next;
      this.trickT = trickSeconds(next, this.skin.species);
      this.confetti(f, next);
    }
    // Its champion stood still a while: it potters about (pet-roam.ts),
    // never with Reduce motion or while it celebrates. A trick holds it
    // where it is.
    const roam =
      f.reduced || won
        ? (this.roam.reset(), null)
        : this.roam.step(
            f.x,
            f.feetY,
            this.x,
            this.y,
            sec,
            this.trickT > 0,
            f.free,
          );
    const x0 = this.x,
      y0 = this.y;
    if (roam) {
      if (roam.walking && this.trickT <= 0) {
        const p = stroll(
          this.x,
          this.y,
          roam.x,
          roam.y,
          PET_BATTLE_ROAM.speed,
          sec,
        );
        // A wall or pillar in the way: it stops short.
        if (!f.free || f.free(p.x, p.y)) {
          this.x = p.x;
          this.y = p.y;
        } else this.roam.halt();
      }
      if (roam.trick) {
        this.trick = roam.trick;
        this.trickT = trickSeconds(roam.trick, this.skin.species);
      }
    } else {
      const k = 1 - Math.exp(-f.delta / 150);
      this.x += (tx - this.x) * k;
      this.y += (ty - this.y) * k;
    }
    const dx = this.x - x0,
      dy = this.y - y0;
    // Its trick (a spot's, or a victory's), counted down; its champion
    // moving off ends a spot's.
    const trick = roam || won ? this.trick : null;
    const trickP = trick
      ? 1 - this.trickT / trickSeconds(trick, this.skin.species)
      : 0;
    this.trickT = trick ? Math.max(0, this.trickT - sec) : 0;
    if (this.trickT === 0) this.trick = null;
    const moving = Math.hypot(dx, dy) / Math.max(1, f.delta) > 0.02;
    this.going = moving;
    // Its pace in its own lengths a second (its feet step to it).
    const pace = moving
      ? ((Math.hypot(dx, dy) / Math.max(1, f.delta)) * 1000) / PET_SIZE
      : 0;
    this.speed += (pace - this.speed) * Math.min(1, f.delta / 80);
    if (Math.abs(dx) > 0.05) this.flip = dx > 0;
    else if (roam?.faceOwner) {
      // At its spot: its face, turned toward its champion.
      if (Math.abs(f.x - this.x) > 2) this.flip = f.x > this.x;
    } else if (!moving) this.flip = facingX > 0;
    // Its view: the way it trots, or, standing, the way its champion faces
    // (up: its back, down: its face, across: its side); at a spot of its
    // own, its face. A new one waits a moment after the last turn, so a
    // diagonal never flickers. A trick keeps the view it began in.
    const next =
      won && !moving
        ? "front"
        : trick
          ? this.heading
          : moving
            ? bossView(dx, dy, this.heading)
            : roam
              ? "front"
              : CHAMPION_VIEW[facing(f.angle)];
    if (next !== this.heading && f.now - this.turnedAt >= 120) {
      this.heading = next;
      this.turnedAt = f.now;
    }
    const view: PetView =
      this.heading === "front" || this.heading === "back"
        ? this.heading
        : "side";
    this.view = view;
    // A spin turns it round through its sides (spinTurn), as parts and as
    // one picture alike; a power going off (its cheer) faces you instead.
    const popping = f.now - this.procAt >= 0 && f.now - this.procAt < 520;
    const spun =
      trick === "spin" && !f.reduced && !popping
        ? spinTurn(view, this.flip, trickP)
        : null;
    const drawn = spun?.view ?? view;
    if (drawn !== this.texView) {
      this.texView = drawn;
      img.setTexture(this.keyOf(drawn));
    }
    // Idle and moving motion, by skin.
    const t = f.reduced ? 0 : f.now / 1000;
    const m = this.skin.motion;
    let lift = 0,
      tilt = 0,
      sx = 1,
      sy = 1;
    // Part by part only where the battle has room for decorations, and
    // never with Reduce motion: there, the one picture.
    const rig = !f.reduced && f.ambient && f.alpha >= 1;
    if (rig && !this.partsAsked) this.loadParts();
    // (Which view's parts: the animator's, once it has stepped, as it turns
    // round through its drawings.)
    const parts = rig ? this.parts : undefined;
    // A flier flies while its champion goes (or it catches up with them)
    // and lands at heel; on errands of its own and in a victory it walks.
    // A walker (Shellkin) stays on the ground (pet-gait.ts).
    this.gait.step(
      !won &&
        (cv > 30 ||
          (!roam && moving && Math.hypot(tx - this.x, ty - this.y) > 24)),
      sec,
      f.reduced,
    );
    // In parts it walks on its feet instead of bouncing along; as one
    // picture, a bounce stands for its steps.
    lift = f.reduced ? 0 : petLift(this.skin, moving, t, !!parts, this.gait);
    if (m === "sway") tilt = Math.sin(t * 2.2) * 0.09;
    if (m === "wiggle") {
      sx = 1 + Math.sin(t * 5) * 0.04;
      sy = 1 - Math.sin(t * 5) * 0.04;
    }
    if (moving && !this.gait.airborne && !parts)
      tilt += (dx > 0 ? 1 : -1) * 0.06;
    if (!f.reduced) {
      // Flying across it leans into its flight; it squashes as it lands
      // and crouches as it springs up.
      if (view === "side") tilt += (this.flip ? 1 : -1) * 0.1 * this.gait.air;
      const q = this.gait.squash();
      sx *= q.sx;
      sy *= q.sy;
    }
    // A power: a jump and a pulse of its colour.
    const since = f.now - this.procAt;
    const proc = since >= 0 && since < 520 ? 1 - since / 520 : 0;
    // How far through its power's move it is, 1 when it isn't in one.
    const powerP = since >= 0 ? Math.min(1, since / 1000 / this.powerFor) : 1;
    // Its species' power move (pet-rig.ts PET_MOVES): a Sproutling's cheer
    // jumps; a Quillpup curls into a spiky ball, a Shellkin into its shell.
    const power = PET_MOVES[this.skin.species].power;
    if (powerP < 1 && !f.reduced) {
      if (power === "cheer") {
        lift += Math.sin(powerP * Math.PI) * 14;
        sy *= 1 + Math.sin(powerP * Math.PI) * 0.12;
      } else {
        const pose = trickPose(power, powerP, t, this.skin.species);
        tilt += pose.tilt;
        sx *= pose.sx;
        sy *= pose.sy;
      }
    }
    if (trick && powerP === 1) {
      // A trick of its own: the whole pet's hop, spin or wiggle.
      const pose = trickPose(trick, trickP, t, this.skin.species);
      lift += trickLift(this.gait, pose.lift);
      tilt += pose.tilt;
      sx *= pose.sx;
      sy *= pose.sy;
    }
    this.drawn = f.alpha > 0;
    if (parts) {
      // A power goes off: a cheer, arms up (pet-rig.ts).
      this.anim.step({
        dt: f.delta / 1000,
        t,
        speed: this.speed * (1 - this.gait.air),
        flip: this.flip,
        airborne: this.gait.airborne || powerP < 1 || (!!trick && lift > 4),
        air: this.gait.air,
        flight: this.gait.flight,
        trick: powerP < 1 ? power : trick,
        trickP: powerP < 1 ? powerP : trickP,
        view,
      });
      img.setVisible(false);
      this.drawParts(parts[this.anim.view], f, lift, tilt, sx, sy, proc);
    } else {
      this.images.forEach((i) => i.setVisible(false));
      // The art's 100 units are PET_SIZE world px.
      const scale = PET_SIZE / TEXTURE;
      img
        .setVisible(f.alpha > 0)
        .setAlpha(f.alpha)
        .setPosition(this.x, this.y - lift)
        .setScale(((spun?.flip ?? this.flip) ? -1 : 1) * sx * scale, sy * scale)
        .setRotation(tilt)
        .setDepth(f.depth(this.y));
      if (proc) img.setTint(mixTint(this.procColor, proc * 0.8));
      else img.clearTint();
      const face = (spun?.flip ?? this.flip) ? -1 : 1;
      const base = this.poseBase(face, lift, tilt, sx, sy);
      this.drawAura(f, base, drawn, face, lift);
    }
    // Its shadow on the ground, smaller as it rises.
    const shade = petShade(lift);
    // A Shellkin's its shell's on the floor, as in the Lobby (pet-art.ts,
    // SHELLKIN_SHADOW); the others' as always.
    const span = petShadowSpan(this.skin, parts ? this.anim.view : drawn),
      face = parts ? this.anim.face : (spun?.flip ?? this.flip) ? -1 : 1,
      // (In the art's units, so it grows and shrinks with the pet.)
      sw = ((span ? span.rx * 2 : 59) * PET_SIZE) / 100;
    // (A Shellkin's its own depth, 4:1, not the ground's: seen from
    // nearly above, that rose behind its shell, over its top.)
    const sh = span
      ? ((span.ry * 2 * PET_SIZE) / 100) * shade
      : sw * f.flat * 1.6 * shade;
    f.ground.fillStyle(0x081f19, 0.3 * f.alpha * shade).fillEllipse(
      this.x + (span ? (span.cx * face * PET_SIZE) / 100 : 0),
      // (A Shellkin's feet stand inside it, its front edge just past them.)
      this.y + (span ? (span.front * PET_SIZE) / 100 - sh / 2 : 0),
      sw * shade,
      sh,
    );
    const cy = this.y - lift - PET_SIZE * 0.4;
    if (proc && !f.reduced)
      f.fx.glow(this.x, cy, 26 + 20 * (1 - proc), this.procColor, 0.5 * proc);
    // Its glow, then what it gives off: that only where the battle has room.
    if (f.alpha < 1) return;
    if (this.skin.glow && f.aura !== "none") {
      const pulse = 0.7 + Math.sin(t * 2) * 0.15;
      const color = this.skin.shimmer
        ? lerpColor(
            colorNumber(this.skin.colors.body),
            colorNumber(this.skin.colors.body2 ?? this.skin.glow),
            (Math.sin(t * 1.6) + 1) / 2,
          )
        : colorNumber(this.skin.glow);
      f.fx.glow(this.x, this.y - lift - 6, 21, color, 0.32 * pulse, true);
    }
    if (f.reduced || !f.ambient) return;
    // (A Mythical's head sprites take the place of its particles.)
    const effect = this.skin.mythic ? undefined : this.skin.effect;
    if (effect) {
      const look = PARTICLES[effect];
      f.fx.trail(
        `pet-fx-${this.id}`,
        this.skin.rarity === "epic" ? 0.7 : 0.5,
        () =>
          f.fx.burst({
            x: this.x + (Math.random() - 0.5) * 22,
            y: this.y - 2,
            z: 10 + lift + Math.random() * 16,
            count: 1,
            kind: look.kind,
            color: look.colors(this.skin),
            speed: [4, 14],
            up: [14, 30],
            life: [0.7, 1.1],
            size: [1.6, 2.6],
            grav: look.kind === "debris" ? 30 : -6,
            drag: 2,
          }),
      );
    }
    if (this.skin.trail && moving && !this.gait.airborne) {
      const color = colorNumber(this.skin.glow ?? this.skin.colors.trim);
      f.fx.trail(`pet-trail-${this.id}`, 0.09, () =>
        f.fx.burst({
          x: this.x,
          y: this.y,
          z: 3,
          count: 1,
          kind: "mote",
          color,
          speed: [0, 6],
          up: [2, 8],
          life: [0.35, 0.5],
          size: [1.8, 2.6],
          drag: 4,
        }),
      );
    } else if (this.skin.trail && this.gait.airborne && moving) {
      const color = colorNumber(this.skin.glow ?? this.skin.colors.trim);
      f.fx.trail(`pet-trail-${this.id}`, 0.09, () =>
        f.fx.burst({
          x: this.x,
          y: this.y,
          z: lift + 4,
          count: 1,
          kind: "mote",
          color,
          speed: [0, 6],
          up: [-4, 4],
          life: [0.35, 0.5],
          size: [1.8, 2.6],
          drag: 4,
        }),
      );
    }
  }
  /**
   * Each part's image placed by its joint's matrix: the pet's ground point,
   * lift, tilt and squash, then the bone, then the part in the art's units.
   * Back to front by a hair of depth each (a raised arm in front).
   */
  private drawParts(
    parts: readonly PetPart[],
    f: PetFrame,
    lift: number,
    tilt: number,
    sx: number,
    sy: number,
    proc: number,
  ) {
    const base = this.poseBase(this.anim.face, lift, tilt, sx, sy);
    const mats = this.anim.matrices(this.mats);
    const tint = proc ? mixTint(this.procColor, proc * 0.8) : 0;
    // Another view's parts, shown last frame before a turn: hidden.
    if (this.shown !== parts) {
      this.shown?.forEach((p) => this.images.get(p)?.setVisible(false));
      this.shown = parts;
    }
    const depth = f.depth(this.y);
    let i = 0;
    for (const part of partsInOrder(parts, this.anim, this.order)) {
      const bone = mats[part.layer];
      // (Art units per texture px: whatever it was painted at.)
      const u = part.w / part.image.width;
      const m = mul(bone ? mul(base, bone) : base, [
        u,
        0,
        0,
        u,
        part.x,
        part.y,
      ]);
      const d = decompose(m);
      const image = this.images.get(part)!;
      image
        .setVisible(true)
        .setAlpha(f.alpha * this.anim.pose[part.layer].shown)
        .setPosition(d.x, d.y)
        .setRotation(d.rotation)
        .setScale(d.sx, d.sy)
        .setDepth(depth + i++ * 1e-7);
      if (tint) image.setTint(tint);
      else image.clearTint();
    }
    this.drawAura(f, base, this.anim.view, this.anim.face, lift, {
      accTop: mats.accTop,
      body: mats.body,
    });
  }
  /** The art's units (its 100, feet at 50, 92) to the world, as posed. */
  private poseBase(
    face: number,
    lift: number,
    tilt: number,
    sx: number,
    sy: number,
  ): Mat {
    const k = PET_SIZE / 100,
      c = Math.cos(tilt),
      s = Math.sin(tilt),
      ax = face * sx * k,
      ay = sy * k;
    // translate(x, y - lift) · rotate(tilt) · scale(ax, ay) · translate(-50, -92)
    return [
      c * ax,
      s * ax,
      -s * ay,
      c * ay,
      this.x - (c * ax * 50 - s * ay * 92),
      this.y - lift - (s * ax * 50 + c * ay * 92),
    ];
  }
  /**
   * A Mythical's aura and head sprites (mythic-fx.ts) round it, `base` its
   * pose and `bones` its parts' (none as one picture): moving, or with
   * Reduce motion held at one moment (mythic-still.ts).
   */
  private drawAura(
    f: PetFrame,
    base: Mat,
    view: PetView,
    face: number,
    lift: number,
    bones: { accTop?: Mat; body?: Mat } = {},
  ) {
    if (!this.skin.mythic || f.aura === "none" || f.alpha < 1) return;
    const still = f.aura === "still";
    if (still) mythicStill(this.skin, view, this.sprites);
    else
      mythicSprites(
        this.skin,
        f.fx.time,
        { view, moving: this.going },
        this.sprites,
      );
    drawMythicInFight(
      f.fx,
      this.sprites,
      still ? MYTHIC_STILL_S : f.fx.time,
      base,
      bones,
      // Its aura where it stands: its spot and facing, never its pose.
      this.poseBase(face, 0, 0, 1, 1),
      lift,
    );
  }
  destroy() {
    this.destroyed = true;
    this.image?.destroy();
    this.image = undefined;
    this.images.forEach((i) => i.destroy());
    this.images.clear();
    this.parts = undefined;
  }
}

/** A standing pet's view for its champion's facing. */
const CHAMPION_VIEW: Record<ReturnType<typeof facing>, BossView> = {
  up: "back",
  down: "front",
  left: "left",
  right: "right",
};

function lerpColor(a: number, b: number, t: number) {
  const ch = (c: number, s: number) => (c >> s) & 255;
  const m = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * t);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}
/** A tint that pulls the art toward `color` by t (white = no change). */
function mixTint(color: number, t: number) {
  return lerpColor(0xffffff, color, t);
}
/** A pet's seed from its owner's id (so a team's pets never blink in step). */
function hashId(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++)
    h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}
