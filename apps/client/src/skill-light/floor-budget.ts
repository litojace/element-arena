import type Phaser from "phaser";
import { smoothstep } from "../animation/fade-curves";
import { myId } from "../app/app-state";
import type { Pt } from "../ultimate-fx/solids";

/**
 * How much light a fight's floor holds at once. One fighter's or two's is
 * drawn whole. From the third fighter on, each pool gives up its second layer;
 * and past a set area the faintest and farthest thin out first, the player's
 * own last. All of it ramps: no light is ever cut off.
 */

/** Most screens of pools' sprites a frame, both layers: the two widest kits'. */
export const FLOOR_SCREENS = 1.5;
/** And with more fighters than two, whose pools are one layer. */
const CROWD_SCREENS = 0.45;
/** Fighters whose light keeps both layers. */
const WHOLE_KITS = 2;
/** For so long after its last light a fighter still counts as lighting (ms):
 * a brawl's next volley must not start with both layers again, at its
 * brightest. */
const COUNTS_ON = 2500;
/** The second layer goes and comes back over this long (ms). */
const LAYER_GOES = 260,
  LAYER_COMES = 600;
/** The thinning works its way up from the faintest light to a full one over
 * this long (ms), so each takes several frames to go. */
const THINS = 1000;
/** The player's own light is worth more than any other's (at most 1). */
const OWN = 2;

export interface Room {
  /** How much of a pool there is room for, 0 to 1. */
  keep: number;
  /** How much of its second layer. */
  second: number;
}
interface Asked {
  worth: number;
  area: number;
}
const approach = (from: number, to: number, step: number) =>
  from < to ? Math.min(to, from + step) : Math.max(to, from - step);

/** The least worth that still has room, 0 when all of it has. */
export function leastWorth(asked: Asked[], room: number) {
  let used = 0;
  for (const { worth, area } of [...asked].sort((a, b) => b.worth - a.worth))
    if ((used += area) > room) return worth;
  return 0;
}

class FloorBudget {
  private now = -Infinity;
  /** This frame's pools, at their full size: the next frame is fitted to it. */
  private asked: Asked[] = [];
  /** When each fighter last gave light. */
  private kits = new Map<string, number>();
  private least = 0;
  private secondLayer = 1;

  constructor(private scene: Phaser.Scene) {}

  /** How much of what only High and Medium draw there is room for. */
  get second() {
    return this.secondLayer;
  }

  /** Room for a pool at `at`, whose sprite reaches `wide`, `light` strong. */
  room(now: number, at: Pt, wide: number, light: number, by?: string): Room {
    if (now !== this.now) this.nextFrame(now);
    if (by) this.kits.set(by, now);
    const { far, screens } = this.seen(at, wide),
      worth = by && by === myId ? OWN : Math.min(1, light) * (1 - 0.6 * far);
    this.asked.push({ worth, area: screens * (1 + this.second) });
    return {
      keep: this.least
        ? smoothstep(this.least * 0.75, this.least * 1.15, worth)
        : 1,
      second: this.second,
    };
  }

  private nextFrame(now: number) {
    const dt = Math.min(100, Math.max(0, now - this.now));
    for (const [id, last] of this.kits)
      if (now - last > COUNTS_ON) this.kits.delete(id);
    const crowd = this.kits.size > WHOLE_KITS,
      least = leastWorth(
        this.asked,
        CROWD_SCREENS + (FLOOR_SCREENS - CROWD_SCREENS) * this.second,
      );
    this.secondLayer = approach(
      this.second,
      crowd ? 0 : 1,
      dt / (crowd ? LAYER_GOES : LAYER_COMES),
    );
    this.least = approach(this.least, least, dt / THINS);
    this.asked = [];
    this.now = now;
  }

  /** How far from the middle of the screen (1: its corner or past it), and how
   * many screens one layer of it takes. */
  private seen(at: Pt, wide: number) {
    const { width, height, midPoint } = this.scene.cameras.main,
      zoom = this.scene.cameras.main.zoom || 1,
      off = Math.hypot(at.x - midPoint.x, at.y - midPoint.y) * zoom;
    return {
      far: Math.min(1, off / (Math.hypot(width, height) / 2)),
      screens: (4 * wide * wide * 0.78 * zoom * zoom) / (width * height),
    };
  }
}

const budgets = new WeakMap<Phaser.Scene, FloorBudget>();
export function floorBudget(scene: Phaser.Scene) {
  let budget = budgets.get(scene);
  if (!budget) budgets.set(scene, (budget = new FloorBudget(scene)));
  return budget;
}
