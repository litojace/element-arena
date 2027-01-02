/**
 * The pond's dragonflies: they hover, then dart to a new spot. They dart off
 * when somebody comes into them, and one may hang a while beside somebody who
 * stands still at the edge.
 */
import { PLAZA_FISHING } from "../../../../../packages/shared/src/plaza";
import type { Person } from "../animals/mind";
import { POND } from "../plaza-scene-layout";
import type { Pt } from "../plaza-scene-types";
import { atEdge, before } from "./pond-edge";
import { bodyOf, gap } from "./round-them";

/** Dragonflies keep to the pond past this x: clear of an angler on the dock,
 * their line, and a caught fish (54 px long) from the bobber to the paw, by
 * half that fish and a dragonfly's own length. */
export const FLY_WEST = PLAZA_FISHING.bobber.x + 42;
/** How high over its shadow one flies (px). */
export const FLY_UP = 34;
/** They keep this far off a body, and come to one who has stood this long. */
const CLEAR = 52,
  STILL_S = 5;

export function makeDragonflies() {
  const flies = [0, 1, 2].map(
    (i): Pt & { tx: number; ty: number; wait: number; c: string } => ({
      x: FLY_WEST + 20 + i * 55,
      y: POND.y - 30 + i * 18,
      tx: FLY_WEST + 20 + i * 55,
      ty: POND.y - 30 + i * 18,
      wait: i * 0.7,
      c: ["#4fd0ff", "#ff7fb8", "#8fe36a"][i],
    }),
  );
  /** Over somebody, or all but. */
  const onSomebody = (x: number, y: number, people: readonly Person[]) =>
    people.some((p) => gap(bodyOf(p), { x, y: y - FLY_UP }) < CLEAR);

  /** A new spot over the open water or the reeds past it. */
  function newSpot(d: (typeof flies)[number], people: readonly Person[]) {
    for (let k = 0; k < 6; k++) {
      const a = Math.random() * Math.PI * 2,
        r = 0.3 + Math.random() * 0.75;
      d.tx =
        FLY_WEST + Math.abs(Math.cos(a)) * (POND.x + POND.rx - FLY_WEST) * r;
      d.ty = POND.y + Math.sin(a) * POND.ry * r;
      if (!onSomebody(d.tx, d.ty, people)) break;
    }
    d.wait = 1.2 + Math.random() * 2.5;
  }
  /** Beside somebody at the edge, over the water. */
  function visit(d: (typeof flies)[number], people: readonly Person[]) {
    const calm = people.filter((p) => p.still > STILL_S && atEdge(p));
    if (!calm.length || Math.random() > 0.3) return false;
    const who = calm[Math.floor(Math.random() * calm.length)],
      spot = before(who, Math.random() < 0.5 ? -62 : 62, 16);
    // Another is there, or it is over the anglers' water.
    if (spot.x < FLY_WEST || onSomebody(spot.x, spot.y, people)) return false;
    if (flies.some((o) => o !== d && gap({ x: o.tx, y: o.ty }, spot) < 60))
      return false;
    d.tx = spot.x;
    d.ty = spot.y;
    d.wait = 4 + Math.random() * 3;
    return true;
  }

  function step(dt: number, people: readonly Person[]) {
    for (const d of flies) {
      d.wait -= dt;
      if (d.wait <= 0) {
        if (!visit(d, people)) newSpot(d, people);
      } else if (onSomebody(d.tx, d.ty, people)) newSpot(d, people);
      const k = Math.min(1, dt * 4);
      d.x += (d.tx - d.x) * k;
      d.y += (d.ty - d.y) * k;
    }
  }
  return { flies, step };
}
