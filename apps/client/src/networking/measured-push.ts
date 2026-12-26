import {
  RULES,
  type Fighter,
  type GameEvent,
  type Snapshot,
  type Vec,
} from "../../../../packages/shared/src/index";
import { abilityNamed, abilityPushes } from "./abilities";

/**
 * How far a snapshot's hits pushed each fighter, read from where they went.
 *
 * The server pushes a fighter in one tick, right after the `hit` event that
 * says where it stood. So what lies between a hit and the next one (or where
 * the fighter ended up) is that hit's push, whatever gave it: a skill's
 * knockback, its burst, a combo's extra, a boss, a hazard, cut short by a
 * wall or not. Every other fighter's push is drawn as a slide from this
 * (interpolation.ts). Your own is worked out ahead of it (expected-push.ts),
 * because its inputs are replayed.
 *
 * Left out, so they are drawn as they come: a pull (toward whoever dealt the
 * hit), a fighter held by another, a swap, blink or rewind in the same
 * tick, and the fighter's own steps.
 */

/** Shorter than this it is a step, not a push worth sliding (world px). */
const PUSH_MIN = 5;
/** A pull goes within 60° of the way to whoever dealt it (cos 60°). */
const PULL_ALIGN = 0.5;
/** Two spots this close are the same one, rounded on the wire (px). */
const SAME_SPOT = 1.5;

const apart = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * The pushes of `fresh`, the events `now` brought since `was`, by fighter.
 * Undefined when nobody was pushed, as in nearly every snapshot.
 */
export function measuredPushes(
  was: Snapshot,
  now: Snapshot,
  fresh: readonly GameEvent[],
): Map<string, Vec> | undefined {
  let hits: Map<string, GameEvent[]> | undefined;
  for (const e of fresh) {
    if (e.kind !== "hit" || e.target === undefined || e.miss) continue;
    hits ??= new Map();
    const others = hits.get(e.target);
    if (others) others.push(e);
    else hits.set(e.target, [e]);
  }
  if (!hits) return undefined;
  let pushes: Map<string, Vec> | undefined;
  for (const [id, on] of hits) {
    const before = was.players.find((p) => p.id === id),
      after = now.players.find((p) => p.id === id);
    if (!before || !after) continue;
    if (now.players.some((p) => p.grab?.target === id)) continue;
    const push = pushOf(before, after, on, now, fresh);
    if (push) (pushes ??= new Map()).set(id, push);
  }
  return pushes;
}

function pushOf(
  before: Fighter,
  after: Fighter,
  hits: readonly GameEvent[],
  now: Snapshot,
  fresh: readonly GameEvent[],
): Vec | undefined {
  if (teleported(after, hits, fresh)) return undefined;
  const push = { x: 0, y: 0 };
  hits.forEach((hit, i) => {
    const thrown = i === 0 ? thrownFrom(hit, fresh) : undefined;
    if (thrown) {
      push.x += hit.x - thrown.x;
      push.y += hit.y - thrown.y;
    }
    // A raid's rites can give any ability a push, and its bosses' blows
    // carry no ability: there, where the fighter went is all there is.
    if (!now.raid && !abilityPushes(hit.abilityId)) return;
    const next = hits[i + 1] ?? withoutStep(before, after, hit, now.time);
    const x = next.x - hit.x,
      y = next.y - hit.y,
      length = Math.hypot(x, y);
    if (length < PUSH_MIN || pulls(hit, x / length, y / length, now)) return;
    push.x += x;
    push.y += y;
  });
  return push.x || push.y ? push : undefined;
}

/** Where `after` stands, less the steps it took itself since the last hit. */
function withoutStep(
  before: Fighter,
  after: Fighter,
  hit: GameEvent,
  time: number,
): Vec {
  // The hit came before this tick's step when it found the fighter where the
  // last snapshot had it, and after it otherwise.
  const tick = 1 / RULES.tick,
    ticksSince = Math.max(0, Math.round((time - (hit.at ?? time)) / tick)),
    steps =
      ticksSince + (ticksSince === 0 && apart(hit, before) < SAME_SPOT ? 1 : 0);
  return {
    x: after.x - after.vx * tick * steps,
    y: after.y - after.vy * tick * steps,
  };
}

/** Does this push go toward whoever dealt the hit? */
function pulls(hit: GameEvent, ux: number, uy: number, now: Snapshot) {
  if (hit.source === hit.target) return false;
  const source = now.players.find((p) => p.id === hit.source);
  if (!source) return false;
  const x = source.x - hit.x,
    y = source.y - hit.y,
    away = Math.hypot(x, y);
  return away > 0 && (x * ux + y * uy) / away > PULL_ALIGN;
}

/** A throw moves its target before the hit: where it was thrown from. */
function thrownFrom(hit: GameEvent, fresh: readonly GameEvent[]) {
  if (!abilityNamed(hit.abilityId)?.throw) return undefined;
  const e = fresh.find(
    (b) =>
      b.kind === "burst" &&
      b.abilityId === hit.abilityId &&
      b.owner === hit.source &&
      b.tx !== undefined &&
      apart(b, hit) < SAME_SPOT,
  );
  return e && { x: e.tx!, y: e.ty! };
}

/** A swap, a blink or a rewind put it where it is (a burst says from where). */
function teleported(
  after: Fighter,
  hits: readonly GameEvent[],
  fresh: readonly GameEvent[],
) {
  return fresh.some(
    (e) =>
      e.kind === "burst" &&
      e.tx !== undefined &&
      !abilityNamed(e.abilityId)?.throw &&
      (e.owner === after.id ||
        apart(e, after) < SAME_SPOT ||
        hits.some((h) => apart(e, h) < SAME_SPOT)),
  );
}
