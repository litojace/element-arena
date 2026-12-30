import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, lerpColor, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { faded } from "./pens";
import {
  arc,
  billow,
  contactShadow,
  outOf,
  roundOff,
  softPool,
  stageAt,
  type G,
  type Pen,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Going Up (the Spire's 30th floor): an old brass elevator beside the
 * fighter. Two rails with a wheel on their beam come up out of the floor, a
 * birdcage car creaks up between them on its cable, a bell dings, and its
 * folding gate slides open on violet velvet and lamplight. The needle over
 * the gate stops at the third of seven marks: the tower's third tier.
 *
 * Seconds: the rails up by 0.3, the car by 0.62, ding at 0.7, the gate open
 * 0.76–1.08 and shut 1.62–1.8; the car goes down 1.78–2.2, the rails by 2.42.
 */
const LENGTH = 2.5;
const DING = 0.7;

/** Where the whole of it stands, and its size: past the end of the health bar
 *  and no higher than its foot, with the camera pulled back too, and far enough back that the fighter is plainly in front. */
const SPOT = { x: 104, y: -8, size: 0.81 };
/** Its middle, to the fighter's right, and its floor. */
const AT = 64;
const SILL = -3;
/** The stage with the middle of its sill at SPOT. */
const placed = (s: Stage): Stage => ({
  ...s,
  u: s.u * SPOT.size,
  at: (p) =>
    s.at({
      x: SPOT.x + (p.x - AT) * SPOT.size,
      y: SPOT.y + (p.y - SILL) * SPOT.size,
    }),
});
/** Half its width, inside the rails; how high the car and the frame stand. */
const HALF = 33;
const CAR = 106;
const FRAME = 136;
const RAIL = 41;
/** The gate: its opening's foot and head. */
const GATE = { foot: 7, head: 69 };

interface Tone {
  ink: number;
  base: number;
  lit: number;
  shade: number;
}
const BRASS: Tone = {
  ink: 0x4a2710,
  base: 0xd9983a,
  lit: 0xffe19a,
  shade: 0x99601f,
};
const IRON: Tone = {
  ink: 0x241a33,
  base: 0x5d5270,
  lit: 0x9d92b4,
  shade: 0x3d3450,
};
const VELVET = { dark: 0x3c2468, base: 0x6b46b0, lit: 0x9d7be6 };
const LAMP = 0xffe7a8;
const CRYSTAL: Tone = {
  ink: 0x3a1f66,
  base: 0xb98bff,
  lit: 0xf0e0ff,
  shade: 0x7a4bd0,
};

/** Where everything is at `t`. */
function stateAt(t: number) {
  const rails =
      easeOut(span(t, 0.01, 0.3)) * (1 - smoothstep(2.06, 2.42, t) ** 1.2),
    climb = smoothstep(0.1, 0.6, t),
    /** It comes in jerks, and settles a hair low as it stops. */
    creak =
      1.3 * Math.sin(t * 40) * climb * (1 - climb) * 4 -
      2.6 * Math.exp(-(t - 0.6) * 9) * Math.sin((t - 0.6) * 26) * +(t > 0.6),
    car = climb * (1 - smoothstep(1.78, 2.2, t) ** 1.15),
    open = smoothstep(0.76, 1.08, t) * (1 - smoothstep(1.62, 1.8, t)),
    rung = t - DING,
    swing =
      rung < 0 ? 0 : 0.55 * Math.exp(-rung * 3) * Math.sin(rung * 17 + 0.4);
  return { rails, car, creak, open, swing, lamp: smoothstep(0.62, 0.78, t) };
}
type State = ReturnType<typeof stateAt>;
type Place = (x: number, up: number) => Pt;

/** An upright or level bar of metal: lit on the left, shaded on the right. */
function bar(
  pen: Pen,
  at: Place,
  s: Stage,
  [x0, x1, y0, y1]: number[],
  tone: Tone,
) {
  const w = x1 - x0,
    slab = (a: number, b: number) => [
      at(a, y0),
      at(a, y1),
      at(b, y1),
      at(b, y0),
    ];
  pen.solid(slab(x0, x1), tone.base, tone.ink, 1.7 * s.u);
  pen.fill(slab(x0 + w * 0.12, x0 + w * 0.36), tone.lit);
  pen.fill(slab(x1 - w * 0.28, x1), tone.shade);
}
/** A level beam: lit along its top, shaded underneath. */
function beam(
  pen: Pen,
  at: Place,
  s: Stage,
  [x0, x1, y0, y1]: number[],
  tone: Tone,
) {
  const h = y1 - y0,
    slab = (a: number, b: number) => [
      at(x0, a),
      at(x0, b),
      at(x1, b),
      at(x1, a),
    ];
  pen.solid(slab(y0, y1), tone.base, tone.ink, 1.7 * s.u);
  pen.fill(slab(y1 - h * 0.36, y1 - h * 0.08), tone.lit);
  pen.fill(slab(y0, y0 + h * 0.3), tone.shade);
}

const WHEEL = { up: 128, r: 9.5 };
const BELL = { x: 26, up: 117 };
/** The two rails, the beam over them, the wheel the cable runs on. */
function frame(
  pen: Pen,
  at: Place,
  s: Stage,
  st: State,
  t: number,
  plain: boolean,
) {
  for (const way of [-1, 1]) {
    bar(pen, at, s, [way * RAIL - 2.6, way * RAIL + 2.6, -2, 120], IRON);
    if (!plain)
      for (const up of [24, 54, 84])
        beam(pen, at, s, [way * RAIL - 4, way * RAIL + 4, up, up + 4], BRASS);
    beam(pen, at, s, [way * RAIL - 6, way * RAIL + 6, -2, 6], BRASS);
  }
  // The wheel turns as the car moves, its spokes with it.
  const c = { x: 0, up: WHEEL.up },
    ring = (r: number, n: number) =>
      Array.from({ length: n }, (_, i) =>
        at(
          c.x + Math.cos((i / n) * Math.PI * 2) * r,
          c.up + Math.sin((i / n) * Math.PI * 2) * r,
        ),
      );
  beam(pen, at, s, [-RAIL - 5, RAIL + 5, 117, 123.5], IRON);
  // Two struts hold its axle.
  for (const way of [-1, 1])
    pen.line([at(way * 13, 123), at(0, c.up)], 3.4 * s.u, IRON.ink);
  pen.solid(ring(WHEEL.r, 20), BRASS.base, BRASS.ink, 1.7 * s.u);
  pen.fill(
    ring(WHEEL.r, 20).filter((p) => p.x <= at(-1, 0).x),
    BRASS.lit,
  );
  pen.fill(ring(WHEEL.r * 0.68, 16), BRASS.ink);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI + st.car * 7 + t * 0.001,
      dx = Math.cos(a) * WHEEL.r * 0.74,
      dy = Math.sin(a) * WHEEL.r * 0.74;
    pen.line([at(-dx, c.up - dy), at(dx, c.up + dy)], 1.9 * s.u, BRASS.base);
  }
  pen.spot(at(0, c.up), 2.6 * s.u, BRASS.lit);
}

/** The bell on the beam's right end: it swings when the car arrives. */
function bell(pen: Pen, at: Place, s: Stage, swing: number) {
  const top = { x: BELL.x, up: BELL.up },
    hang = (x: number, d: number) =>
      at(
        top.x + x * Math.cos(swing) + d * Math.sin(swing),
        top.up - d * Math.cos(swing) + x * Math.sin(swing),
      );
  pen.spot(hang(3 * Math.sin(-swing * 3), 14.5), 2.1 * s.u, BRASS.ink);
  pen.solid(
    roundOff(
      [
        hang(-1.6, 1),
        hang(-4.6, 4),
        hang(-5.2, 9),
        hang(-7.8, 13),
        hang(7.8, 13),
        hang(5.2, 9),
        hang(4.6, 4),
        hang(1.6, 1),
      ],
      3,
    ),
    BRASS.base,
    BRASS.ink,
    1.5 * s.u,
  );
  pen.fill(
    [
      hang(-3.4, 4),
      hang(-4, 9),
      hang(-5.8, 12.4),
      hang(-2, 12.4),
      hang(-1.4, 4),
    ],
    BRASS.lit,
  );
}

/** Inside: tufted velvet, a brass rail, the lamp on its rod. */
function inside(pen: Pen, at: Place, s: Stage, st: State, plain: boolean) {
  const { foot, head } = GATE,
    w = HALF - 5,
    slab = (x0: number, x1: number, y0: number, y1: number) => [
      at(x0, y0),
      at(x0, y1),
      at(x1, y1),
      at(x1, y0),
    ];
  pen.fill(
    slab(-w, w, foot, head),
    lerpColor(VELVET.dark, VELVET.base, 0.25 + 0.75 * st.lamp),
  );
  // Lamplight falls down the velvet, less and less of it.
  if (st.lamp > 0)
    for (let i = 0; i < (plain ? 3 : 6); i++) {
      const r = 27 - i * (plain ? 7 : 3.6);
      pen.fill(
        arc(at(0, 57), r * s.u, r * 1.15 * s.u, 0, Math.PI * 2, 18).map(
          (p) => ({
            x: Math.max(at(-w, 0).x, Math.min(at(w, 0).x, p.x)),
            y: Math.max(at(0, head).y, p.y),
          }),
        ),
        0xffc9a8,
        (plain ? 0.18 : 0.12) * st.lamp,
      );
    }
  if (!plain)
    for (let r = 0; r < 3; r++)
      for (let c = -2; c <= 2; c++)
        pen.spot(
          at(c * 11 + (r % 2 ? 5.5 : 0), 34 + r * 9),
          1.3 * s.u,
          VELVET.dark,
          0.75,
        );
  // Wood below the brass rail.
  pen.fill(slab(-w, w, foot, 24), 0x7a4330);
  if (!plain)
    for (const x of [-19, -6.5, 6.5, 19])
      pen.fill(slab(x - 4.6, x + 4.6, foot + 3.5, 21), 0x96573a);
  beam(pen, at, s, [-w, w, 24, 27.5], BRASS);
  // The lamp: a small globe under a brass cap.
  pen.line([at(0, head), at(0, 64)], 1.6 * s.u, BRASS.ink);
  pen.spot(at(0, 59), 5.2 * s.u, BRASS.ink);
  pen.spot(at(0, 59), 4 * s.u, lerpColor(0xb79ad6, 0xfffbe6, st.lamp));
  pen.fill([at(-5, 61), at(-2.4, 65), at(2.4, 65), at(5, 61)], BRASS.base);
}

/** The folding gate: crossed bars that close up toward the right post. */
function gate(pen: Pen, at: Place, s: Stage, open: number, plain: boolean) {
  const right = HALF - 5,
    wide = (right * 2 - 11) * (1 - open) + 11,
    left = right - wide,
    n = plain ? 4 : 5,
    rows = 5,
    { foot, head } = GATE,
    x = (i: number) => left + (wide * i) / n,
    up = (j: number) => mix(foot + 1, head - 1, j / rows),
    lines: Pt[][] = [];
  for (let i = 0; i < n; i++)
    for (const from of [0, 1])
      lines.push(
        Array.from({ length: rows + 1 }, (_, j) =>
          at(x(i + ((j + from) % 2)), up(j)),
        ),
      );
  for (const l of lines) pen.line(l, 3 * s.u, BRASS.ink);
  for (const l of lines) pen.line(l, 1.5 * s.u, BRASS.base);
  // Its leading post, with a handle.
  bar(pen, at, s, [left - 1.6, left + 2, foot, head], BRASS);
  pen.spot(at(left + 0.2, 37), 2.9 * s.u, BRASS.ink);
  pen.spot(at(left - 0.2, 37.4), 1.8 * s.u, BRASS.lit);
}

/** The car's brass: its floor, posts, the dial over the gate, the dome. */
function car(
  pen: Pen,
  at: Place,
  s: Stage,
  st: State,
  t: number,
  plain: boolean,
) {
  inside(pen, at, s, st, plain);
  gate(pen, at, s, st.open, plain);
  for (const way of [-1, 1])
    bar(pen, at, s, [way * 30.5 - 2.7, way * 30.5 + 2.7, 5, 72], BRASS);
  beam(pen, at, s, [-HALF - 3, HALF + 3, 0, 7], BRASS);
  // The dome: ribs of a birdcage over dark, closed at a violet crystal.
  const dome = (k: number, high = 1) =>
    arc(at(0, 77), 32 * k * s.u, 23 * high * s.u, Math.PI, Math.PI * 2, 14);
  pen.solid(dome(1), IRON.shade, BRASS.ink, 3.4 * s.u);
  pen.line(dome(0.97), 2.6 * s.u, BRASS.base);
  for (const k of plain ? [0.45] : [0.72, 0.3]) {
    pen.line(dome(k, 0.98), 3 * s.u, BRASS.ink);
    pen.line(dome(k, 0.98), 1.6 * s.u, BRASS.base);
  }
  pen.line(dome(0.97).slice(1, 7), 1.3 * s.u, BRASS.lit);
  beam(pen, at, s, [-HALF - 3, HALF + 3, 69, 78], BRASS);
  // The floor dial: a cream half moon, seven marks, its needle at the third.
  const hub = at(0, 73),
    half = (r: number, n = 14) =>
      arc(hub, r * s.u, r * s.u, Math.PI, Math.PI * 2, n),
    needle =
      Math.PI * mix(0.02, 2.5 / 7, smoothstep(0.12, 0.64, t)) + 0.12 * st.swing;
  pen.solid(half(16.5), BRASS.base, BRASS.ink, 1.6 * s.u);
  pen.fill(half(13.8), BRASS.ink);
  pen.fill(half(13), lerpColor(0xe9dcc2, 0xfffbe6, st.lamp));
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1 + (i + 0.5) / 7),
      p = (r: number) => ({
        x: hub.x + Math.cos(a) * r * s.u,
        y: hub.y + Math.sin(a) * r * s.u,
      });
    pen.line(
      [p(9), p(11.8)],
      (i === 2 ? 2.4 : 1.3) * s.u,
      i === 2 && st.lamp > 0.5 ? 0x7a4bd0 : BRASS.ink,
    );
  }
  const tip = Math.PI + needle,
    side = (d: number, r: number) => ({
      x: hub.x + Math.cos(tip + d) * r * s.u,
      y: hub.y + Math.sin(tip + d) * r * s.u,
    });
  pen.fill(
    [side(-Math.PI / 2, 1.5), side(0, 10.6), side(Math.PI / 2, 1.5)],
    0xb3362f,
  );
  pen.spot(hub, 2.5 * s.u, BRASS.shade);
  crystal(pen, at, s);
}

/** The violet crystal on top, as the tower wears one, and the cable's ring. */
function crystal(pen: Pen, at: Place, s: Stage) {
  beam(pen, at, s, [-5, 5, 98, 101], BRASS);
  const [l, r, top, low] = [
    at(-4.4, 104.5),
    at(4.4, 104.5),
    at(0, 111),
    at(0, 101),
  ];
  pen.solid([l, top, r, low], CRYSTAL.base, CRYSTAL.ink, 1.4 * s.u);
  pen.fill([l, top, at(-0.6, 104)], CRYSTAL.lit);
  pen.fill([r, low, at(0.6, 104)], CRYSTAL.shade);
}

/** The ding: two bowed strokes to each side of the bell. */
function ding(g: G, s: Stage, t: number, plain: boolean) {
  for (let j = 0; j < (plain ? 1 : 2); j++) {
    const k = span(t, DING + j * 0.1, DING + 0.42 + j * 0.1);
    if (k <= 0 || k >= 1) continue;
    const r = mix(11, 21, easeOut(k)) * s.u,
      a = Math.sin(Math.PI * k ** 0.7),
      c = s.at({ x: AT + BELL.x, y: SILL - BELL.up + 9 });
    for (const mid of [Math.PI * 0.86, Math.PI * 0.14]) {
      const line = arc(c, r, r, mid - 0.5, mid + 0.5, 7);
      g.lineStyle(4 * s.u, BRASS.ink, 0.75 * a).strokePoints(line);
      g.lineStyle(2 * s.u, BRASS.lit, a).strokePoints(line);
    }
  }
}

/** Dust it shakes off the floor as it comes and as it goes. */
function dust(g: G, s: Stage, t: number, plain: boolean) {
  for (const [from, to] of [
    [0.02, 0.8],
    [2.02, 2.46],
  ]) {
    const k = span(t, from, to);
    if (k <= 0 || k >= 1) continue;
    for (let i = 0; i < (plain ? 4 : 7); i++) {
      const way = i % 2 ? 1 : -1,
        r = mix(6, 11, hash(i + 3)) * (0.5 + 0.6 * k);
      g.fillStyle(0xe6dcee, 0.5 * Math.min(1, k * 6) * (1 - k)).fillPoints(
        billow(r, r * 0.6, i, { n: 26, puffs: 4, roll: k * 2 }).map((p) =>
          s.at({
            x: AT + way * (30 + 4 * i * (0.4 + easeOut(k))) + p.x,
            y: SILL + 1 - 8 * k * hash(i + 6) + p.y,
          }),
        ),
        true,
      );
    }
  }
}

/** The sill in the floor it stops at, and the lamplight out of its door. */
function floor(g: G, s: Stage, st: State, flat: number, plain: boolean) {
  const seen = Math.min(1, st.rails * 3);
  softPool(
    g,
    s,
    { x: AT + 6, y: 4, w: 112, flat },
    IRON.ink,
    0.45 * seen,
    plain ? 3 : 6,
  );
  contactShadow(g, s, { x: AT, y: SILL, w: 88 * st.rails }, seen);
  if (st.open <= 0.01) return;
  // Its door's shape on the floor, wider toward us, in three soft steps.
  for (const [grow, a] of [
    [1.12, 0.14],
    [1, 0.16],
    [0.86, 0.2],
  ]) {
    const mid = mix(-28, -5, st.open),
      half = 23 * st.open * grow,
      deep = 62 * flat * grow,
      lean = 16 * grow;
    g.fillStyle(LAMP, a * st.open).fillPoints(
      [
        s.at({ x: AT + mid - half, y: SILL + 2 }),
        s.at({ x: AT + mid + half, y: SILL + 2 }),
        s.at({ x: AT + mid + half * 1.35 - lean, y: SILL + 2 + deep }),
        s.at({ x: AT + mid - half * 1.35 - lean, y: SILL + 2 + deep }),
      ],
      true,
    );
  }
}

export const GOING_UP: DrawnEntrance = {
  length: LENGTH,
  still: 1.25,
  reach: { w: 326, h: 182, feet: 0.8 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    _front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = placed(stageAt(x, y, sc)),
      st = stateAt(t);
    floor(under, s, st, flat, plain);
    if (st.rails > 0.01) {
      const sunk = (share: number, tall: number) => (1 - share) * (tall + 6),
        down = sunk(st.rails, FRAME),
        carDown = down + sunk(st.car, CAR) + st.creak,
        place =
          (low: number): Place =>
          (dx, up) =>
            s.at({ x: AT + dx, y: SILL - up + low }),
        // Its last inches fade, so no lone tip is left on the floor.
        pen = outOf(
          faded(under, smoothstep(0.05, 0.2, st.rails)),
          s.at({ x: 0, y: SILL + 2 }).y,
        ),
        fixed = place(down),
        moving = place(carDown);
      // The cable, from the wheel down to the car.
      const cable = [fixed(0, WHEEL.up), moving(0, CAR)];
      cable[1].y = Math.min(cable[1].y, s.at({ x: 0, y: SILL + 2 }).y);
      pen.line(cable, 3.2 * s.u, IRON.ink);
      pen.line(cable, 1.4 * s.u, IRON.lit);
      if (st.car > 0.01) car(pen, moving, s, st, t, plain);
      frame(pen, fixed, s, st, t, plain);
      bell(pen, fixed, s, st.swing);
    }
    dust(under, s, t, plain);
    ding(under, s, t, plain);
  },
};
