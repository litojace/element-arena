import { QUIP_MOVE_MS } from "../../apps/client/src/lobby-quips";
import { SELECTION_PREVIEW } from "../../apps/client/src/shop-preview-layout";
import {
  drawCollectionEntrance,
  drawCollectionVictory,
  playCollectionEntrance,
} from "../../apps/client/src/skins/collection-fx";
import { SPREAD_STEP } from "../../apps/client/src/skins/effect-spread";
import {
  rigEntrance,
  rigVictory,
} from "../../apps/client/src/skins/rig-piece-fx";
import {
  drawAnyParticle,
  stepParticle,
  type FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { recorder } from "../../tests/unit/fx-recorder";

export type EffectSlot = "entrance" | "victory";
type Particle = FxParticle & { age: number };

/** Paint fainter than this isn't seen on the menu's black. */
const FAINTEST = 0.08;
/** Frames as a phone draws them, in seconds. */
const FRAME = 1 / 50;
/** Random bursts are played this often; the widest play counts. */
const PLAYS = 6;
/** What a burst leaves in the air after the move is followed this long. */
const AFTER = 0.8;
const { scale } = SELECTION_PREVIEW;

/** Every entrance or victory a fighter can wear, sold or earned. */
export const wornEffects = (slot: EffectSlot) => [
  ...new Set([
    ...LOOK_ITEMS.filter((i) => i.slot === slot).map((i) => i.id),
    ...Object.entries(RAID_COSMETICS)
      .filter(([, item]) => item.slot === slot)
      .map(([id]) => id),
    ...REWARD_ITEMS.filter((i) => i.slot === slot).map((i) => i.id),
  ]),
];

/** The same "random" numbers for the same `seed`, while `run` runs. */
function seeded<T>(seed: number, run: () => T): T {
  const real = Math.random;
  let state = seed * 2654435761;
  Math.random = () => {
    state = (Math.imul(state ^ (state >>> 15), 2246822507) + 0x9e3779b9) | 0;
    return ((state ^ (state >>> 13)) >>> 0) / 2 ** 32;
  };
  try {
    return run();
  } finally {
    Math.random = real;
  }
}

/** One play on the Lobby's stage: the leftmost ink of each step, in rig units. */
function play(slot: EffectSlot, id: string) {
  const seconds = QUIP_MOVE_MS[slot === "entrance" ? "wave" : "victory"] / 1000,
    left: number[] = [];
  let particles: Particle[] = [],
    random = false;
  const emit = (p: FxParticle) => {
    random = true;
    particles.push({ ...p, age: 0 });
  };
  if (slot === "entrance" && !rigEntrance(emit, id, 0, 0, scale))
    playCollectionEntrance(emit, id, 0, 0, scale);
  for (let frame = 0; frame * FRAME < seconds + AFTER; frame++) {
    const t = frame * FRAME,
      r = recorder(FAINTEST),
      g = r.g as never;
    if (t < seconds) {
      if (slot === "entrance") drawCollectionEntrance(g, id, 0, 0, scale, t, g);
      else if (!rigVictory(g, id, 0, 0, scale, t))
        drawCollectionVictory(
          g,
          g,
          emit,
          (rate, dt) => Math.random() < rate * dt,
          id,
          0,
          0,
          scale,
          t,
          FRAME,
          frame === 0,
        );
    }
    for (const p of particles) stepParticle(p, FRAME);
    particles = particles.filter((p) => p.age < p.life);
    for (const p of particles) drawAnyParticle(g, p, 1 - p.age / p.life);
    const step = Math.floor(t / SPREAD_STEP + 1e-6);
    left[step] = Math.max(left[step] ?? 0, -r.bounds().minX / scale);
  }
  return { left, random };
}

/** How far left of the fighter an effect is seen in each step, in whole rig units. */
export function measureSpread(slot: EffectSlot, id: string): number[] {
  const widest: number[] = [];
  for (let run = 1; run <= PLAYS; run++) {
    const { left, random } = seeded(run, () => play(slot, id));
    left.forEach((reach, step) => {
      widest[step] = Math.max(widest[step] ?? 0, reach);
    });
    // A scene without particles plays the same every time.
    if (!random) break;
  }
  while (widest.length && !(widest.at(-1)! > 0)) widest.pop();
  return widest.map(Math.ceil);
}
