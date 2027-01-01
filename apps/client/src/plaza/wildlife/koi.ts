/**
 * The pond's three koi: where they swim, and when one leaps. They gather
 * below somebody who stands at the edge, and dart from a splash.
 */
import type { Person } from "../animals/mind";
import { koiCanLeap } from "../plaza-koi";
import { POND } from "../plaza-scene-layout";
import type { Pt } from "../plaza-scene-types";
import {
  atEdge,
  awayFrom,
  before,
  inWater,
  nearSide,
  offLine,
  scareOf,
  type Splash,
} from "./pond-edge";
import { nearestOf, visitOver, type Visit } from "./round-them";
import { HOME, Stray } from "./stray";

/** They come for somebody who has stood this long, for this long, then not
 *  again for a while (s). */
const NOTICES_S = 0.8,
  STAYS_S = 40,
  RESTS_S = 12;
/** How clear of the line and the bobber they gather, and of the bank (px). */
const LINE_CLEAR = 82,
  INSET = 30;
/** From one's place to the next along the bank (px). */
const BESIDE = 64;
/** Swimming over, and darting from a splash this near (px/s, px, s). */
const SWIMS = 60,
  DARTS = 190,
  SPLASH = 105,
  SPLASH_S = 0.7;
/** They turn no faster than this (radians/s). */
const TURNS = 5;

interface Koi extends Pt {
  a: number;
  s: number;
  jump: number;
  c: string;
  ang: number;
  /** In the air when last drawn. */
  out?: boolean;
  stray: Stray;
  /** Where it darts to, and from what. */
  flight: { from: Splash; spot: Pt } | null;
}

export function makeKoi() {
  const koi = [0, 1, 2].map((i): Koi => ({
    a: i * 2,
    x: POND.x,
    y: POND.y,
    s: 0.3 + i * 0.1,
    jump: 0,
    c: ["#ff8a3d", "#ffffff", "#ffd65b"][i],
    ang: 0,
    stray: new Stray(),
    flight: null,
  }));
  let visit: Visit | null = null,
    rest = 0,
    first = true;

  /** Where they wait below them, clear of the anglers' water. (Where that
   *  leaves too little, the last keeps to its round.) */
  function places(who: Person): Pt[] {
    const spots: Pt[] = [];
    for (const side of [-1, 1, 0, -2, 2, -3, 3]) {
      const spot = before(
        who,
        side * BESIDE,
        // Straight before them further out, where they don't hide it.
        side ? 40 : nearSide(who) ? 84 : 58,
      );
      if (offLine(spot, LINE_CLEAR) === spot) spots.push(spot);
      if (spots.length === koi.length) break;
    }
    return spots;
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
        koi[0],
        people,
        Infinity,
        (p) => p.still > NOTICES_S && atEdge(p),
      );
      if (who) visit = { who, left: STAYS_S };
    }
    const waits = visit && places(visit.who);
    koi.forEach((f, i) => {
      if (f.jump) {
        f.jump += dt * 1.4;
        if (f.jump >= 1) f.jump = 0;
        return;
      }
      f.a += f.s * dt;
      const round = {
          x: POND.x + Math.cos(f.a) * POND.rx * 0.55,
          y: POND.y + Math.sin(f.a * 1.3) * POND.ry * 0.5,
        },
        scare = scareOf(f, splashes, SPLASH, SPLASH_S);
      let spot: Pt | null = null;
      if (waits?.[i])
        // Slowly round a small ring there.
        spot = {
          x: waits[i].x + Math.cos(f.a * 3) * 8,
          y: waits[i].y + Math.sin(f.a * 3) * 5,
        };
      if (scare) {
        if (f.flight?.from !== scare)
          f.flight = {
            from: scare,
            spot: awayFrom(f, scare, SPLASH, (p) => inWater(p, INSET)),
          };
        ({ spot } = f.flight);
      }
      f.stray.step(
        dt,
        spot ? { x: spot.x - round.x, y: spot.y - round.y } : HOME,
        scare ? DARTS : SWIMS,
        scare ? 9 : 2.4,
      );
      let at: Pt = { x: round.x + f.stray.x, y: round.y + f.stray.y };
      if (f.stray.x || f.stray.y) {
        at = inWater(at, INSET);
        f.stray.hold({ x: at.x - round.x, y: at.y - round.y });
      }
      const dx = at.x - f.x,
        dy = at.y - f.y;
      if (Math.hypot(dx, dy) > dt * 1.5) {
        const way = Math.atan2(dy, dx),
          turn = Math.atan2(Math.sin(way - f.ang), Math.cos(way - f.ang)),
          most = first ? Math.PI : TURNS * dt * (scare ? 3 : 1);
        f.ang += Math.max(-most, Math.min(most, turn));
      }
      f.x = at.x;
      f.y = at.y;
      if (!visit && Math.random() < dt * 0.03 && koiCanLeap(POND, f.x, f.y))
        f.jump = 0.01;
    });
    first = false;
  }
  return { koi, step };
}
