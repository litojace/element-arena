import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  arc,
  disc,
  fewer,
  type G,
  type Pt,
  roundOff,
  solidShape,
  type Stage,
  stageAt,
  tapered,
  TAU,
} from "./shapes";

/**
 * Riptide (Tidelotl): the floor turns to water under the fighter, who bursts
 * up through it. The splash flares out round them like a crown, a wall of
 * water with a bead on each point; the beads let go and fall outside, the
 * wall drops back, and the water sinks away into the floor.
 *
 * Seconds: the pool opens by 0.2, the crown stands 0.46–0.64, the beads fall
 * 0.54–1.1, the wall is down by 0.92, the pool is gone at 1.8.
 */
const LENGTH = 1.8;
const LINE = -4;
const SEA = {
  ink: 0x0f5a78,
  deep: 0x1f8fae,
  base: 0x45c3d6,
  lit: 0xa6f0ee,
  foam: 0xffffff,
};
/** The pool, and the crown's foot in it, half widths. */
const POOL = 46;
const FOOT = 27;
const POINTS = 13;

/** How high the wall stands, 0 to 1: shoots up, hangs, falls back. */
const height = (t: number) =>
  easeOut(span(t, 0.26, 0.46)) * (1 - span(t, 0.64, 0.92) ** 2);

/** Point `i` of the crown: its angle, and how it differs from the rest. */
const spike = (i: number) => ({
  q: (i / POINTS) * TAU - Math.PI / 2,
  tall: mix(0.82, 1.12, hash(i + 3)),
  bead: mix(4.6, 6.8, hash(i + 13)),
  goes: 0.54 + 0.14 * hash(i + 23),
});

/** A point of the wall at angle `q`, `up` of the way to its rim. */
function wall(
  q: number,
  up: number,
  high: number,
  t: number,
  flat: number,
): Pt {
  // It leans out more and more toward its rim, as a splash does.
  const out =
      FOOT + (34 + 4 * span(t, 0.3, 0.9)) * up ** 1.8 * Math.min(1, high * 1.4),
    // The near side is lower: it must not hide the fighter.
    near = Math.max(0, Math.sin(q)),
    tall = mix(64, 15, smoothstep(0, 0.55, near));
  return {
    x: Math.cos(q) * out,
    y: LINE + 5 + Math.sin(q) * out * 0.46 * flat - tall * high * up,
  };
}

/** Where the near wall is low enough to pass in front of the feet. */
const FRONT = 0.56;
/**
 * A part of the crown: the far wall, the whole near one, or the low middle
 * of the near one alone (`feet`), which is drawn again over the fighter.
 */
function crown(
  g: G,
  s: Stage,
  t: number,
  flat: number,
  part: "far" | "near" | "feet",
  plain: boolean,
) {
  const high = height(t);
  if (high <= 0.03) return;
  const a = 1 - smoothstep(0.84, 0.92, t),
    near = part !== "far",
    [from, to] = {
      far: [Math.PI - 0.12, TAU + 0.12],
      near: [0.02, Math.PI - 0.02],
      feet: [FRONT, Math.PI - FRONT],
    }[part],
    n = plain ? 34 : 62,
    /** How far up its rim reaches at `q`: a point at each bead. */
    rim = (q: number) => {
      const f = (((q + Math.PI / 2) / TAU) * POINTS + POINTS) % POINTS,
        i = Math.round(f) % POINTS,
        d = Math.abs(f - Math.round(f)) * 2;
      return mix(0.6, spike(i).tall, (1 - d) ** 1.7);
    },
    line = (up: (q: number) => number, m = n) =>
      fewer(
        Array.from({ length: m + 1 }, (_, i) => {
          const q = mix(from, to, i / m);
          return s.at(wall(q, up(q), high, t, flat));
        }),
        0.2 * s.u,
      ),
    foot = line(() => 0, 16),
    body = (k: number) => [...line((q) => rim(q) * k), ...[...foot].reverse()];
  // Seen through itself: the far wall shows its inside, darker below.
  // Its ink runs along the rim and the foot, never down a cut side.
  const edge = (
    up: (q: number) => number,
    wide: number,
    tone: number,
    alpha: number,
  ) =>
    near
      ? // The near wall's rim thins out where it runs into the far one's.
        g.fillStyle(tone, alpha).fillPoints(tapered(line(up), wide, 0.05), true)
      : g.lineStyle(wide, tone, alpha).strokePoints(line(up));
  edge(rim, 3.6 * s.u, SEA.ink, 0.94 * a);
  g.lineStyle(3.6 * s.u, SEA.ink, 0.94 * a).strokePoints(foot);
  g.fillStyle(near ? SEA.base : SEA.deep, 0.94 * a).fillPoints(body(1), true);
  g.fillStyle(near ? SEA.lit : SEA.base, 0.55 * a).fillPoints(
    [...line((q) => rim(q) * 0.97), ...line((q) => rim(q) * 0.52).reverse()],
    true,
  );
  // Streaks that run up into every point: light through the water.
  for (let i = 0; i < POINTS; i++) {
    const q0 = spike(i).q,
      q = near ? q0 : q0 < Math.PI - 0.12 ? q0 + TAU : q0;
    if (q <= from + 0.06 || q >= to - 0.06) continue;
    const tall = spike(i).tall,
      w = near ? 0.05 : 0.085,
      p = (dq: number, up: number) => s.at(wall(q + dq, up, high, t, flat));
    g.fillStyle(SEA.lit, 0.85 * a).fillPoints(
      [p(-w * 0.5, 0.12), p(-w, 0.5), p(0, tall * 0.97), p(w * 0.15, 0.5)],
      true,
    );
    if (plain) continue;
    g.fillStyle(SEA.ink, 0.32 * a).fillPoints(
      [p(w * 1.9, 0.06), p(w * 1.5, 0.42), p(w * 2.2, 0.6), p(w * 2.6, 0.4)],
      true,
    );
  }
  // White along the rim.
  edge((q) => rim(q) * 0.985, 2.1 * s.u, SEA.foam, 0.92 * a);
}

/** A bead of water: ink round it, its shade low right, a gleam up left. */
function bead(g: G, s: Stage, c: Pt, r: number, long: number, a: number) {
  const p = s.at(c),
    round = Array.from({ length: 12 }, (_, i) => {
      const q = (i / 12) * TAU - Math.PI / 2,
        // Falling, it draws out to a point behind.
        k = i === 0 ? 1 + long : i === 1 || i === 11 ? 1 + long * 0.25 : 1;
      return {
        x: p.x + Math.cos(q) * r * s.u,
        y: p.y + Math.sin(q) * r * k * s.u,
      };
    });
  solidShape(g, round, SEA.base, SEA.ink, 1.5 * s.u, a);
  g.fillStyle(SEA.deep, 0.75 * a).fillPoints(
    [...round.slice(3, 9), { x: p.x + r * 0.2 * s.u, y: p.y + r * 0.35 * s.u }],
    true,
  );
  disc(
    g.fillStyle(SEA.foam, 0.95 * a),
    p.x - r * 0.32 * s.u,
    p.y - r * 0.32 * s.u,
    r * 0.3 * s.u,
  );
}

/** The beads on the crown's points, then on their way down outside it. */
function beads(
  under: G,
  front: G,
  s: Stage,
  t: number,
  flat: number,
  plain: boolean,
) {
  const high = height(t);
  for (let i = 0; i < POINTS; i++) {
    const o = spike(i),
      near = Math.sin(o.q) > 0.02,
      top = Math.sin(o.q) > Math.sin(FRONT) ? front : under;
    if ((t < o.goes && high < 0.16) || (plain && near && i % 2)) continue;
    const r =
      o.bead * (near ? 0.72 : 1) * (t < o.goes ? Math.min(1, high * 1.3) : 1);
    if (t < o.goes) {
      const c = wall(o.q, o.tall, high, t, flat);
      bead(top, s, { x: c.x, y: c.y - r * 0.6 }, r, 0, 1);
      continue;
    }
    const from = wall(o.q, o.tall, height(o.goes), o.goes, flat),
      out = POOL * mix(1.1, 1.4, hash(i + 33)),
      to = {
        x: Math.cos(o.q) * out,
        y: LINE + 5 + Math.sin(o.q) * out * 0.46 * flat,
      },
      fly = near ? 0.24 : 0.42,
      k = span(t, o.goes, o.goes + fly);
    if (k < 1)
      bead(
        top,
        s,
        {
          x: mix(from.x, to.x, k),
          y:
            mix(from.y - r * 0.6, to.y, k * k) -
            (near ? 5 : 4) * Math.sin(Math.PI * k),
        },
        r,
        0.9 * k,
        1,
      );
    else splash(under, s, to, t - o.goes - fly, r, flat);
  }
}
/** Where a bead lands: a ring, and three small drops hopping. */
function splash(g: G, s: Stage, c: Pt, dt: number, r: number, flat: number) {
  const k = span(dt, 0, 0.42);
  if (k <= 0 || k >= 1) return;
  const p = s.at(c),
    w = mix(5, 19, easeOut(k)) * s.u;
  g.lineStyle(2 * (1 - k) * s.u + 0.4, SEA.foam, 0.9 * (1 - k)).strokePoints(
    arc(p, w / 2, (w / 2) * 0.5 * flat, 0, TAU, 18),
    true,
  );
  for (const [i, way] of [-1, 0.2, 1].entries()) {
    const q = s.at({
      x: c.x + way * 7 * k,
      y: c.y - (13 - i * 2) * Math.sin(Math.PI * Math.min(1, k * 1.3)),
    });
    if (k < 0.75) disc(g.fillStyle(SEA.base, 1 - k), q.x, q.y, r * 0.32 * s.u);
  }
}

/** The pool: wavy edge, deep middle, light on it, rings running out. */
function pool(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const open = easeOut(span(t, 0, 0.2)),
    dry = smoothstep(0, 1, span(t, 0.95, 1.8)),
    a = Math.min(1, open * 2) * (1 - smoothstep(0.6, 1, dry));
  if (a <= 0) return;
  const size = open * (1 - 0.62 * dry),
    edge = (k: number, lift = 0) =>
      roundOff(
        Array.from({ length: 16 }, (_, i) => {
          const q = (i / 16) * TAU,
            r =
              POOL * size * k * mix(0.9, 1.08, hash(i + 51)) +
              1.4 * Math.sin(t * 5 + i * 2);
          return s.at({
            x: Math.cos(q) * r,
            y: LINE + 5 + Math.sin(q) * r * 0.46 * flat + lift,
          });
        }),
        3,
      );
  solidShape(g, edge(1), SEA.base, SEA.ink, 1.8 * s.u, a);
  g.fillStyle(SEA.deep, 0.85 * a).fillPoints(edge(0.86, 1.4), true);
  g.fillStyle(SEA.ink, 0.5 * a).fillPoints(edge(0.6, 1), true);
  for (const at of plain ? [0.5] : [0.3, 0.62, 0.86, 1.08]) {
    const k = span(t, at, at + 0.75);
    if (k <= 0 || k >= 1) continue;
    g.lineStyle(
      2.2 * (1 - k) * s.u + 0.5,
      SEA.lit,
      0.9 * a * (1 - k),
    ).strokePoints(edge(mix(0.4, 0.94, easeOut(k))), true);
  }
  // Glints lying on it, longer than they are tall.
  for (let i = 0; i < (plain ? 4 : 9); i++) {
    const q = hash(i + 61) * TAU,
      d = POOL * size * mix(0.6, 0.86, hash(i + 71)),
      p = s.at({
        x: Math.cos(q) * d + 2 * Math.sin(t * 3 + i),
        y: LINE + 5 + Math.sin(q) * d * 0.46 * flat,
      }),
      w = mix(7, 15, hash(i + 81)) * s.u;
    g.fillStyle(
      SEA.foam,
      0.75 * a * (0.6 + 0.4 * Math.sin(t * 6 + i * 2)),
    ).fillEllipse(p.x, p.y, w, w * 0.17, 10);
  }
}

export const WATER_CROWN: DrawnEntrance = {
  length: LENGTH,
  still: 0.5,
  reach: { w: 159, h: 123, feet: 0.618 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc);
    pool(under, s, t, flat, plain);
    crown(under, s, t, flat, "far", plain);
    crown(under, s, t, flat, "near", plain);
    crown(front, s, t, flat, "feet", plain);
    beads(under, front, s, t, flat, plain);
  },
};
