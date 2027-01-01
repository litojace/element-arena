/** The pond's two ducks: where they swim, and when they dabble. */
import { fishingLineZone } from "../plaza-fishing";
import { POND } from "../plaza-scene-layout";

/** The fishing line's run (rod tip to bobber), and how far east of the
 * bobber the ducks' paths end (a duck's half width and the ripples). */
export const LINE_ZONE = fishingLineZone();
const DUCK_CLEAR = 75;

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
    /** Head under when last drawn. */
    under: false,
  }));
  function step(dt: number) {
    // The first duck leads; the other keeps half a turn behind it.
    const lead = ducks[0];
    lead.a += lead.s * dt * (ducks.some((d) => d.dab > 0) ? 0.2 : 1);
    ducks.forEach((d) => {
      d.a = lead.a + d.off;
      // Round a point east of the middle, on an egg-shaped path: the
      // half toward the dock is drawn in so its end stays DUCK_CLEAR east
      // of the bobber, so ducks keep clear of the line and the bobber
      // (owner: the line was drawn across a duck). Smooth all round.
      const cx = POND.x + 80,
        rx = Math.min(110, POND.rx * d.r * 1.2),
        c = Math.cos(d.a),
        nx =
          cx +
          c *
            (c < 0
              ? // Each duck by its own path's size, so they don't bunch.
                Math.min(rx, (cx - (LINE_ZONE.bx + DUCK_CLEAR)) * (d.r / 0.55))
              : rx),
        ny = POND.y + Math.sin(d.a) * POND.ry * d.r * 1.1;
      d.face = nx > d.x ? 1 : -1;
      d.x = nx;
      d.y = ny;
      if (d.dab > 0) d.dab -= dt;
      else if (Math.random() < dt * 0.07) d.dab = 2;
    });
  }
  return { ducks, step };
}
