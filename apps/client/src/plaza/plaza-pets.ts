/**
 * Pets in the Plaza (docs/pets.md): the pet that follows someone trots
 * after them here too, a little behind the way they face, as it does in a
 * match (pets/pet-follow.ts). Their profile says which pet and skin
 * (PlazaProfile.pet, read by the server from the database); the Plaza has
 * no fights, so no powers.
 *
 * Cheap for a crowd of forty: one picture (painted once per skin,
 * pets/pet-paint.ts) and one shadow each, depth-sorted with everyone else
 * (plaza-depth.ts). A skin's glow and particles show here too
 * (pets/pet-fx.ts: a few small pictures a frame). With Reduce motion it
 * stands still beside its person; it still follows them. It keeps out of what is solid, as its
 * person does: never in the pond or a wall. Like its person it shows its
 * face walking down, its back walking up and its side walking across
 * (plaza-view.ts), and its face again once it stands a moment.
 */
import { dark } from "../pets/pet-colour";
import { PetTrail } from "../pets/pet-trail";
import {
  PET_SKIN_BY_ID,
  type PetSkin,
} from "../../../../packages/shared/src/pets";
import { TIER_COLORS } from "../../../../packages/shared/src/cosmetic-tier";
import { plazaCollide } from "../../../../packages/shared/src/plaza";
import {
  PET_PAINT_RES,
  paintPet,
  paintPetParts,
  type PetPart,
  type PetParts,
} from "../pets/pet-paint";
import {
  PET_VIEWS,
  petParticleSpots,
  petShadowSpan,
  type PetView,
} from "../pets/pet-art";
import {
  drawPetGlow,
  drawPetParticles,
  paintPetFx,
  type PetFx,
} from "../pets/pet-fx";
import { mythicSprites, type MythicSprite } from "../pets/mythic-fx";
import { drawWithMythic, type PetStand } from "../pets/mythic-fx-canvas";
import { drawStillPet } from "../pets/mythic-still";
import { drawRigParts } from "../pets/rig-canvas";
import {
  stepPlazaView,
  type PlazaView,
  type PlazaViewState,
} from "./plaza-view";
import {
  trickSeconds,
  PetAnimator,
  partsInOrder,
  spinTurn,
  trickPose,
  type Mat,
  type PetBone,
  type PetTrick,
} from "../pets/pet-rig";
export { PET_TRICK_SECONDS, trickPose, type PetTrick } from "../pets/pet-rig";
import { PetRoam, stroll } from "../pets/pet-roam";
import {
  PET_FOLLOW_SCALE,
  PetGait,
  petLift,
  petShade,
  trickLift,
} from "../pets/pet-gait";
export { petLift } from "../pets/pet-gait";
import { PLAZA_SPRITE_PX } from "./plaza-cosmetics";
import { petSkinName } from "../cosmetic-names";
import { canvasDisplay } from "../canvas-fonts";

/**
 * The pet's box in Plaza px (the art's 100 units). The drawn pet fills
 * about 80% of it: three fifths of a fighter, as in a match.
 */
export const PLAZA_PET_PX = Math.round(
  PLAZA_SPRITE_PX * 0.62 * PET_FOLLOW_SCALE,
);
/** How far behind its person it stands, and a step nearer the viewer. */
export const PLAZA_PET_BEHIND = 40;
const PLAZA_PET_NEAR = 6;
/**
 * At most this many pets move part by part (the nearest you, yours
 * first); the rest of a crowd are one picture each. Forty pets in parts
 * took some 6.5 ms a frame in Chromium drawing without a graphics card,
 * against 1.8 ms as forty pictures (measured 4 Dec): a dozen in parts
 * add about 1.4 ms to that. Low graphics draws every pet as a picture.
 */
export const PET_RIG_MAX = 12;
/** Further than this (a teleport, joining): it is just there. */
const SNAP = 320;
/**
 * The longest step a pet takes in one frame (seconds). It moves by the
 * time that really passed, as its person does, so a slow phone's long
 * frames don't leave it behind; past this (a frame of a quarter second,
 * 4 fps) it eases after them instead of leaping.
 */
export const PET_STEP_MAX = 0.25;
/**
 * Its errands (pet-roam.ts): well-behaved at heel (owner, 4 Dec: "đứng
 * ngoan ngoãn hơn"), its first errand after 5 s of its person standing
 * still and then one every 9–16 s: a stroll at about a quarter of a
 * walker's pace to a spot 34–60 px round them (a step or two past their
 * shadow, the ground's depth halving up and down), or a trick at heel.
 */
/** Open ground: walls, houses, trees, the pond leave a pet standing here. */
function plazaGround(x: number, y: number) {
  const b = plazaCollide({ x, y });
  return Math.abs(b.x - x) < 0.5 && Math.abs(b.y - y) < 0.5;
}
export const PET_ROAM = {
  after: 5,
  rest: [9, 16],
  near: 34,
  far: 60,
  speed: 55,
  depth: 0.55,
} as const;

/** Who a pet follows: a body in the Plaza. */
export interface PetOwner {
  x: number;
  y: number;
  /** Which way they face: 1 right, -1 left. */
  face: number;
}
/** What a pet does when its person emotes (PLAZA_EMOTES). */
export function petTrickFor(emote: string): PetTrick {
  if (emote === "👋") return "hop";
  if (emote === "❤️") return "love";
  if (emote === "😂") return "giggle";
  if (emote === "💃") return "dance";
  return "cheer";
}
/** ...and for a pair emote with someone (PLAZA_PAIR_EMOTES). */
export function petTrickForPair(kind: string): PetTrick {
  if (kind === "hug") return "love";
  if (kind === "dance") return "dance";
  return "hop";
}
/** Seconds a name tag shows after a tap. */
export const PET_TAG_SECONDS = 2.4;
/**
 * Two pets this close (Plaza px) say hello, once in this long (s), when
 * both their people have stood this long (s). A hello begun while one still
 * walked, or while the server's correction still slid them into place, was
 * dropped a frame later as they "set off", and the next was 25 s away.
 */
export const PET_MEET = { reach: 56, every: 25, stood: 0.4 } as const;

let petCount = 0;

/** The look a profile asks for (PlazaProfile.pet). */
export type PetWish = { species: string; skin: string } | null | undefined;

export class PlazaPet {
  readonly skin: PetSkin;
  x = NaN;
  y = NaN;
  /** Faces right (the art faces left). */
  flip = false;
  lift = 0;
  moving = false;
  /** What it shows its name as: its skin's, or the pet's for Classic. */
  readonly label: string;
  trick: PetTrick | null = null;
  trickT = 0;
  trickLen = 0;
  /** Where it looks during a trick (a friend it greets), or none. */
  lookX: number | null = null;
  /**
   * The trick under way is its own (an errand's, or a hello to a pet it
   * met), not one asked of it (a tap, its person's emote): its person
   * setting off ends it, and it follows.
   */
  ownTrick = false;
  /** Seconds its name tag still shows (a tap). */
  tagT = 0;
  /** Seconds until it may greet another pet again. */
  greetCd = 0;
  /** Its person stands long enough for a hello to play to its end. */
  private settled = false;
  /** Its picture in each view, as each is painted. */
  private art: Partial<Record<PetView, HTMLCanvasElement>> = {};
  /** Which way it shows itself (plaza-view.ts: as its person does). */
  view: PetView = "front";
  private heading: PlazaViewState = {};
  /** Its skin's glow and particles (pets/pet-fx.ts), once painted. */
  private fx?: PetFx;
  /** Its parts, to move like a fighter (pets/pet-rig.ts); once asked for. */
  private parts?: PetParts;
  private partsAsked = false;
  /** Its walk, breath, blinks and tricks, part by part. */
  readonly anim: PetAnimator;
  private mats: Partial<Record<PetBone, Mat>> = {};
  /** A Mythical's sprites this frame (pets/mythic-fx.ts), reused. */
  private sprites: MythicSprite[] = [];
  /** A Legendary's or a Mythical's trail as it runs (pets/pet-trail.ts). */
  private trail = new PetTrail();
  private order: PetPart[] = [];
  private speed = 0;
  private side = -1;
  private pose = { lift: 0, tilt: 0, sx: 1, sy: 1 };
  /** Its own wanders while its person stands (pet-roam.ts). */
  readonly roam: PetRoam;
  /** Flying while its person moves, or on the ground (pet-gait.ts). */
  readonly gait: PetGait;
  /** Where its person was last frame (to tell whether they move). */
  private ox = NaN;
  private oy = NaN;
  constructor(skin: PetSkin) {
    this.skin = skin;
    this.gait = new PetGait(skin);
    this.roam = new PetRoam(PET_ROAM, petCount + 1, skin.species);
    this.label = petSkinName(skin);
    this.anim = new PetAnimator(skin, ++petCount);
    for (const view of PET_VIEWS)
      void paintPet(skin, view).then((c) => {
        if (c) this.art[view] = c;
      });
    void paintPetFx(skin).then((fx) => (this.fx = fx));
  }
  /** Its parts are painted: it moves part by part (not with Reduce motion or at Low). */
  get rigged() {
    return !!this.parts;
  }
  /** Painted and placed: something to draw. */
  get ready() {
    return !!this.art.front && Number.isFinite(this.x);
  }
  /** Do `trick` now, for `seconds` (its usual length otherwise). */
  play(
    trick: PetTrick,
    seconds = trickSeconds(trick, this.skin.species),
    lookX?: number,
  ) {
    this.trick = trick;
    this.trickT = this.trickLen = Math.max(0.1, seconds);
    this.lookX = lookX ?? null;
    this.ownTrick = lookX !== undefined;
  }
  /** Busy with a trick (it doesn't start another greeting meanwhile). */
  get busy() {
    return this.trickT > 0;
  }
  /** Free to say hello to a pet it meets (PET_MEET). */
  get sociable() {
    return this.ready && !this.busy && this.greetCd <= 0 && this.settled;
  }
  /** Say hello to `o` if they meet: both turn to each other with a heart. */
  greet(o: PlazaPet): boolean {
    if (!this.sociable || !o.sociable) return false;
    if (Math.hypot(o.x - this.x, o.y - this.y) > PET_MEET.reach) return false;
    this.play("love", undefined, o.x);
    o.play("love", undefined, this.x);
    this.greetCd = o.greetCd = PET_MEET.every;
    return true;
  }
  /** Follow its person one frame (`dt` seconds, `time` seconds). */
  step(o: PetOwner, dt: number, time: number, reduced: boolean) {
    if (o.face) {
      const side = o.face > 0 ? -1 : 1;
      // Its person turned round: back to heel, on its new side.
      if (side !== this.side) this.roam.reset();
      this.side = side;
    }
    const tx = o.x + this.side * PLAZA_PET_BEHIND,
      ty = o.y + PLAZA_PET_NEAR;
    if (
      !Number.isFinite(this.x) ||
      Math.hypot(tx - this.x, ty - this.y) > SNAP
    ) {
      this.x = tx;
      this.y = ty;
      this.gait.reset();
      this.ox = o.x;
      this.oy = o.y;
    }
    // Its person on the move (a walk, not a teleport): a flier takes off.
    const ov = Number.isFinite(this.ox)
      ? Math.hypot(o.x - this.ox, o.y - this.oy) / Math.max(1e-3, dt)
      : 0;
    this.ox = o.x;
    this.oy = o.y;
    const x0 = this.x,
      y0 = this.y;
    // Its person stood still a while: it potters about them (pet-roam.ts);
    // never with Reduce motion. A trick under way holds it where it is.
    const roam = reduced
      ? (this.roam.reset(), null)
      : this.roam.step(
          o.x,
          o.y,
          this.x,
          this.y,
          dt,
          this.trickT > 0,
          plazaGround,
        );
    // (With Reduce motion nothing cuts a trick short: pet-roam.ts rests.)
    this.settled = reduced || this.roam.stillT >= PET_MEET.stood;
    // Its person set off (roam's still time starts again): a trick of its
    // own ends there and it trots after them. Left to run (a dance is 3 s),
    // it kept its face to you while they walked away, all the longer on a
    // slow phone, whose frames the Plaza caps at 0.05 s.
    if (
      !reduced &&
      this.ownTrick &&
      this.trickT > 0 &&
      this.roam.stillT === 0
    ) {
      this.trickT = 0;
      this.trick = null;
      this.lookX = null;
      this.ownTrick = false;
    }
    if (roam) {
      if (roam.walking && this.trickT <= 0) {
        const p = stroll(this.x, this.y, roam.x, roam.y, PET_ROAM.speed, dt);
        // Something solid in the way: it stops short.
        if (plazaGround(p.x, p.y)) {
          this.x = p.x;
          this.y = p.y;
        } else this.roam.halt();
      }
      if (roam.trick) {
        this.play(roam.trick);
        this.ownTrick = true;
      }
    } else {
      const k = 1 - Math.exp(-Math.max(0, dt) / 0.15);
      this.x += (tx - this.x) * k;
      this.y += (ty - this.y) * k;
    }
    // Solid as the art: out of houses, trees, the fountain and the pond
    // (on the dock, kept on its planks), as a walker is (plazaCollide).
    plazaCollide(this);
    // How it really moved (a wall it is pressed against holds it still).
    const dx = this.x - x0,
      dy = this.y - y0;
    const v = Math.hypot(dx, dy) / Math.max(1e-3, dt);
    this.moving = v > 20;
    // Its trail as it runs, as in a fight (none with Reduce motion).
    if (this.skin.trail)
      this.trail.step(dt, this.x, this.y, this.moving && !reduced);
    // Face, back or side by how it moves, as its person; a trick keeps the
    // face it was made for.
    this.heading.vx = dx / Math.max(1e-3, dt);
    this.heading.vy = dy / Math.max(1e-3, dt);
    this.view = PET_VIEW[stepPlazaView(this.heading, dt, this.trickT > 0)];
    // Its pace in its own lengths a second, smoothed (feet step to it).
    this.speed +=
      ((this.moving ? v : 0) / PLAZA_PET_PX - this.speed) *
      Math.min(1, dt * 12);
    // A flier flies while its person goes (or it catches up with them),
    // and lands at heel; on errands of its own it walks (pet-gait.ts).
    this.gait.step(
      ov > 25 ||
        (!roam && this.moving && Math.hypot(tx - this.x, ty - this.y) > 24),
      dt,
      reduced,
    );
    if (Math.abs(dx) > 0.05) this.flip = dx > 0;
    else if (roam?.faceOwner && Math.abs(o.x - this.x) > 2)
      // At its spot it looks back at its person.
      this.flip = o.x > this.x;
    else if (!this.moving && !roam) this.flip = o.face > 0;
    this.tagT = Math.max(0, this.tagT - dt);
    this.greetCd = Math.max(0, this.greetCd - dt);
    if (this.trickT > 0) {
      this.trickT = Math.max(0, this.trickT - dt);
      if (this.lookX !== null && Math.abs(this.lookX - this.x) > 2)
        this.flip = this.lookX > this.x;
      if (this.trickT === 0) {
        this.trick = null;
        this.lookX = null;
      }
    }
    // A trick shows as a pose; with Reduce motion the pet stays put (its
    // hearts and name tag still show).
    const trick = this.trick;
    this.pose =
      trick && !reduced
        ? trickPose(
            trick,
            1 - this.trickT / this.trickLen,
            time,
            this.skin.species,
          )
        : { lift: 0, tilt: 0, sx: 1, sy: 1 };
    this.lift = reduced
      ? 0
      : trick
        ? trickLift(this.gait, this.pose.lift) + this.gait.lift(time)
        : petLift(this.skin, this.moving, time, !!this.parts, this.gait);
    if (!reduced && this.parts)
      this.anim.step({
        dt,
        t: time,
        // Aloft its feet hang instead of stepping.
        speed: this.speed * (1 - this.gait.air),
        flip: this.flip,
        airborne: this.gait.airborne || this.pose.lift > 4,
        air: this.gait.air,
        flight: this.gait.flight,
        trick,
        trickP: trick ? 1 - this.trickT / this.trickLen : 0,
        look: this.lookX !== null ? 1 : this.tagT > 0 ? 0 : null,
        view: this.view,
      });
  }
  /**
   * Its shadow and picture, standing at (x, y): moving part by part, or as
   * one still picture with Reduce motion and at Low graphics (`flat`).
   */
  draw(
    g: CanvasRenderingContext2D,
    time: number,
    reduced: boolean,
    flat = false,
  ) {
    // A spin turns it round through its sides, as one picture too (Low
    // graphics); with Reduce motion it doesn't spin.
    const turn =
      this.trick === "spin" && !reduced
        ? spinTurn(this.view, this.flip, 1 - this.trickT / this.trickLen)
        : null;
    // (A view still painting shows its face meanwhile.)
    const art = this.art[turn?.view ?? this.view] ?? this.art.front;
    if (!art || !Number.isFinite(this.x)) return;
    if (!reduced && !flat && !this.partsAsked) {
      this.partsAsked = true;
      // On a sharp screen, as finely as the fighters' pictures (plaza-
      // sprite.ts spriteScale: 2× past 1.25): about 5 px a Plaza px each.
      void paintPetParts(
        this.skin,
        (typeof devicePixelRatio === "number" ? devicePixelRatio : 1) > 1.25
          ? PET_PAINT_RES[1]
          : PET_PAINT_RES[0],
        true,
      ).then((p) => {
        if (!p) return;
        this.parts = p;
        this.anim.reset(this.flip, this.view);
      });
    }
    const rig = !reduced && !flat ? this.parts?.[this.anim.view] : undefined;
    const s = PLAZA_PET_PX,
      lift = this.lift,
      shade = petShade(lift);
    // Its shadow: a Shellkin's its shell's on the floor, as in the Lobby
    // (pet-art.ts, SHELLKIN_SHADOW), the others' as always.
    const span = petShadowSpan(
        this.skin,
        rig ? this.anim.view : (turn?.view ?? this.view),
      ),
      face = rig ? this.anim.face : (turn?.flip ?? this.flip) ? -1 : 1,
      // (In the art's units, so it grows and shrinks with the pet.)
      w = (((span?.rx ?? 25) * s) / 100) * shade,
      sx0 = span ? (span.cx * face * s) / 100 : 0,
      h = span ? ((span.ry * s) / 100) * shade : w * 0.36;
    g.fillStyle = `rgba(8,31,25,${0.28 * shade})`;
    g.beginPath();
    // (A Shellkin's feet stand inside it, its front edge just past them.)
    g.ellipse(
      this.x + sx0,
      this.y + (span ? (span.front * s) / 100 - h : 0),
      w,
      h,
      0,
      0,
      7,
    );
    g.fill();
    // Its trail behind it, on the ground.
    if (this.skin.trail && !reduced)
      this.trail.draw(
        g,
        this.skin.glow ?? this.skin.colors.trim,
        1.6,
        // A darker edge: the Plaza's floor is light.
        dark(this.skin.glow ?? this.skin.colors.trim, 0.35),
      );
    const t = reduced ? 0 : time;
    let tilt = this.pose.tilt,
      sx = this.pose.sx,
      sy = this.pose.sy;
    if (!reduced && !this.trick) {
      if (this.skin.motion === "sway") tilt = Math.sin(t * 2.2) * 0.09;
      if (this.skin.motion === "wiggle") {
        sx = 1 + Math.sin(t * 5) * 0.04;
        sy = 1 - Math.sin(t * 5) * 0.04;
      }
      // (Moving part by part, it leans into its walk itself.)
      if (this.moving && !this.gait.airborne && !rig)
        tilt += (this.flip ? 1 : -1) * 0.06;
      // Flying across, it leans into its flight; it squashes as it lands
      // and crouches as it springs up (from its feet).
      if (this.view === "side")
        tilt += (this.flip ? 1 : -1) * 0.1 * this.gait.air;
      const q = this.gait.squash();
      sx *= q.sx;
      sy *= q.sy;
    }
    // Its skin's glow behind it and particles round it (pets/pet-fx.ts),
    // standing still with Reduce motion or as one picture (Low).
    const still = reduced || !rig,
      fxLift = (lift * 100) / s;
    if (this.fx) {
      g.save();
      g.translate(this.x, this.y);
      g.scale(s / 100, s / 100);
      g.translate(-50, -92);
      drawPetGlow(g, this.skin, this.fx, time, still, fxLift);
      g.restore();
    }
    // Where it stands: its spot and facing, never its pose (its aura; the
    // canvas is the Plaza's, s px to its 100 art units).
    let stand: PetStand | undefined;
    if (rig || this.skin.mythic) {
      g.save();
      g.translate(this.x, this.y);
      g.scale((face * s) / 100, s / 100);
      g.translate(-50, -92);
      stand = { ground: g.getTransform(), lift: (lift * 100) / s };
      g.restore();
    }
    g.save();
    g.translate(this.x, this.y - lift);
    if (tilt) g.rotate(tilt);
    if (rig) {
      // Its parts, each on its joint (art units: 100 to its box, the
      // ground at y = 92), turning through a turn rather than flipping.
      const k = s / 100;
      g.scale(this.anim.face * sx * k, sy * k);
      g.translate(-50, -92);
      const m = this.anim.matrices(this.mats);
      // A Mythical's aura and head sprites round its parts (mythic-fx.ts).
      mythicSprites(
        this.skin,
        time,
        {
          view: this.anim.view,
          moving: this.moving,
          idle: true,
          orbit: true,
          trick: this.trick,
          trickP: this.trickT > 0 ? 1 - this.trickT / this.trickLen : 0,
        },
        this.sprites,
      );
      drawWithMythic(
        g,
        this.sprites,
        time,
        { accTop: m.accTop, body: m.body },
        (after) =>
          drawRigParts(
            g,
            partsInOrder(rig, this.anim, this.order),
            m,
            this.anim.pose,
            after,
          ),
        stand,
      );
    } else {
      // One picture, a Mythical's aura round it held still.
      const k = s / 100;
      g.scale(face * sx * k, sy * k);
      g.translate(-50, -92);
      drawStillPet(
        g,
        this.skin,
        art,
        turn?.view ?? this.view,
        this.sprites,
        stand,
      );
    }
    g.restore();
    if (this.fx) {
      g.save();
      g.translate(this.x, this.y);
      g.scale(s / 100, s / 100);
      g.translate(-50, -92);
      drawPetParticles(
        g,
        this.fx,
        time,
        still,
        fxLift,
        petParticleSpots(this.skin, this.anim.view, this.anim.face < 0),
      );
      g.restore();
    }
    if (this.tagT > 0) this.drawTag(g, lift);
  }
  /**
   * Its name over it, for a moment after a tap: the skin's name in its
   * rarity's colour (as on the cards) with a rarity diamond before it, as
   * bare words with the thin dark outline the Plaza's names have. It sat in
   * a dark pill; the owner's rule (5 Dec) drops a box that is only there to
   * be read.
   */
  private drawTag(g: CanvasRenderingContext2D, lift: number) {
    const a = Math.min(1, this.tagT / 0.3),
      colour = petRarityColour(this.skin.rarity),
      y = this.y - lift - PLAZA_PET_PX * 0.92 - 10;
    g.save();
    g.globalAlpha = a;
    g.font = `400 15px ${canvasDisplay()}`;
    const text = this.label.toUpperCase(),
      tw = g.measureText(text).width,
      d = 4,
      gap = 5,
      x0 = this.x - (tw + d * 2 + gap) / 2,
      cy = y - 10;
    g.lineJoin = "round";
    g.miterLimit = 2;
    g.lineWidth = 2.6;
    g.strokeStyle = "rgba(11,16,32,.8)";
    // The rarity diamond.
    const cx = x0 + d;
    g.beginPath();
    g.moveTo(cx, cy - d);
    g.lineTo(cx + d, cy);
    g.lineTo(cx, cy + d);
    g.lineTo(cx - d, cy);
    g.closePath();
    g.stroke();
    g.fillStyle = colour;
    g.fill();
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.strokeText(text, cx + d + gap, cy + 1);
    g.fillText(text, cx + d + gap, cy + 1);
    g.restore();
  }
}

/** The pet's view for its heading (the side is the left view, mirrored by `flip`). */
const PET_VIEW: Record<PlazaView, PetView> = {
  down: "front",
  up: "back",
  left: "side",
};

/** A rarity's colour, as the Shop and the cards show it. */
export function petRarityColour(rarity: string) {
  return rarity === "mythical"
    ? TIER_COLORS.mythic
    : (TIER_COLORS[rarity as keyof typeof TIER_COLORS] ?? TIER_COLORS.common);
}

/**
 * Keep a body's pet as its profile wants: a new one for a new skin, none
 * when it has none (or a skin the game doesn't know). A profile that
 * doesn't say yet (`undefined`: the server hasn't read the database since
 * they came back) keeps the pet it has: back from the Lobby, your pet
 * blinked out until the read came, then back in (owner, 5 Dec).
 */
export function petFor(current: PlazaPet | null | undefined, wish: PetWish) {
  if (wish === undefined) return current ?? null;
  const skin = wish ? PET_SKIN_BY_ID[wish.skin] : undefined;
  if (!skin || skin.species !== wish?.species) return null;
  return current?.skin.id === skin.id ? current : new PlazaPet(skin);
}
