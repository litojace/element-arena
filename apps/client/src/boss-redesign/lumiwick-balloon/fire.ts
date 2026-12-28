// Fire with a body: locks of flame that sweep and curl like hair, white hot
// where they are thick and at the root, red where they thin out. Its tones
// step softly, as the game's own fire does (docs/skill-fire.md).
import type { Ctx } from "../kit/brush";
import { clamp, smooth } from "../kit/color";
import { tones } from "../kit/solid";
import { vec, viewAt } from "../kit/view";
import { curve, flow, tube, type Bead, type Field } from "../own-kit/field";
import { added } from "../own-kit/light";
import { paintField } from "../own-kit/march";
import { HEAT_TONES } from "./palette";

/** A lock of it from its root to its tip, as it shows on screen. */
export type Lock = [x: number, y: number, z: number, r: number][];

const HEAT = tones(HEAT_TONES);
/** How many steps its tones have, and how soft each is. */
const STEPS = 6;
const stepped = (heat: number) => {
  const at = clamp(heat) * STEPS,
    step = Math.floor(at);
  return (step + smooth(0.25, 0.75, at - step)) / STEPS;
};
const SCREEN = viewAt(0, 0, 0);
const TAU = Math.PI * 2;

/** How a lock licks: how far its tip swings, and where in the beat it starts. */
export interface Lick {
  swing: number;
  late: number;
}
/** The lock this far through its beat (0 to 1): a wave runs up it to its tip. */
export function licked(
  lock: Lock,
  { swing, late }: Lick,
  beat: number,
): Bead[] {
  const last = lock.length - 1;
  return lock.map(([x, y, z, r], i) => {
    const s = i / last,
      k = s * s * swing,
      wave = (beat + late - s * 0.55) * TAU;
    return {
      ...vec(
        x + Math.sin(wave) * k * 0.8,
        y + Math.sin(wave + 1.1) * k * 0.7,
        z,
      ),
      // It breathes: fatter as the wave goes through it.
      r: r * (1 + 0.07 * Math.sin(wave + 0.6) * (1 - s * 0.3)),
    };
  });
}
/** Locks as one body of fire, this far through their beat. */
export function paintFire(
  ctx: Ctx,
  locks: { lock: Lock; lick: Lick }[],
  beat: number,
  melts = 9,
) {
  const tubes = locks.map(({ lock, lick }) =>
      tube(curve(licked(lock, lick, beat), 32)),
    ),
    mass: Field = flow(tubes.map((t): [Field, number] => [t.field, melts]));
  paintField(
    ctx,
    mass,
    SCREEN,
    ({ p, seen }) => {
      let best = Infinity,
        on = tubes[0];
      for (const t of tubes) {
        const d = t.field(p.x, p.y, p.z);
        if (d < best) [best, on] = [d, t];
      }
      const place = on.place(p),
        way = clamp(place.way),
        // Tongues of brighter fire run up each lock and thin with it.
        strand = Math.sin(
          place.across * 5.2 + Math.sin(way * 5 - beat * TAU) * 0.8 + 0.6,
        ),
        facing = clamp(seen.z);
      return added(
        HEAT(
          stepped(
            0.2 +
              0.72 * facing ** 0.9 -
              0.34 * way ** 1.4 +
              0.1 * strand +
              0.1 * (1 - smooth(0, 0.35, way)),
          ),
        ),
        [255, 250, 214],
        smooth(0.72, 0.98, strand) * 0.4 * facing * (1 - way),
      );
    },
    { feel: 1.4 },
  );
}
