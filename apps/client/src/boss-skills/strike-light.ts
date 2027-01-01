// The light a boss's strike throws on the floor (skill-light/boss-lights.ts).
// Drawn apart from the attacks themselves: they are warnings, which Low's glow
// budget never shrinks (`essential`), and this is not.
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { RaidWarning } from "../../../../packages/shared/src/raid";
import { fxFor } from "../fx-engine";
import { BOSS_LIGHTS } from "../skill-light/boss-lights";
import { flashNow } from "../skill-light/flashes";
import { broadPool, withLamp } from "../skill-light/lamp";
import { followOf } from "./kit/follow";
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

/** Lights the strikes of one boss's body that are on the floor now. */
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
    if (!light) continue;
    const { strike, source, colors } = light,
      k = (hit.age * 1000) / strike.ms;
    if (k >= 1) continue;
    // Once it has made way it never comes back.
    hit.clear = Math.min(
      hit.clear ?? 1,
      clearOfWarnings(hit.cast, raid.warnings, state.time),
    );
    withLamp(
      scene,
      source,
      colors[Math.max(0, body) % colors.length],
      (lamp) => {
        const { light: now, out } = flashNow(strike, k, lamp.fx.reduced),
          r = hit.cast.radius * strike.share;
        broadPool(lamp, hit.cast, r * out, now * hit.clear!);
      },
      boss.id,
    );
  }
}
