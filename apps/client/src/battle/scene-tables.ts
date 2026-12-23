import {
  CHARACTERS,
  type AbilityKind,
} from "../../../../packages/shared/src/index";

/*
 * Tables and small state the battle scene reads (docs/code-health-plan.md,
 * step D9): each move's ability and colour, the moves whose cast plays on
 * your press, Static Glide and the tunnelling mounds' progress, and the
 * raid's warned attacks as one key. Moved out of main.ts as they were;
 * none of them does anything when its module loads but build its table.
 */

export const allAbilities = new Map(
  Object.values(CHARACTERS)
    .flatMap((c) => [c.basic, ...c.skills])
    .map((a) => [a.id, a]),
);
/** The fighter colour that owns each move, for element-tinted hit sparks. */
export const abilityColor = new Map(
  Object.values(CHARACTERS).flatMap((c) =>
    [c.basic, ...c.skills].map((a) => [a.id, c.color] as const),
  ),
);

/** The last round trip the ping badge measured (ms), for battle-perf. */
/** Static Glide in progress, per fighter: when it started (server time). */
export const gliding = new Map<string, { until: number; start: number }>();
/** Tunnelling mounds: how far each has churned (it churns as far as it travels). */
const moundChurns = new Map<string, { churn: number; at: number }>();
export function moundChurn(id: string, speed: number, heading: number) {
  const now = performance.now(),
    last = moundChurns.get(id);
  const dt = last ? Math.min(0.1, (now - last.at) / 1000) : 0;
  const churn = (last?.churn ?? 0) + (speed * dt) / 18 + dt * 3;
  moundChurns.set(id, { churn, at: now });
  return { churn, heading };
}

/** The raid's warned attacks as one key, worked out once per snapshot. */
let attackKey: { warnings?: readonly { kind: string }[]; key: string } = {
  key: "",
};
export function raidAttackKey(warnings: readonly { kind: string }[]) {
  if (attackKey.warnings !== warnings)
    attackKey = {
      warnings,
      key: [...new Set(warnings.map((w) => w.kind))]
        .filter((k) => /^[a-z0-9-]{1,32}$/.test(k))
        .sort()
        .join(","),
    };
  return attackKey.key;
}
/**
 * Moves whose cast effect plays on your press (predicted): it depends only on
 * where you stand and face. The rest wait for the server (see
 * ArenaScene.predictCastEffect).
 */
export const PREDICTED_CAST_KINDS = new Set<AbilityKind>([
  "projectile",
  "barrage",
  "melee",
  "cone",
  "clone",
  "counter",
  "barrier",
  "buff",
  "rest",
]);
