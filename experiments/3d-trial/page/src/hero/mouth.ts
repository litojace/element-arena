import * as THREE from "three";
import { FEELINGS, type MouthShape, type SoundShape, spoken } from "./mouth-shape";
import type { Mood } from "./moods";

/** What a face needs of a mouth. */
export interface MouthMoves {
  feel(mood: Mood): void;
  /** Speaks this sound until the next; null: silent. */
  say(sound: SoundShape | null): void;
  update(dt: number): void;
  /** How far his jaw is down, 0..1. */
  readonly jaw: number;
}

/** The drawings of a mouth, in the order of a sheet's cells. */
const SHEET = { smile: 0, shout: 1, teeth: 2, oh: 3 } as const;
export type SheetMouth = keyof typeof SHEET;

const NEARLY_SHUT = 0.12;
/** How fast a mouth closes and opens, per second. */
const CLOSING = 16,
  OPENING = 11;

/** Mouths from a sheet of pictures: one closes before the next opens. They do not speak. */
export class PictureMouth implements MouthMoves {
  readonly uniforms = { mouth: { value: 0 }, gape: { value: 1 } };
  readonly jaw = 0;
  private now: SheetMouth = "smile";
  private next: SheetMouth = "smile";

  feel(mood: Mood) {
    this.next = mood.drawn;
  }

  say() {}

  update(dt: number) {
    const { mouth, gape } = this.uniforms;
    if (this.now !== this.next) {
      if (this.now !== "teeth") gape.value -= dt * CLOSING;
      if (this.now !== "teeth" && gape.value > NEARLY_SHUT) return;
      this.now = this.next;
      mouth.value = SHEET[this.now];
      gape.value = this.now === "teeth" ? 1 : NEARLY_SHUT;
    }
    gape.value = Math.min(1, Math.max(NEARLY_SHUT, gape.value + dt * OPENING));
  }
}

const NUMBERS = Object.keys(FEELINGS.rest) as (keyof MouthShape)[];
/** How fast it takes a new shape, per second: a feeling, a sound. */
const FEELS = 17,
  SPEAKS = 30;

/** A mouth drawn from numbers (mouth-ink.ts): it moves through every shape between, and speaks. */
export class DrawnMouth implements MouthMoves {
  readonly uniforms = {
    lips: { value: new THREE.Vector4() },
    inside: { value: new THREE.Vector4() },
    square: { value: 0 },
  };
  private feeling: MouthShape = FEELINGS.rest;
  private sound: SoundShape | null = null;
  private now: MouthShape = { ...FEELINGS.rest };

  constructor() {
    this.draw();
  }

  get jaw() {
    return Math.min(1, this.now.open);
  }

  feel(mood: Mood) {
    this.feeling = mood.mouth;
  }

  say(sound: SoundShape | null) {
    this.sound = sound;
  }

  update(dt: number) {
    const want = this.sound ? spoken(this.feeling, this.sound) : this.feeling,
      k = 1 - Math.exp(-dt * (this.sound ? SPEAKS : FEELS));
    for (const n of NUMBERS) this.now[n] += (want[n] - this.now[n]) * k;
    this.draw();
  }

  private draw() {
    const m = this.now;
    this.uniforms.lips.value.set(m.wide, m.curl, m.peak, m.skew);
    this.uniforms.inside.value.set(m.open, m.gap, m.teeth, m.tongue);
    this.uniforms.square.value = m.square;
  }
}
