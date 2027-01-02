/**
 * The butterflies over the flowering bushes. They lift aside when somebody
 * walks into them and keep off everybody's face; now and then one comes down
 * beside somebody who stands still long enough.
 */
import type { Person } from "../animals/mind";
import type { Pt } from "../plaza-scene-types";
import {
  bodyOf,
  gap,
  nearestOf,
  toward,
  visitOver,
  type Visit,
} from "./round-them";
import { Stray } from "./stray";

/** They keep this far off the middle of a body (px). */
const CLEAR = 62;
/** One comes to somebody who has stood this long, from a flower this near,
 *  for this long, and not again for a while (s, px). */
const STILL_S = 5,
  COMES_FROM = 300,
  STAYS_S = 9,
  RESTS_S = 20;
/** How likely in a second. */
const COMES = 0.2;
/** Where it hangs: this far beside them, this far up (px). */
const BESIDE = 46,
  UP = 16;
/** All there is of a body it flies round on its way (px). */
const BODY = 42;
const SLIPS = 300,
  LIFTS = 240,
  DRIFTS = 70;

export function makeButterflies(flowers: readonly Pt[]) {
  const butterflies = Array.from({ length: 7 }, (_, i) => {
    const h = flowers[(i * 2) % flowers.length];
    return {
      hx: h.x,
      hy: h.y - 40,
      x: h.x,
      y: h.y - 40,
      ph: i * 1.3,
      c: [
        "#ffd65b",
        "#ffb3d1",
        "#bfe3ff",
        "#ffffff",
        "#c9a3ff",
        "#ffd65b",
        "#ff9b6a",
      ][i],
      stray: new Stray(),
    };
  });
  /** One at a time is away at somebody's side. */
  let guest: (Visit & { fly: (typeof butterflies)[number] }) | null = null,
    rest = 0;

  /** Moved off everybody's body: out of it, and up. */
  function clearOf(at: Pt, people: readonly Person[], clear = CLEAR): Pt {
    let { x, y } = at;
    for (const p of people) {
      const b = bodyOf(p),
        dx = x - b.x,
        dy = y - b.y - clear * 0.35,
        d = Math.hypot(dx, dy);
      if (d >= clear) continue;
      const k = (clear - d) / (d || 1);
      x += d ? dx * k : 0;
      y += d ? dy * k : -clear;
    }
    return { x, y };
  }

  function step(dt: number, people: readonly Person[]) {
    rest -= dt;
    if (guest) {
      guest.left -= dt;
      if (visitOver(guest, people)) {
        guest = null;
        rest = RESTS_S;
      }
    } else if (rest <= 0 && Math.random() < dt * COMES) {
      const calm = people.filter((p) => p.still > STILL_S),
        who = calm[Math.floor(Math.random() * calm.length)],
        fly = who && nearestOf(who, butterflies, COMES_FROM);
      if (fly) guest = { who, left: STAYS_S, fly };
    }
    butterflies.forEach((b) => {
      b.ph += dt;
      const round = {
        x: b.hx + Math.sin(b.ph * 0.7) * 50 + Math.sin(b.ph * 1.9) * 14,
        y: b.hy + Math.cos(b.ph * 0.9) * 24 - 10 + Math.sin(b.ph * 3) * 6,
      };
      let want: Pt = round;
      if (guest?.fly === b) {
        const { who } = guest;
        want = {
          // On the side it comes from.
          x:
            who.x + (b.x < who.x ? -BESIDE : BESIDE) + Math.sin(b.ph * 1.7) * 4,
          // Out to their side first, then down: never down their face.
          y:
            Math.abs(b.x - who.x) < BESIDE * 0.8
              ? Math.min(b.y, who.y - 90)
              : who.y - UP + Math.sin(b.ph * 2.6) * 3,
        };
      }
      const host = guest?.fly === b ? guest.who : null,
        others = host ? people.filter((p) => p !== host) : people;
      want = clearOf(want, others);
      // In somebody's way where it is now: quick.
      const inWay = others.some((p) => gap(bodyOf(p), b) < CLEAR * 1.5);
      b.stray.step(
        dt,
        { x: want.x - round.x, y: want.y - round.y },
        inWay ? LIFTS : DRIFTS,
        inWay ? 9 : 3,
      );
      // On its way it goes round a body, its host's too, never across it.
      const on = { x: round.x + b.stray.x, y: round.y + b.stray.y },
        at = toward(on, clearOf(on, people, BODY), SLIPS * dt);
      b.stray.hold({ x: at.x - round.x, y: at.y - round.y });
      b.x = at.x;
      b.y = at.y;
    });
  }
  return { butterflies, step };
}
