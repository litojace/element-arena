/**
 * Shows a court's moving water (courts/court-water.ts): plain pictures just
 * over the painted ground, under every mark, warning and fighter. High and
 * Medium only: on Low and with Reduce motion the court is as painted.
 */
import type Phaser from "phaser";
import { hazardIn, type Hazard } from "@arena/shared";
import {
  SINK_SECONDS,
  hushed,
  swellAt,
  swellFrameAt,
  type CourtWater,
} from "../courts/court-water";

/** Over the floor (-10), under all else a battle lays on the ground. */
const DEPTH = -9.9;
/** An opacity that shows. */
const SEEN = 0.01;

export class CourtWaterRig {
  private water?: CourtWater;
  private images: Phaser.GameObjects.Image[] = [];
  /** How much of each pool's water is there (0..1). */
  private there = new Map<Hazard, number>();
  private last = 0;

  constructor(private scene: Phaser.Scene) {}

  /** The court now on show and its picture; undefined: none, or no water. */
  show(water: CourtWater | undefined, key: string) {
    for (const image of this.images) image.destroy();
    this.images = [];
    this.there.clear();
    this.water = undefined;
    if (!water || !this.scene.textures.exists(key)) return;
    this.water = water;
    const texture = this.scene.textures.get(key),
      { w, h } = water.frame;
    for (let i = 0; i < water.frames; i++) {
      const { x, y } = swellFrameAt(water, i);
      texture.add(`swell-${i}`, 0, x, y, w, h);
    }
    this.images = water.swells.map((s) =>
      this.scene.add
        .image(s.x, s.y, key, `swell-${s.frame}`)
        .setDepth(DEPTH)
        .setVisible(false),
    );
  }

  /** `clock` is the seconds into the round, as hazards count it (-1: none). */
  update(timeMs: number, clock: number, still: boolean) {
    const { water } = this;
    if (!water) return;
    const step = Math.min(0.1, Math.max(0, (timeMs - this.last) / 1000));
    this.last = timeMs;
    const eased = new Set<Hazard>();
    const view = this.scene.cameras.main.worldView;
    water.swells.forEach((s, i) => {
      const of = s.pool;
      if (!eased.has(of)) {
        eased.add(of);
        this.ease(of, clock, still, step);
      }
      const alpha = swellAt(s, timeMs / 1000) * s.strong * this.there.get(of)!,
        image = this.images[i]!,
        shows =
          alpha > SEEN &&
          Math.abs(s.x - view.centerX) < (view.width + water.frame.w) / 2 &&
          Math.abs(s.y - view.centerY) < (view.height + water.frame.h) / 2;
      image.setVisible(shows);
      if (shows) image.setAlpha(alpha);
    });
  }

  /** Bring a pool's water a step nearer to there, or to gone. */
  private ease(of: Hazard, clock: number, still: boolean, seconds: number) {
    const gone = still || (clock >= 0 && hushed(of, hazardIn(of, clock))),
      now = this.there.get(of) ?? 0,
      step = seconds / SINK_SECONDS;
    this.there.set(
      of,
      gone ? Math.max(0, now - step) : Math.min(1, now + step),
    );
  }
}
