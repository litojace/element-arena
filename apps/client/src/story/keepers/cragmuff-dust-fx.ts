/**
 * The dust of chapter 1's Keeper phase, "Hold the Mountain" (docs/story/
 * 03-chapter-1.md on claude/story-design, "T8"): when Cragmuff braces
 * against the wall (its first circle forms), dust falls round it; each time
 * its circle lands,
 * dust rolls out from where it fell and the court shakes a little. Drawn
 * every frame through the effects engine (fx-engine.ts), from the snapshot
 * and the scene's clock alone: the same frame draws the same.
 *
 * Every puff fades in and out (CLAUDE.md, "Effects fade in and out").
 * Reduce motion: no shake, and the dust is a still frame (each puff where
 * it would be partway, only its light ramping in and out).
 */
import type { Snapshot } from "@arena/shared";
import type { Fx } from "../../fx-engine";
import { cloud } from "../../grumble-attack-fx";
import { keeperHolding } from "../keeper-phase";
import { keeperCircle } from "./cragmuff";

/** The dust's numbers. */
export const KEEPER_DUST = {
  /** Falling dust: how long it falls once the boss braces (s). */
  fall: 3.2,
  /** Each mote's own fall (s), and how far it falls (world px). */
  moteLife: 1.8,
  moteDrop: 180,
  /** How wide round the boss it falls (world px). */
  spread: 620,
  /** A landing's dust: how long it lasts (s). */
  ring: 1.8,
  /** How far out it rolls: a share of the circle's radius. */
  reach: 0.8,
  /** The landing's shake (ms, intensity): a light one, as a heavy skill's. */
  shake: [260, 0.004] as const,
};

const TAU = Math.PI * 2;
/** Falling dust: Cragmuff's dust a shade darker, to read in the air over the stone. */
const FALLING = 0x7d6b55;
/** The floor's flattening, as Cragmuff's own dust (grumble-attack-fx.ts). */
const FLAT = 0.58;
const hash = (n: number) => {
  const a = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return a - Math.floor(a);
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** A puff's light over its life `u` (0–1): in over the first fifth, out over the last half. */
export const dustFade = (u: number) =>
  u <= 0 || u >= 1 ? 0 : Math.min(1, u / 0.2, (1 - u) / 0.5);

interface Landing {
  x: number;
  y: number;
  radius: number;
  /** The scene's clock when it landed (s). */
  at: number;
  seed: number;
}
interface Memo {
  /** The scene's clock when the boss braced: its first circle formed (s). */
  bracedAt?: number;
  /** The phase's circle last frame. */
  circle?: { id: number; x: number; y: number; radius: number; at: number };
  landings: Landing[];
}
const memos = new WeakMap<Fx, Memo>();

/**
 * The phase's dust this frame. `clock` is the scene's time (s); `low`: Low
 * graphics (half the puffs); `reduced`: Reduce motion.
 */
export function drawKeeperDust(
  fx: Fx,
  state: Snapshot,
  clock: number,
  low: boolean,
  reduced: boolean,
) {
  const r = state.raid;
  let memo = memos.get(fx);
  if (!r || !keeperHolding(r)) {
    if (memo) memos.delete(fx);
    return;
  }
  if (!memo) memos.set(fx, (memo = { landings: [] }));
  // A landing: last frame's circle is gone, at (or about at) its time.
  const circle = keeperCircle(r);
  const last = memo.circle;
  if (last && last.id !== circle?.id && state.time >= last.at - 0.3) {
    memo.landings.push({ ...last, at: clock, seed: last.id });
    fx.shake(...KEEPER_DUST.shake);
  }
  if (circle) memo.bracedAt ??= clock;
  memo.circle = circle && {
    id: circle.id,
    x: circle.x,
    y: circle.y,
    radius: circle.radius,
    at: circle.at,
  };
  memo.landings = memo.landings.filter((l) => clock - l.at < KEEPER_DUST.ring);
  const boss = state.players.find((p) => p.id === r.bossId);
  if (boss && memo.bracedAt !== undefined)
    fallingDust(fx, boss, clock - memo.bracedAt, low, reduced);
  for (const l of memo.landings)
    landingDust(fx, l, (clock - l.at) / KEEPER_DUST.ring, low, reduced);
}

/** Dust falling round the braced boss, off the wall, for a while. */
function fallingDust(
  fx: Fx,
  at: { x: number; y: number },
  age: number,
  low: boolean,
  reduced: boolean,
) {
  const n = KEEPER_DUST;
  if (age >= n.fall) return;
  const motes = low ? 8 : 16;
  for (let i = 0; i < motes; i++) {
    const delay = hash(i + 7) * (n.fall - n.moteLife);
    const u = (age - delay) / n.moteLife;
    // Reduce motion: each mote still, halfway down, over the whole fall.
    const light = reduced ? dustFade(age / n.fall) : dustFade(u);
    if (light <= 0) continue;
    const k = reduced ? 0.5 : clamp(u);
    const x =
      at.x +
      (hash(i) - 0.5) * n.spread +
      (reduced ? 0 : Math.sin(age * 2 + i) * 6);
    // From its shoulders down past its feet: in sight under a phone's HUD.
    const y = at.y - 120 + hash(i + 3) * 40 + k * n.moteDrop;
    // The soft sprite's light falls off fast: as Cragmuff's own clouds
    // (grumble-attack-fx.ts cloud), a wide one, fairly opaque.
    const r = 9 + hash(i + 11) * 6;
    fx.soft(x, y, r * 1.9, FALLING, Math.min(1, 0.4 * light * 2.6), 0.8);
  }
}

/**
 * A landing's dust, rolling out from where it fell over the three sitting
 * in it, as Cragmuff's own slam dust rolls (grumble-attack-fx.ts), wider
 * and slower.
 */
function landingDust(
  fx: Fx,
  l: Landing,
  u: number,
  low: boolean,
  reduced: boolean,
) {
  const light = dustFade(u);
  if (light <= 0) return;
  const puffs = low ? 8 : 16;
  const reach = l.radius * KEEPER_DUST.reach;
  // Reduce motion: each puff still, partway out, at one size.
  const out = reduced ? 0.65 : 0.3 + 0.7 * (1 - (1 - u) ** 3);
  for (let i = 0; i < puffs; i++) {
    const a = (i / puffs) * TAU + hash(l.seed + i) * 0.4;
    const d = reach * out * (0.75 + hash(l.seed + i + 5) * 0.35);
    cloud(
      fx,
      l.x + Math.cos(a) * d,
      l.y + Math.sin(a) * d * FLAT,
      reduced ? 34 : 22 + 36 * u,
      0.45 * light,
    );
  }
}
