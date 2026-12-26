/**
 * Escapes on phones (LEAD for the owner, 14 Dec 2026). A skill press on a
 * phone aims itself at the locked or nearest enemy, with no drag. Skills that
 * move the caster (a dash, rush, leap, blink or vault) and Lazy Swap would
 * then only ever go toward the enemy. So while the joystick is pushed away
 * from the enemy (more than 90° off), they follow the stick instead: an
 * escape. With the stick at rest or pointing toward the enemy, they keep
 * the automatic aim.
 *
 * Pure: arena-scene.ts calls `escapeAim` when a skill is pressed and keeps
 * the answer while the cast can still read the aim.
 */
import type { Ability } from "@arena/shared";

type Point = { x: number; y: number };

/** Kinds that carry the caster along the aim (apps/server/src/simulation.ts). */
const MOVES_CASTER = new Set<string>(["blink", "leap", "surf", "rush"]);
/** The stick counts as held past this share of its full push. */
export const STICK_HELD = 0.25;
/** Lazy Swap: a seedling within 60° of the stick's direction. */
const SWAP_CONE = Math.cos(Math.PI / 3);

type EscapeFields = Pick<Ability, "kind" | "range"> &
  Partial<Pick<Ability, "lunge">>;

/** Does this skill move its caster along the aim (or vault, Facet Guard)? */
export function movesCaster(a: EscapeFields | undefined) {
  return (
    !!a && (MOVES_CASTER.has(a.kind) || (a.kind === "counter" && !!a.lunge))
  );
}

/** Can a pushed stick steer this skill (a move, or Lazy Swap)? */
export function followsStick(a: EscapeFields | undefined) {
  return !!a && (movesCaster(a) || a.kind === "swap");
}

/**
 * The aim for skill `a` pressed with the stick at `stick` (court direction,
 * length 0–1), or undefined to keep the automatic aim. `target` is what the
 * automatic aim picked (none: any push counts as away). `seedlings` are the
 * caster's own (Lazy Swap's other choice).
 */
export function escapeAim(
  a: EscapeFields | undefined,
  me: Point,
  stick: Point,
  target: Point | undefined,
  seedlings: readonly Point[] = [],
): Point | undefined {
  if (!a || !followsStick(a)) return undefined;
  const push = Math.hypot(stick.x, stick.y);
  if (push < STICK_HELD) return undefined;
  const ux = stick.x / push,
    uy = stick.y / push;
  if (target) {
    const tx = target.x - me.x,
      ty = target.y - me.y;
    // Toward the enemy, or across: the automatic aim already goes there.
    if (tx * ux + ty * uy >= 0) return undefined;
  }
  if (a.kind === "swap") {
    // The own seedling most in the stick's direction, within reach.
    let best: Point | undefined,
      bestDot = SWAP_CONE;
    for (const s of seedlings) {
      const dx = s.x - me.x,
        dy = s.y - me.y,
        d = Math.hypot(dx, dy);
      if (d < 1 || d > a.range) continue;
      const dot = (dx * ux + dy * uy) / d;
      if (dot >= bestDot) {
        best = s;
        bestDot = dot;
      }
    }
    return best && { x: best.x, y: best.y };
  }
  // As far as the skill goes: the server stops a spot at its reach, and a
  // dash or rush reads only the direction.
  const reach = a.kind === "counter" ? (a.lunge ?? a.range) : a.range;
  return { x: me.x + ux * reach, y: me.y + uy * reach };
}
