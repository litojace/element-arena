/**
 * The eighth note in Fawnfare's fork while a panel shows it: gold from the
 * first moment, its prongs humming for as long as the note is heard, and
 * small rings going out from their tips. A still picture is its first
 * moment: gold, nothing moving. With Reduce motion it stays so.
 */
import type Phaser from "phaser";
import { reducedMotion } from "../../../reduced-motion";
import type { ForkSound } from "../../fawnfare/fork-sound";
import { ramp } from "../../fawnfare/step-line";

/** How long the hum takes to come up and to die away (s). */
const RISE = 0.2,
  DIES = 5.5;
/** Its rings: one this often, each this long (s), from and to (rig units). */
const RINGS = { every: 0.42, life: 1, from: 3, to: 19, width: 1.5 };
const RING_COLOUR = 0xfff6e6;
const RING_EDGE = 0x4d2f1b;

export class LastingNote {
  private start?: number;
  private age = 0;

  /** The fork's sound at `now` (ms), counted from the first it is asked. */
  at(now: number): ForkSound {
    this.start ??= now;
    this.age = (now - this.start) / 1000;
    const hum = reducedMotion()
      ? 0
      : ramp(this.age / RISE) * (1 - ramp(this.age / DIES));
    return { gold: 1, hum };
  }

  /** The rings round the fork's tips, `unit` of the layer's px a rig unit. */
  drawRings(
    g: Phaser.GameObjects.Graphics,
    tip: { x: number; y: number },
    hum: number,
    unit = 1,
  ) {
    if (hum <= 0) return;
    for (let born = 0; born <= this.age; born += RINGS.every) {
      const k = (this.age - born) / RINGS.life;
      if (k >= 1) continue;
      const radius = (RINGS.from + (RINGS.to - RINGS.from) * k) * unit;
      const alpha = Math.sin(Math.PI * k) * Math.min(1, hum * 1.6);
      g.lineStyle(RINGS.width * unit * 1.9, RING_EDGE, alpha * 0.55)
        .strokeCircle(tip.x, tip.y, radius)
        .lineStyle(RINGS.width * unit, RING_COLOUR, alpha)
        .strokeCircle(tip.x, tip.y, radius);
    }
  }
}
