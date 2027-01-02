/**
 * The pond's two ducks: where they swim, and when they dabble. They look up
 * and glide over when somebody stands at the edge, and swim off from a
 * splash; they never come near the fishing line, nor over each other.
 */
import type { Person } from "../animals/mind";
import { POND } from "../plaza-scene-layout";
import type { Pt } from "../plaza-scene-types";
import {
  atEdge,
  awayFrom,
  before,
  inWater,
  LINE_ZONE,
  offLine,
  scareOf,
  type Splash,
} from "./pond-edge";
import {
  gap,
  hides,
  nearestOf,
  toward,
  visitOver,
  type Visit,
} from "./round-them";
import { HOME, Stray } from "./stray";

/** How far east of the bobber the ducks' paths end (a duck's half width and
 *  the ripples). */
const DUCK_CLEAR = 75;
/** Half a duck's length, its middle over its water line, and how clear of the
 *  line it keeps. */
const HALF = 26,
  MIDDLE = 14,
  LINE_CLEAR = 66;
/** They come over for somebody who has stood at the edge this long, for this
 *  long, then not again for a while (s). */
const NOTICES_S = 1.2,
  STAYS_S = 24,
  RESTS_S = 15;
/** Either side of them, at most this far along, and how far in from the bank
 *  (px). */
const BESIDE = 52,
  FAR = 240,
  INSET = 36;
/** Gliding over, and off from a splash this near (px/s, px, s). */
const GLIDES = 34,
  FLEES = 95,
  SPLASH = 130,
  SPLASH_S = 1.4;
/** Two ducks are never nearer than this (px, depth counted for more). */
const APART = 78,
  DEPTH = 1.6;

export function makeDucks() {
  /** Two ducks, a drake and a hen (owner: four kept swimming over each
   * other). They go round together, half a turn apart on paths of
   * different sizes, so they never meet; when one stops to dabble both
   * slow down, keeping the gap. */
  const ducks = [
    { k: "drake", off: 0, r: 0.54 },
    { k: "hen", off: Math.PI, r: 0.42 },
  ].map((d) => ({
    ...d,
    a: d.off,
    s: 0.12,
    x: 0,
    y: 0,
    face: 1,
    dab: 0,
    /** Looks up at somebody. */
    looks: false,
    /** Head under when last drawn. */
    under: false,
    stray: new Stray(),
    /** Where it swims off to, and from what. */
    flight: null as { from: Splash; spot: Pt } | null,
  }));
  let visit: (Visit & { spots: readonly [Pt, Pt] }) | null = null,
    rest = 0;

  /** Its place on its own round. Round a point east of the middle, on an
   * egg-shaped path: the half toward the dock is drawn in so its end stays
   * DUCK_CLEAR east of the bobber, so ducks keep clear of the line and the
   * bobber (owner: the line was drawn across a duck). Smooth all round. */
  function onRound(d: { a: number; r: number }): Pt {
    const cx = POND.x + 80,
      rx = Math.min(110, POND.rx * d.r * 1.2),
      c = Math.cos(d.a);
    return {
      x:
        cx +
        c *
          (c < 0
            ? // Each duck by its own path's size, so they don't bunch.
              Math.min(rx, (cx - (LINE_ZONE.bx + DUCK_CLEAR)) * (d.r / 0.55))
            : rx),
      y: POND.y + Math.sin(d.a) * POND.ry * d.r * 1.1,
    };
  }
  /** Somewhere a duck may be: in the water, east of the bobber. */
  const allowed = (p: Pt) =>
    inWater(
      offLine(
        { x: Math.max(p.x, LINE_ZONE.bx + 30), y: p.y },
        LINE_CLEAR,
        MIDDLE,
      ),
      INSET - 8,
    );
  const apart = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, (a.y - b.y) * DEPTH);
  /** Where the two wait beside somebody, in sight of them, as near as leaves
   *  room for both: one each side, or both on one where the line has the
   *  other. Without crossing. */
  function spots(who: Person): readonly [Pt, Pt] | null {
    const open: Pt[] = [];
    for (let side = BESIDE; side <= FAR; side += 12)
      for (const way of [-1, 1]) {
        const b = allowed(before(who, way * side, INSET));
        if (hides(who, b, HALF)) continue;
        const a = open.find((o) => apart(o, b) > APART + 6);
        if (a) {
          const [d, h] = ducks;
          return gap(d, a) + gap(h, b) <= gap(d, b) + gap(h, a)
            ? [a, b]
            : [b, a];
        }
        open.push(b);
      }
    return null;
  }

  function step(
    dt: number,
    people: readonly Person[],
    splashes: readonly Splash[],
  ) {
    rest -= dt;
    if (visit) {
      visit.left -= dt;
      if (visitOver(visit, people)) {
        visit = null;
        rest = RESTS_S;
      }
    } else if (rest <= 0) {
      const who = nearestOf(
        ducks[0],
        people,
        Infinity,
        (p) => p.still > NOTICES_S && atEdge(p),
      );
      // (They stand still, so it is worked out once.)
      const at = who && spots(who);
      if (at) visit = { who, left: STAYS_S, spots: at };
    }
    // The first duck leads; the other keeps half a turn behind it.
    const lead = ducks[0],
      slow = visit || ducks.some((d) => d.dab > 0);
    lead.a += lead.s * dt * (slow ? 0.2 : 1);
    const there = visit?.spots;
    ducks.forEach((d, i) => {
      d.a = lead.a + d.off;
      const round = onRound(d),
        was = { x: d.x, y: d.y },
        scare = scareOf(d, splashes, SPLASH, SPLASH_S);
      let to: Pt = HOME;
      if (scare) {
        if (d.flight?.from !== scare)
          d.flight = { from: scare, spot: awayFrom(d, scare, SPLASH, allowed) };
        const { spot } = d.flight;
        to = { x: spot.x - round.x, y: spot.y - round.y };
      } else if (there)
        to = { x: there[i].x - round.x, y: there[i].y - round.y };
      d.stray.step(dt, to, scare ? FLEES : GLIDES, scare ? 5 : 1.6);
      let at: Pt = { x: round.x + d.stray.x, y: round.y + d.stray.y };
      if (d.stray.x || d.stray.y) {
        // Eased back where it may not be: its round goes a little nearer
        // the line than a guest does.
        const most = (scare ? FLEES : GLIDES * 1.5) * dt;
        at = toward(at, allowed(at), most);
        // The second gives way to the first.
        if (i) {
          const dx = at.x - lead.x,
            dy = (at.y - lead.y) * DEPTH,
            near = Math.hypot(dx, dy) || 1;
          if (near < APART)
            at = toward(
              at,
              {
                x: lead.x + (dx / near) * APART,
                y: lead.y + ((dy / near) * APART) / DEPTH,
              },
              most * 2,
            );
        }
        d.stray.hold({ x: at.x - round.x, y: at.y - round.y });
      }
      d.x = at.x;
      d.y = at.y;
      const vx = (d.x - was.x) / (dt || 1),
        waits = !!there && !scare && gap(d, there[i]) < 14;
      if (waits && Math.abs(visit!.who.x - d.x) > 6)
        d.face = visit!.who.x > d.x ? 1 : -1;
      else if (!waits && Math.abs(vx) > 0.6) d.face = vx > 0 ? 1 : -1;
      d.looks = !!visit && !scare && d.dab <= 0;
      if (scare) d.dab = 0;
      else if (d.dab > 0) d.dab -= dt;
      else if (Math.random() < dt * 0.07) d.dab = 2;
    });
  }
  return { ducks, step };
}
