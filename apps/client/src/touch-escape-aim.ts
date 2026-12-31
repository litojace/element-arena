/**
 * Escapes on phones (LEAD for the owner, 14 Dec 2026). A skill press on a
 * phone aims itself at the locked or nearest enemy, with no drag. Skills that
 * move the caster (a dash, rush, leap, blink or vault) and Lazy Swap would
 * then only ever go toward the enemy. So while the joystick is pushed away
 * from the enemy, they follow the stick instead: an escape. With the stick at
 * rest or pointing anywhere else, they keep the automatic aim.
 *
 * What hits as it lands is an attack first (the owner, 31 Dec 2026, on Moon
 * Hop and Full Moon flying off while they fought on the move): it escapes only
 * with the stick pushed nearly straight back (`STRAIGHT_BACK`), so stepping
 * back at a slant still attacks, and an ultimate always goes to the enemy.
 * What does no damage (Facet Guard, Lazy Swap) follows any push away.
 *
 * Pure: arena-scene.ts calls `escapeAim` when a skill is pressed and keeps
 * the answer while the cast can still read the aim (`heldEscapeAim`).
 */
import type { Ability } from "@arena/shared";

type Point = { x: number; y: number };

/** Kinds that carry the caster along the aim (apps/server/src/simulation.ts). */
const MOVES_CASTER = new Set<string>(["blink", "leap", "surf", "rush"]);
/** The stick counts as held past this share of its full push. */
export const STICK_HELD = 0.25;
/** How near straight away from the enemy an attack's stick is: within 40°. */
const STRAIGHT_BACK = Math.cos((40 * Math.PI) / 180);
/** Lazy Swap: a seedling within 60° of the stick's direction. */
const SWAP_CONE = Math.cos(Math.PI / 3);

type EscapeFields = Pick<Ability, "kind" | "range" | "damage"> &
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
 * caster's own (Lazy Swap's other choice). An `ultimate` never escapes while
 * there is somebody to hit.
 */
export function escapeAim(
  a: EscapeFields | undefined,
  me: Point,
  stick: Point,
  target: Point | undefined,
  seedlings: readonly Point[] = [],
  ultimate = false,
): Point | undefined {
  if (!a || !followsStick(a)) return undefined;
  const push = Math.hypot(stick.x, stick.y);
  if (push < STICK_HELD) return undefined;
  const ux = stick.x / push,
    uy = stick.y / push;
  if (target) {
    const tx = target.x - me.x,
      ty = target.y - me.y;
    if (ultimate) return undefined;
    const away = -(tx * ux + ty * uy),
      least = a.damage > 0 ? STRAIGHT_BACK * Math.hypot(tx, ty) : 0;
    // Not away enough: the automatic aim already goes to the enemy.
    if (away <= least) return undefined;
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

/** A held escape: where it was pressed, and the spot it aims at. */
export interface HeldEscape {
  from: Point;
  at: Point;
}
/** An aim this near its caster's feet points anywhere (px). */
const AT_ITS_FEET = 24;

/**
 * The aim of a held escape with its caster at `me`: its spot, until the
 * caster lands there. The spot is under its own feet then, and Moon Hop
 * turned its caster up, back and round again in four pictures (26 Dec 2026).
 * So from there the aim lies a step back along its way, the side the enemy is
 * on. Still the same way for a server that has yet to cast it, and no more
 * than that step short.
 */
export function heldEscapeAim({ from, at }: HeldEscape, me: Point): Point {
  const x = at.x - from.x,
    y = at.y - from.y,
    far = Math.hypot(x, y);
  if (!far) return at;
  const past = ((me.x - at.x) * x + (me.y - at.y) * y) / far;
  if (Math.abs(past) >= AT_ITS_FEET) return at;
  return {
    x: me.x - (x / far) * AT_ITS_FEET,
    y: me.y - (y / far) * AT_ITS_FEET,
  };
}
