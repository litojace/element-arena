// The light singes whoever carries it: small flames where the beam rests on a
// raider, one lick for each time it takes health. The Spire's Prismell alone.
import { isAscendant } from "../../../../../packages/shared/src/raid";
import type { Fx } from "../../fx-engine";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { clamp, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { GLASS } from "./palette";

/** The server takes health this often from a carrier (s; raid-prismatail.ts). */
const LICK = 0.5;
/** How long the flames take to catch, and to go out (s). */
const CATCH = 0.15,
  GO_OUT = 0.3;
/**
 * Two flames each side of the body, the nearer one taller; Low keeps those
 * (px from the body's middle). The face, the front and the feet stay clear.
 */
const FLAMES = [
  { across: 23, down: 14, tall: 34, wide: 8 },
  { across: 34, down: 17, tall: 21, wide: 6 },
];
/** How far a fighter may be drawn from where the server has it (px). */
const DRIFT = 90;
/** Outside to inside: dark edge, flame, its white-hot middle. */
const FLAME = [
  { color: 0x9c3a12, size: 1.22 },
  { color: 0xf6813c, size: 1 },
  { color: GLASS.sun[2], size: 0.5 },
];

/** How well each raider is alight, from 0 to 1. */
class Alight {
  private readonly strength = new Map<string, number>();
  private last = -1;

  follow(carriers: ReadonlySet<string>, clock: number) {
    const step = this.last < 0 ? 0 : clamp(clock - this.last, 0, 0.1);
    this.last = clock;
    for (const id of carriers)
      if (!this.strength.has(id)) this.strength.set(id, 0);
    for (const [id, was] of this.strength) {
      const now = clamp(
        was + (carriers.has(id) ? step / CATCH : -step / GO_OUT),
      );
      if (now > 0 || carriers.has(id)) this.strength.set(id, now);
      else this.strength.delete(id);
    }
    return this.strength;
  }
}
const all = new WeakMap<Fx, Alight>();

/**
 * The raiders a beam of the relay rests on: whoever is nearest to where one
 * ends. A fighter is drawn where the phone expects it, not where the server
 * had it when it drew the beam, so the two are never quite the same place.
 */
export function carriersOf({ state, boss }: Stage) {
  const { lightLinks = [], mirrors = [] } = state.raid!,
    raiders = state.players.filter((p) => !p.raidBoss && p.hp > 0),
    carriers = new Set<string>();
  for (const { tx, ty } of lightLinks) {
    const from = (at: { x: number; y: number }) =>
      Math.hypot(at.x - tx, at.y - ty);
    if ([boss, ...mirrors].some((glass) => from(glass) < 1)) continue;
    const nearest = raiders.reduce<(typeof raiders)[number] | undefined>(
      (best, p) => (best && from(best) <= from(p) ? best : p),
      undefined,
    );
    if (nearest && from(nearest) <= DRIFT) carriers.add(nearest.id);
  }
  return carriers;
}

/** One flame standing on (x, y): a drop with its tip blown to one side. */
const drop = (x: number, y: number, wide: number, tall: number, lean: number) =>
  Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * TAU,
      up = (1 - Math.cos(a)) / 2;
    return {
      x: x + Math.sin(a) * wide * (1 - up) ** 0.7 + lean * up * up,
      y: y - tall * up,
    };
  });

export function drawSinge(stage: Stage, clock: number) {
  if (!isAscendant(stage.state.raid!, "prismatail")) return;
  let alight = all.get(stage.fx);
  if (!alight) all.set(stage.fx, (alight = new Alight()));
  const strength = alight.follow(carriersOf(stage), clock),
    flames = stage.low ? FLAMES.slice(0, 1) : FLAMES;
  for (const p of stage.state.players) {
    const on = smooth(strength.get(p.id) ?? 0);
    if (on < 0.01) continue;
    stage.stand(p.y + WORLD_ART.fighterFeet + 1, (g) => {
      for (const side of [-1, 1])
        for (const [i, { across, down, tall, wide }] of flames.entries()) {
          // Each licks up once a tick, one after the other; held when calm.
          const beat = clock / LICK + 0.3 * i + 0.15 * side,
            lick = stage.calm
              ? 0.85
              : 0.7 + 0.3 * Math.sin((beat * TAU) / 2) ** 2;
          for (const { color, size } of FLAME)
            g.fillStyle(color, on).fillPoints(
              drop(
                p.x + side * across,
                p.y + down + 2 * size,
                wide * size,
                tall * lick * size,
                side * 5 * size,
              ),
              true,
            );
        }
    });
  }
}
