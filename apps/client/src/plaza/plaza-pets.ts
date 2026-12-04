/**
 * Pets in the Plaza (docs/pets.md): the pet that follows someone trots
 * after them here too, a little behind the way they face, as it does in a
 * match (pets/pet-follow.ts). Their profile says which pet and skin
 * (PlazaProfile.pet, read by the server from the database); the Plaza has
 * no fights, so no powers.
 *
 * Cheap for a crowd of forty: one picture (painted once per skin,
 * pets/pet-paint.ts) and one shadow each, depth-sorted with everyone else
 * (plaza-depth.ts). No particles or glows: a skin's rarity shows in the
 * picture, and in a match. With Reduce motion it stands still beside its
 * person; it still follows them. It keeps out of what is solid, as its
 * person does: never in the pond or a wall.
 */
import {
  PET_SKIN_BY_ID,
  type PetSkin,
} from "../../../../packages/shared/src/pets";
import { plazaCollide } from "../../../../packages/shared/src/plaza";
import { PET_TEXTURE, paintPet } from "../pets/pet-paint";
import { PLAZA_SPRITE_PX } from "./plaza-cosmetics";

/**
 * The pet's box in Plaza px (the art's 100 units). The drawn pet fills
 * about 80% of it: three fifths of a fighter, as in a match.
 */
export const PLAZA_PET_PX = Math.round(PLAZA_SPRITE_PX * 0.62);
/** How far behind its person it stands, and a step nearer the viewer. */
export const PLAZA_PET_BEHIND = 40;
const PLAZA_PET_NEAR = 6;
/** Further than this (a teleport, joining): it is just there. */
const SNAP = 320;

/** Who a pet follows: a body in the Plaza. */
export interface PetOwner {
  x: number;
  y: number;
  /** Which way they face: 1 right, -1 left. */
  face: number;
}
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
  private art?: HTMLCanvasElement;
  private side = -1;
  constructor(skin: PetSkin) {
    this.skin = skin;
    void paintPet(skin).then((c) => {
      this.art = c;
    });
  }
  /** Painted and placed: something to draw. */
  get ready() {
    return !!this.art && Number.isFinite(this.x);
  }
  /** Follow its person one frame (`dt` seconds, `time` seconds). */
  step(o: PetOwner, dt: number, time: number, reduced: boolean) {
    if (o.face) this.side = o.face > 0 ? -1 : 1;
    const tx = o.x + this.side * PLAZA_PET_BEHIND,
      ty = o.y + PLAZA_PET_NEAR;
    if (
      !Number.isFinite(this.x) ||
      Math.hypot(tx - this.x, ty - this.y) > SNAP
    ) {
      this.x = tx;
      this.y = ty;
    }
    const k = 1 - Math.exp(-Math.max(0, dt) / 0.15),
      x0 = this.x,
      y0 = this.y;
    this.x += (tx - this.x) * k;
    this.y += (ty - this.y) * k;
    // Solid as the art: out of houses, trees, the fountain and the pond
    // (on the dock, kept on its planks), as a walker is (plazaCollide).
    plazaCollide(this);
    // How it really moved (a wall it is pressed against holds it still).
    const dx = this.x - x0,
      dy = this.y - y0;
    this.moving = Math.hypot(dx, dy) / Math.max(1e-3, dt) > 20;
    if (Math.abs(dx) > 0.05) this.flip = dx > 0;
    else if (!this.moving) this.flip = o.face > 0;
    this.lift = reduced ? 0 : petLift(this.skin, this.moving, time);
  }
  /** Its shadow and picture, standing at (x, y). */
  draw(g: CanvasRenderingContext2D, time: number, reduced: boolean) {
    const art = this.art;
    if (!art || !Number.isFinite(this.x)) return;
    const s = PLAZA_PET_PX,
      lift = this.lift,
      shade = Math.max(0.4, 1 - lift / 30),
      w = (this.skin.species === "shellkin" ? 17 : 13) * shade;
    g.fillStyle = `rgba(8,31,25,${0.28 * shade})`;
    g.beginPath();
    g.ellipse(this.x, this.y, w, w * 0.36, 0, 0, 7);
    g.fill();
    const t = reduced ? 0 : time;
    let tilt = 0,
      sx = 1,
      sy = 1;
    if (!reduced) {
      if (this.skin.motion === "sway") tilt = Math.sin(t * 2.2) * 0.09;
      if (this.skin.motion === "wiggle") {
        sx = 1 + Math.sin(t * 5) * 0.04;
        sy = 1 - Math.sin(t * 5) * 0.04;
      }
      if (this.moving && this.skin.motion !== "float")
        tilt += (this.flip ? 1 : -1) * 0.06;
    }
    g.save();
    g.translate(this.x, this.y - lift);
    if (tilt) g.rotate(tilt);
    g.scale((this.flip ? -1 : 1) * sx, sy);
    // The art's feet are at 92% of its box (pet-art.ts).
    g.drawImage(art, 0, 0, PET_TEXTURE, PET_TEXTURE, -s / 2, -s * 0.92, s, s);
    g.restore();
  }
}

/** How high it is off the ground this frame (px), by its skin's motion. */
export function petLift(skin: PetSkin, moving: boolean, t: number) {
  const m = skin.motion;
  if (m === "float") return 7 + Math.sin(t * 2.4) * 2.5;
  if (moving) return Math.abs(Math.sin(t * 11)) * 4;
  if (m === "hop") return Math.max(0, Math.sin(t * 3.2)) ** 3 * 5;
  return (Math.sin(t * 3) + 1) * 0.8;
}

/**
 * Keep a body's pet as its profile wants: a new one for a new skin, none
 * when it has none (or a skin the game doesn't know).
 */
export function petFor(current: PlazaPet | null | undefined, wish: PetWish) {
  const skin = wish ? PET_SKIN_BY_ID[wish.skin] : undefined;
  if (!skin || skin.species !== wish?.species) return null;
  return current?.skin.id === skin.id ? current : new PlazaPet(skin);
}
