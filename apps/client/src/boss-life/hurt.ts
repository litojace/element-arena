/** How long a hit rocks a boss's body, in seconds. */
const FLINCH_SECONDS = 0.24;
/** How much of a flinch pulls the hurt face. */
const FACE_FROM = 0.3;
/** The least a face stays, hurt or casting, before a hit may change it. */
const FACE_HOLD = 0.3;

/** What a boss's pose reads of its hits. */
export interface HurtCue {
  /** 1 as a hit lands, fading to 0: the flinch. */
  hurt: number;
  /** Its hurt face is on, held; a still picture leaves it to the flinch. */
  hurtFace?: boolean;
}
/**
 * Whether a boss puts on its hurt face over the one it wears now. A stunned
 * boss stays dizzy: a hit then only squashes and flashes it.
 */
export const showsHurt = (c: HurtCue, face: string) =>
  face !== "dizzy" && (c.hurtFace ?? c.hurt > FACE_FROM);

/**
 * A boss's answer to being hit, from its health alone: one for every boss. The
 * flinch follows each hit; the face changes no faster than an eye can read it,
 * or four friends' hits would flip it back and forth.
 */
export class BossHurt {
  private hp = 0;
  private age = Infinity;
  private face = false;
  private faceAge = Infinity;

  reset(hp: number) {
    this.hp = hp;
    this.age = this.faceAge = Infinity;
    this.face = false;
  }
  /** `stunned`: it wears its dizzy face, so no hurt one is held under it. */
  sample(hp: number, dt: number, stunned: boolean): Required<HurtCue> {
    this.age = hp < this.hp && hp > 0 ? 0 : this.age + dt;
    this.hp = hp;
    const hurt = Math.max(0, 1 - this.age / FLINCH_SECONDS),
      face = hurt > FACE_FROM;
    this.faceAge += dt;
    if (stunned) {
      this.face = false;
      this.faceAge = Infinity;
    } else if (face !== this.face && this.faceAge >= FACE_HOLD) {
      this.face = face;
      this.faceAge = 0;
    }
    return { hurt, hurtFace: this.face };
  }
}
