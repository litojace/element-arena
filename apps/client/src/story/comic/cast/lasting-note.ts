/**
 * The eighth note while a panel shows Fawnfare's bump: a soft green light
 * where the two touch and a warm one at the tips of its buds, from the first
 * moment, and small rings going out from them for as long as the note is
 * heard. A still picture is its first moment,
 * and so it stays with Reduce motion.
 */
import type Phaser from "phaser";
import { reducedMotion } from "../../../reduced-motion";
import { ramp } from "../../fawnfare/step-line";

/** How long the hum takes to come up and to die away (s). */
const RISE = 0.2,
  DIES = 5.5;
/** Its rings: one this often, each this long (s), from and to (rig units). */
const RINGS = { every: 0.7, life: 1.2, from: 6, to: 40, width: 1.2 };
const RING_COLOUR = 0xfffbe0;

/** A soft light: how far it reaches (rig units) and how strong its middle is. */
interface Light {
  colour: number;
  radius: number;
  strength: number;
}
/** At the buds' tips, and where the two touch. */
const BUDS: Light = { colour: 0xfff6c9, radius: 7, strength: 0.5 };
const TOUCH: Light = { colour: 0xc6ff8f, radius: 24, strength: 0.62 };
/** How much of a light is there with no hum left in it. */
const RESTS = 0.65;
/** Discs a light is laid in: enough that no edge of one shows. */
const DISCS = 24;

type Pt = { x: number; y: number };

export class LastingNote {
  private start?: number;
  private age = 0;

  /**
   * All of it for this frame (`now`, ms): the lights on `g`, just under
   * Fawnfare, and the rings on `behind`, under whoever it touches too, so
   * none crosses a face.
   */
  draw(
    g: Phaser.GameObjects.Graphics,
    behind: Phaser.GameObjects.Graphics,
    now: number,
    at: { forkTip: Pt; brow: Pt },
  ) {
    this.start ??= now;
    this.age = (now - this.start) / 1000;
    const hum = reducedMotion()
      ? 0
      : ramp(this.age / RISE) * (1 - ramp(this.age / DIES));
    this.light(g, at.brow, TOUCH, hum);
    this.light(g, at.forkTip, BUDS, hum);
    this.rings(behind, at.forkTip, hum);
  }

  private light(
    g: Phaser.GameObjects.Graphics,
    { x, y }: Pt,
    { colour, radius, strength }: Light,
    hum: number,
  ) {
    const all = strength * (RESTS + (1 - RESTS) * hum);
    // Each disc adds its share, so the light falls off evenly to nothing.
    const each = 1 - (1 - all) ** (1 / DISCS);
    g.fillStyle(colour, each);
    for (let i = 1; i <= DISCS; i++) g.fillCircle(x, y, (radius * i) / DISCS);
  }

  /** Small rings going out from the buds' tips. */
  private rings(g: Phaser.GameObjects.Graphics, { x, y }: Pt, hum: number) {
    if (hum <= 0) return;
    for (let born = 0; born <= this.age; born += RINGS.every) {
      const k = (this.age - born) / RINGS.life;
      if (k >= 1) continue;
      g.lineStyle(
        RINGS.width,
        RING_COLOUR,
        Math.sin(Math.PI * k) * Math.min(1, hum * 1.6) * 0.9,
      ).strokeCircle(x, y, RINGS.from + (RINGS.to - RINGS.from) * k);
    }
  }
}
