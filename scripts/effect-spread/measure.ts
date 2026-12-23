import { fighterMoveMs } from "../../apps/client/src/lobby/fighter-move";
import { SELECTION_PREVIEW } from "../../apps/client/src/shop-preview-layout";
import {
  drawCollectionEntrance,
  drawCollectionVictory,
  playCollectionEntrance,
} from "../../apps/client/src/skins/collection-fx";
import {
  SPREAD_ROWS,
  SPREAD_STEP,
  type Spread,
} from "../../apps/client/src/skins/effect-spread";
import { rigEntrance } from "../../apps/client/src/skins/rig-piece-fx";
import {
  drawAnyParticle,
  stepParticle,
  type FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { outlineRecorder } from "./outline";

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
/** Each row's top and bottom in the drawing (y, the fighter at 0). */
const ROWS = SPREAD_ROWS.map((top, row) => [
  (WORLD_ART.fighterFeet - top) * scale,
  row ? (WORLD_ART.fighterFeet - SPREAD_ROWS[row - 1]) * scale : Infinity,
]);
const SIDES = ["left", "right"] as const;
/** Widens `a` to hold `b` too, step by step. */
const widen = (a: Spread, b: Spread) => {
  for (const side of SIDES)
    b[side].forEach((steps, row) =>
      steps.forEach((reach, step) => {
        a[side][row][step] = Math.max(a[side][row][step] ?? 0, reach);
      }),
    );
};
const empty = () => ({
  left: ROWS.map((): number[] => []),
  right: ROWS.map((): number[] => []),
});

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

/** One play on the Lobby's stage: how far its ink goes in each step, in rig units. */
function play(slot: EffectSlot, id: string) {
  const seconds =
      fighterMoveMs(slot === "entrance" ? "wave" : "victory", id) / 1000,
    seen = empty();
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
      r = outlineRecorder(FAINTEST),
      g = r.g as never;
    if (t < seconds) {
      if (slot === "entrance") drawCollectionEntrance(g, id, 0, 0, scale, t, g);
      else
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
    for (const side of SIDES)
      ROWS.forEach(([top, bottom], row) => {
        const reach = r.reach(top, bottom)[side] / scale;
        seen[side][row][step] = Math.max(seen[side][row][step] ?? 0, reach);
      });
  }
  return { seen, random };
}

/** How far to each side an effect is seen in each row and step, in whole rig units. */
export function measureSpread(slot: EffectSlot, id: string): Spread {
  const widest = empty();
  for (let run = 1; run <= PLAYS; run++) {
    const { seen, random } = seeded(run, () => play(slot, id));
    widen(widest, seen);
    // A scene without particles plays the same every time.
    if (!random) break;
  }
  for (const side of SIDES)
    for (const steps of widest[side]) {
      while (steps.length && !(steps.at(-1)! > 0)) steps.pop();
      steps.forEach((reach, step) => (steps[step] = Math.ceil(reach)));
    }
  return widest;
}
