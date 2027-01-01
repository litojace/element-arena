// The light a boss's strike throws on the floor (skill-light/boss-lights.ts).
// Drawn apart from the attacks themselves: they are warnings, which Low's glow
// budget never shrinks (`essential`), and this is not.
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { RaidWarning } from "../../../../packages/shared/src/raid";
import { fxFor } from "../fx-engine";
import { lowGraphics } from "../graphics-quality";
import { lightsOn } from "../skill-light/asked";
import { BOSS_LIGHTS, type StrikeLight } from "../skill-light/boss-lights";
import { flashNow } from "../skill-light/flashes";
import { broadPool, withLamp } from "../skill-light/lamp";
import { followOf } from "./kit/follow";
import type { Landing } from "./kit/landings";
import { clamp, smooth } from "./kit/motion";

interface Circle {
  x: number;
  y: number;
  radius: number;
}
/** A strike's light makes way for a new warning over this long (s). */
const MAKES_WAY = 0.15;

/** How far (x, y) is from the line a warning runs along, or from its middle. */
function awayFrom(w: RaidWarning, { x, y }: Circle) {
  const dx = w.tx - w.x,
    dy = w.ty - w.y,
    long = dx * dx + dy * dy,
    k = long ? clamp(((x - w.x) * dx + (y - w.y) * dy) / long) : 0;
  return Math.hypot(x - w.x - dx * k, y - w.y - dy * k);
}
/**
 * How much light there is room for in a circle at `time`: less and less once
 * a warning that hasn't struck reaches into it, and none where one stood
 * before.
 */
export function clearOfWarnings(
  at: Circle,
  warnings: readonly RaidWarning[],
  time: number,
) {
  return Math.min(
    1,
    ...warnings
      .filter((w) => w.at > time && awayFrom(w, at) < w.radius + at.radius)
      .map((w) => 1 - smooth((time - (w.startedAt ?? 0)) / MAKES_WAY)),
  );
}

/** A strike's light now, less what the warnings since have taken: once it has
 * made way it never comes back. */
function strikeNow(
  hit: Landing,
  { strike, lands }: StrikeLight,
  state: Snapshot,
  still: boolean,
) {
  const at = lands?.(hit.cast) ?? { ...hit.cast, after: 0 };
  const { light, out } = flashNow(
    strike,
    clamp(((hit.age - at.after) * 1000) / strike.ms),
    still,
  );
  hit.clear = Math.min(
    hit.clear ?? 1,
    clearOfWarnings(at, state.raid!.warnings, state.time),
  );
  return { at, light: light * hit.clear, out };
}

/** The light that comes up through the floor a strike has broken: its color,
 * and how strong it is now (0 to 1). */
export function seamLight(hit: Landing, state: Snapshot) {
  const light = BOSS_LIGHTS[state.raid!.boss]?.[hit.cast.kind];
  if (!light || light.strike.share || !lightsOn()) return;
  return {
    color: light.colors[0],
    strength: clamp(strikeNow(hit, light, state, true).light),
  };
}

/** Lays the pools of light of one boss's body that are on the floor now. */
export function lightStrikes(
  scene: Phaser.Scene,
  state: Snapshot,
  boss: Fighter,
) {
  const raid = state.raid!,
    lights = BOSS_LIGHTS[raid.boss];
  if (!lights) return;
  const body = state.players.filter((p) => p.raidBoss).indexOf(boss);
  for (const hit of followOf(fxFor(scene), boss.id).landings.now()) {
    const light = lights[hit.cast.kind];
    if (!light?.strike.share) continue;
    const { source, colors, strike } = light,
      size = strike.share! * (lowGraphics() ? (light.onLow ?? 1) : 1);
    withLamp(
      scene,
      source,
      colors[Math.max(0, body) % colors.length],
      (lamp) => {
        const now = strikeNow(hit, light, state, lamp.fx.reduced);
        broadPool(lamp, now.at, now.at.radius * size * now.out, now.light);
      },
      boss.id,
    );
  }
}
