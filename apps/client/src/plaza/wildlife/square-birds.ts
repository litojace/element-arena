/**
 * The pigeons and the sparrow on the square: where they walk, peck and fly.
 * They fly up from whoever runs or walks at them and from the corgi and the
 * cat, and land where nobody is. Round somebody who stands still they walk,
 * and when it stays calm one comes near to look for crumbs.
 */
import { inSquare } from "../../../../../packages/shared/src/plaza";
import type { Person } from "../animals/mind";
import { CROUCH_S, FLIGHT_S } from "../plaza-birds";
import { FOUNT, SQ } from "../plaza-scene-layout";
import type { Pt, Wanderer } from "../plaza-scene-types";
import { gap, nearestOf, RUNS } from "./round-them";

/** They fly up from somebody running this near, walking this near, or
 *  standing all but on them; and from the corgi and the cat (px). */
const FROM = { runs: 110, walks: 55, stands: 24, beasts: 70 };
/** They walk this clear of somebody who stands, and land this clear of
 *  people, of the two beasts and of each other (px). */
const ROUND = 34,
  LANDS = { people: 90, beasts: 120, birds: 26 };
/** How fast one flies (px/s). */
const FLIES = 260;
/** One comes this near somebody who has stood this long (px, s), beside them
 *  and a little before, where they don't hide it; not again for a while. */
const COMES = { near: 48, before: 8, far: 320, still: 6, rest: 14 };
const WALKS = 34;
/**
 * The fountain's basin, rim to foot, with some room round it: animals
 * keep out of it as bodies do (PLAZA_OBSTACLES). They used to check only
 * where they were going, so a straight walk crossed the basin (owner).
 */
const inFount = (x: number, y: number, pad = 14) =>
  ((x - FOUNT.x) / (FOUNT.rx + pad)) ** 2 +
    ((y - (FOUNT.y + FOUNT.wall / 2)) / (FOUNT.ry + FOUNT.wall / 2 + pad)) **
      2 <
  1;
/** A straight walk from a to b that keeps clear of the basin. */
const clearWalk = (
  ax: number,
  ay: number,
  bx: number,
  by: number,
  pad: number,
) => {
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    if (inFount(ax + (bx - ax) * t, ay + (by - ay) * t, pad)) return false;
  }
  return true;
};

/** Scared off: who runs, walks up or all but stands on it. */
const scares = (b: Pt) => (p: Person) =>
  gap(p, b) <
  (p.sp > RUNS ? FROM.runs : p.still > 0.3 ? FROM.stands : FROM.walks);

export function makeSquareBirds() {
  const birds = Array.from(
    { length: 9 },
    (
      _,
      i,
    ): Wanderer & {
      z: number;
      fly: number;
      kind: string;
    } => {
      const a = i * 0.7 + 1,
        r = 0.35 + (i % 3) * 0.18,
        x = SQ.x + Math.cos(a) * SQ.rx * r;
      let y = SQ.y + Math.sin(a) * SQ.ry * r + 30;
      // Never placed in the fountain's basin (one of the nine was, and only
      // stepped out on its first update: on a slow first frame it stood in
      // the water). The same ellipse as inFount, with a margin.
      const fy = FOUNT.y + FOUNT.wall / 2,
        fry = FOUNT.ry + FOUNT.wall / 2 + 16;
      if (((x - FOUNT.x) / (FOUNT.rx + 16)) ** 2 + ((y - fy) / fry) ** 2 < 1)
        y = FOUNT.y + FOUNT.wall + FOUNT.ry + 24;
      return {
        x,
        y,
        z: 0,
        st: "idle",
        face: i % 2 ? 1 : -1,
        tx: null,
        ty: null,
        wait: Math.random() * 3,
        fly: 0,
        kind: i === 4 ? "sparrow" : "pigeon",
      };
    },
  );
  type Bird = (typeof birds)[number];
  let rest = 0;

  /** Somewhere on the square with nobody about, never in the basin, that it
   *  reaches in `seconds` (short of it, it could come down in the basin): the
   *  best of a few. */
  function landing(
    b: Bird,
    seconds: number,
    people: readonly Person[],
    beasts: readonly Pt[],
  ) {
    let best: Pt = {
        x: b.tx ?? b.x,
        y: b.ty ?? b.y,
      },
      room = -Infinity;
    for (let k = 0; k < 20; k++) {
      const a = Math.random() * Math.PI * 2,
        r = 0.3 + Math.random() * 0.6,
        at = {
          x: SQ.x + Math.cos(a) * SQ.rx * r,
          y: SQ.y + Math.sin(a) * SQ.ry * r,
        };
      if (inFount(at.x, at.y, 10) || gap(at, b) > FLIES * seconds - 10)
        continue;
      // How much room it has there, by what it is short of.
      const free = Math.min(
        0,
        ...people.map((p) => gap(at, p) - LANDS.people),
        ...beasts.map((p) => gap(at, p) - LANDS.beasts),
        ...birds.map((o) =>
          o === b
            ? 0
            : gap(at, { x: o.tx ?? o.x, y: o.ty ?? o.y }) - LANDS.birds,
        ),
      );
      if (free > room) {
        room = free;
        best = at;
      }
      if (!free) break;
    }
    b.tx = best.x;
    b.ty = best.y;
  }

  /** In the air: up, over and down. */
  function fly(
    b: Bird,
    dt: number,
    people: readonly Person[],
    beasts: readonly Pt[],
  ) {
    b.fly -= dt;
    // Somebody has come where it meant to land: it picks another spot.
    if (
      b.fly > 0.9 &&
      b.fly < FLIGHT_S &&
      nearestOf({ x: b.tx!, y: b.ty! }, people, ROUND + 10)
    )
      landing(b, b.fly, people, beasts);
    const dx = b.tx! - b.x,
      dy = b.ty! - b.y,
      d = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 1) b.face = dx > 0 ? 1 : -1;
    b.st = "crouch";
    if (b.fly > FLIGHT_S) return;
    b.x += (dx / d) * Math.min(d, FLIES * dt);
    b.y += (dy / d) * Math.min(d, FLIES * dt);
    b.z =
      b.fly > 0.6 ? Math.min(90, b.z + 200 * dt) : Math.max(0, b.z - 160 * dt);
    if (b.fly <= 0) {
      b.fly = b.z = 0;
      b.st = "idle";
      b.wait = 1;
      b.tx = b.ty = null;
    }
  }

  /** What it does next: pecks, stands, walks on, or goes to somebody. */
  function choose(b: Bird, people: readonly Person[]) {
    b.tx = b.ty = null;
    const r = Math.random();
    if (r < 0.35) {
      b.st = "peck";
      b.wait = 1 + Math.random() * 1.5;
      return;
    }
    if (r < 0.5) {
      b.st = "idle";
      b.wait = 1 + Math.random() * 2;
      return;
    }
    let to = {
      x: b.x + (Math.random() - 0.5) * 120,
      y: b.y + (Math.random() - 0.5) * 70,
    };
    const calm =
      rest <= 0 &&
      nearestOf(b, people, COMES.far, (p) => p.still > COMES.still);
    if (calm) {
      const beside = {
        x: calm.x + (b.x < calm.x ? -1 : 1) * COMES.near,
        y: calm.y + COMES.before,
      };
      // Once it is there it pecks about; then it walks on.
      if (gap(b, beside) > 12) {
        to = beside;
        rest = COMES.rest;
      }
    }
    const taken = (p: Pt, room: number) => gap(p, to) < room;
    if (
      !inSquare(to.x, to.y, 0.95) ||
      !clearWalk(b.x, b.y, to.x, to.y, 10) ||
      people.some((p) => taken(p, ROUND)) ||
      birds.some((o) => o !== b && taken(o, 18))
    )
      return;
    b.tx = to.x;
    b.ty = to.y;
    b.st = "walk";
  }

  /** A step on its walk, round whoever stands in the way. */
  function walk(b: Bird, dt: number, people: readonly Person[]) {
    const dx = b.tx! - b.x,
      dy = b.ty! - b.y,
      d = Math.hypot(dx, dy);
    const halt = (wait: number) => {
      b.tx = b.ty = null;
      b.st = "idle";
      b.wait = wait;
    };
    if (d < 3) return halt(0.3 + Math.random());
    let wx = dx / d,
      wy = dy / d;
    const by = nearestOf(b, people, ROUND + 4);
    if (by) {
      const ox = b.x - by.x,
        oy = b.y - by.y,
        o = Math.hypot(ox, oy) || 1,
        into = -(wx * ox + wy * oy) / o;
      if (into > 0) {
        // Along the ring round them, on the side it is already going.
        const side = ox * wy - oy * wx >= 0 ? 1 : -1;
        wx = (-oy / o) * side;
        wy = (ox / o) * side;
      }
    }
    if (Math.abs(wx) > 0.15) b.face = wx > 0 ? 1 : -1;
    const px = b.x + wx * WALKS * dt,
      py = b.y + wy * WALKS * dt;
    // (A walker that finds itself at the basin stops and picks again.)
    if (inFount(px, py, 6)) return halt(0.3);
    b.x = px;
    b.y = py;
  }

  /** `people` are everybody here, `beasts` the corgi and the cat. */
  function step(dt: number, people: readonly Person[], beasts: readonly Pt[]) {
    rest -= dt;
    for (const b of birds) {
      // (One standing in the basin, as placed at the start, steps out.)
      if (!(b.fly > 0) && inFount(b.x, b.y, 2))
        b.y = FOUNT.y + FOUNT.wall + FOUNT.ry + 24;
      if (b.fly > 0) fly(b, dt, people, beasts);
      else if (people.some(scares(b)) || nearestOf(b, beasts, FROM.beasts)) {
        b.tx = b.ty = null;
        landing(b, FLIGHT_S, people, beasts);
        b.fly = CROUCH_S + FLIGHT_S;
      } else if (b.wait > 0) b.wait -= dt;
      else {
        if (b.tx == null || b.st !== "walk") choose(b, people);
        if (b.tx != null) walk(b, dt, people);
      }
    }
  }
  return { birds, step };
}
