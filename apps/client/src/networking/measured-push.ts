import {
  RULES,
  type Fighter,
  type GameEvent,
  type Snapshot,
  type Vec,
} from "../../../../packages/shared/src/index";
import { isAnchored } from "../../../../packages/shared/src/raid";
import { abilityNamed, hitMoves } from "./abilities";

/**
 * How far a snapshot's hits pushed each fighter, read from where they went.
 *
 * The server pushes a fighter in one tick, right after the `hit` event that
 * says where it stood. So what lies between a hit and the next one (or where
 * the fighter ended up) is that hit's push, whatever gave it: a skill's
 * knockback, its burst, a pull, a combo's extra, a boss, a hazard, cut short
 * by a wall or not. A grab moves its target too, from where it stood to the
 * thrower's arm, the tick it takes hold. Every other fighter's push is drawn
 * as a slide from this (interpolation.ts). Your own is worked out ahead of it
 * (expected-push.ts), because its inputs are replayed.
 *
 * Left out, so they are drawn as they come: a raid boss (no hit moves it), a
 * fighter already held (it goes with the thrower), a swap, blink or rewind in
 * the same tick, and the fighter's own steps.
 */

/** Shorter than this it is a step, not a push worth sliding (world px). */
const PUSH_MIN = 5;
/** Two spots this close are the same one, rounded on the wire (px). */
const SAME_SPOT = 1.5;

/** How far a fighter was pushed, and where it stood when that began. */
export interface Push extends Vec {
  start: Vec;
}

const apart = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * The pushes of `fresh`, the events `now` brought since `was`, by fighter.
 * Undefined when nobody was pushed, as in nearly every snapshot.
 */
export function measuredPushes(
  was: Snapshot,
  now: Snapshot,
  fresh: readonly GameEvent[],
): Map<string, Push> | undefined {
  let pushes: Map<string, Push> | undefined;
  const add = (id: string, push: Push) => (pushes ??= new Map()).set(id, push);
  const held = new Set<string>();
  for (const { id, grab } of now.players) {
    if (!grab) continue;
    held.add(grab.target);
    if (fighter(was, id)?.grab?.target === grab.target) continue;
    const drag = dragOf(fighter(was, grab.target), fighter(now, grab.target));
    if (drag) add(grab.target, drag);
  }
  let hits: Map<string, GameEvent[]> | undefined;
  for (const e of fresh) {
    if (e.kind !== "hit" || e.target === undefined || e.miss) continue;
    hits ??= new Map();
    const others = hits.get(e.target);
    if (others) others.push(e);
    else hits.set(e.target, [e]);
  }
  if (!hits) return pushes;
  for (const [id, on] of hits) {
    const before = fighter(was, id),
      after = fighter(now, id);
    if (!before || !after || held.has(id) || isAnchored(after)) continue;
    const push = pushOf(before, after, on, now, fresh);
    if (push) add(id, push);
  }
  return pushes;
}

const fighter = (state: Snapshot, id: string) =>
  state.players.find((p) => p.id === id);

/** How far a grab that just took hold dragged its target. */
function dragOf(before?: Fighter, after?: Fighter): Push | undefined {
  if (!before || !after || apart(before, after) < PUSH_MIN) return undefined;
  return {
    x: after.x - before.x,
    y: after.y - before.y,
    start: { x: before.x, y: before.y },
  };
}

function pushOf(
  before: Fighter,
  after: Fighter,
  hits: readonly GameEvent[],
  now: Snapshot,
  fresh: readonly GameEvent[],
): Push | undefined {
  if (teleported(after, hits, fresh)) return undefined;
  const start = thrownFrom(hits[0], fresh) ?? hits[0];
  const push = {
    x: hits[0].x - start.x,
    y: hits[0].y - start.y,
    start: { x: start.x, y: start.y },
  };
  hits.forEach((hit, i) => {
    // A raid's rites can give any ability a push, and its bosses' blows
    // carry no ability: there, where the fighter went is all there is.
    if (!now.raid && !hitMoves(hit.abilityId)) return;
    const next = hits[i + 1] ?? withoutStep(before, after, hit, now.time);
    const x = next.x - hit.x,
      y = next.y - hit.y;
    if (Math.hypot(x, y) < PUSH_MIN) return;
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
