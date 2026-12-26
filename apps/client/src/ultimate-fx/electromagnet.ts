import type { Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { StillDrawings } from "../graphics-list/still-drawings";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, hash, type G } from "../fx-kits";
import { clamp01, easeIn, pop } from "../skins/fx-timing";
import { faded } from "../boss-skills/kit/calm";
import { hold, type Moment } from "./held";
import { SQ, floorArc, floorRing, footShade, onRing, type Pt } from "./solids";
import { comesIn } from "./still-fade";
import { CRACKED } from "../floor-marks/looks/stone";

/**
 * Coilemur · Electromagnet: a horseshoe magnet as tall as two fighters comes
 * up out of the floor behind Coilemur, red pole and blue. Its field lies on
 * the floor as a real magnet's does, loop within loop from pole to pole; bolts,
 * nuts and cogs lying about are dragged in along the floor, leap, and clank on
 * to it with every pull, until it bristles. When it ends they all drop, and
 * the magnet goes back under.
 *
 * It moves with Coilemur and stands behind the group it gathers: whoever it
 * drags in from the back stops in front of it. It is drawn behind every
 * fighter in its field, so even one still on the way in, or a friend it
 * doesn't pull, is never lost behind it.
 */
const RED = 0xe0403f;
const BLUE = 0x3b6fd8;
const STEEL = 0xb9c3d1;
const INK = 0x1f1a33;
const WHITE = 0xffffff;

/** Seconds to come up, and to let go and go under. */
const RISE = 0.24;
const GOES = 0.75;

/* The horseshoe: a bend with a straight leg either side (world units). */
const SPAN = 52;
/** How far the floor is broken round it, of its half width, and how long that
 * stays once it has gone under (s). */
const BROKEN = 1.25,
  STAYS = 1.9;
const THICK = 31;
const LEG = 64;
/** How far behind Coilemur it stands: past where a pull stops. */
const BACK = 45;
/** How much of its bend stays under the floor. */
export const BEDDED = 9;
const TALL = LEG + SPAN + THICK / 2;
const BEND = Math.PI * SPAN;
const LONG = LEG * 2 + BEND;
/** Where its bare steel tips start, along it. */
const TIP = 25 / LONG;

/** How far its ink goes round it. */
const RIM = 2.5;

/** Its middle line, red tip (0) to blue tip (1), foot at (0, 0), and which way is out. */
function along(u: number): { p: Pt; out: Pt } {
  const d = clamp01(u) * LONG,
    top = -TALL;
  if (d < LEG) return { p: { x: -SPAN, y: top + d }, out: { x: -1, y: 0 } };
  if (d > LEG + BEND)
    return { p: { x: SPAN, y: top + (LONG - d) }, out: { x: 1, y: 0 } };
  const a = Math.PI - (d - LEG) / SPAN,
    out = { x: Math.cos(a), y: Math.sin(a) };
  return {
    p: { x: out.x * SPAN, y: top + LEG + out.y * SPAN },
    out,
  };
}

/** How far round the floor's cut across it comes, seen from the camera: at
 * most, and for each unit of its half width. */
const CUT_DEEP = 6,
  CUT_ROUND = 0.42;
/** How deep in the floor's plane the cut across it is at `x`, `sunk` world
 * units down and `ink` wider all round: round under each leg, and under the
 * bend once that is all that is left in the floor. */
function cutAt(x: number, sunk: number, ink = 0) {
  // How far over the middle of the bend the floor is.
  const over = SPAN + THICK / 2 - sunk,
    half = THICK / 2,
    to =
      over <= 0
        ? SPAN + half
        : Math.sqrt(Math.max(0, (SPAN + half) ** 2 - over ** 2)),
    from =
      over <= 0
        ? SPAN - half
        : Math.sqrt(Math.max(0, (SPAN - half) ** 2 - over ** 2)),
    // One cut under the bend, or one under each leg.
    middle = from > 0 ? (from + to) / 2 : 0,
    wide = from > 0 ? (to - from) / 2 : to,
    share = wide > 0 ? (Math.abs(x) - middle) / (wide + ink) : 1;
  return (
    (Math.min(CUT_DEEP, wide * CUT_ROUND) * closing(sunk) + ink) *
    Math.sqrt(Math.max(0, 1 - share ** 2))
  );
}

/** A spot on it, `sunk` world units down, and how far under the floor's cut
 * it is: above it, less than nothing. `ink` goes past the cut and the tips. */
function sunkSpot(sunk: number, u: number, off: number, ink: number) {
  const { p, out } = along(u),
    x = p.x + out.x * off,
    floor = cutAt(x, sunk, ink),
    past = u <= 0 || u >= 1 ? ink : 0,
    y = p.y + out.y * off + sunk - past;
  return { x, y: Math.min(floor, y), under: y - floor };
}
/** How much its ink and the floor's cut across it still show, 0 to 1: the last
 * of the tips closes with its cut, it doesn't lie there as a slice. */
const closing = (sunk: number) => clamp01((TALL - sunk) / 16);
/** Where a spot on it shows, cut off at the floor. */
const spot = (at: Pt, sunk: number, u: number, off: number): Pt => {
  const { x, y } = sunkSpot(sunk, u, off, 0);
  return { x: at.x + x, y: at.y + y };
};

/** Points along each end the floor cuts. */
const CUT_STEPS = 6;
/**
 * A strip of it between two places along it and two depths across it, `ink`
 * past the floor's cut. Only what stands out of the floor is drawn, and each
 * leg the floor cuts ends on the cut itself.
 */
function strip(
  g: G,
  at: Pt,
  sunk: number,
  [u0, u1]: readonly [number, number],
  [o0, o1]: readonly [number, number],
  color: number,
  ink = 0,
) {
  const n = Math.max(1, Math.ceil((u1 - u0) * 30)),
    us = Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n),
    stands = (u: number) =>
      Math.min(
        sunkSpot(sunk, u, o0, ink).under,
        sunkSpot(sunk, u, o1, ink).under,
      ) < 0,
    // Where it goes into the floor, between a place out of it and one in it.
    enters = (out: number, under: number) => {
      for (let i = 0; i < 8; i++) {
        const mid = (out + under) / 2;
        if (stands(mid)) out = mid;
        else under = mid;
      }
      return out;
    },
    show = (x: number, y: number): Pt => ({ x: at.x + x, y: at.y + y }),
    side = (run: number[], off: number) =>
      run.map((u) => {
        const { x, y } = sunkSpot(sunk, u, off, ink);
        return show(x, y);
      }),
    // Along the cut from one depth to the other.
    cut = (u: number, a: number, b: number) => {
      const from = sunkSpot(sunk, u, a, ink).x,
        to = sunkSpot(sunk, u, b, ink).x;
      return Array.from({ length: CUT_STEPS - 1 }, (_, i) => {
        const x = from + ((to - from) * (i + 1)) / CUT_STEPS;
        return show(x, cutAt(x, sunk, ink));
      });
    };
  g.fillStyle(color, 1);
  for (let i = 0; i <= n; i++) {
    if (!stands(us[i])) continue;
    const first = i;
    while (i < n && stands(us[i + 1])) i++;
    const cutFirst = first > 0,
      cutLast = i < n,
      run = us.slice(first, i + 1);
    if (cutFirst) run.unshift(enters(us[first], us[first - 1]));
    if (cutLast) run.push(enters(us[i], us[i + 1]));
    g.fillPoints(
      [
        ...side(run, o0),
        ...(cutLast ? cut(run[run.length - 1], o0, o1) : []),
        ...side(run, o1).reverse(),
        ...(cutFirst ? cut(run[0], o1, o0) : []),
      ],
      true,
    );
  }
}

export function horseshoe(g: G, at: Pt, sunk: number, accent: number) {
  const half = THICK / 2,
    back = { x: at.x + 7, y: at.y },
    rim = RIM * closing(sunk);
  if (sunk >= TALL) return;
  // Its far side, turned from the light, then its own ink.
  strip(g, back, sunk, [0, 1], [-half - rim, half + rim], INK, rim);
  strip(g, at, sunk, [0, 1], [-half - rim, half + rim], INK, rim);
  for (const [span, color] of [
    [[0, 0.5], mixColour(RED, accent, 0.04)],
    [[0.5, 1], mixColour(BLUE, accent, 0.04)],
    [[0, TIP], STEEL],
    [[1 - TIP, 1], STEEL],
  ] as const) {
    strip(g, at, sunk, span, [-half, half], color);
    // Round like a bar: lit where it faces up and left, deep where it turns
    // away, a piece at a time round the bend.
    const n = Math.max(1, Math.round((span[1] - span[0]) * 16));
    for (let i = 0; i < n; i++) {
      const u0 = span[0] + ((span[1] - span[0]) * i) / n,
        u1 = u0 + (span[1] - span[0]) / n,
        { out } = along((u0 + u1) / 2),
        lit = out.x * -0.8 + out.y * -0.6;
      for (const [facing, a, b] of [
        [lit, half * 0.42, half],
        [-lit, -half, -half * 0.42],
      ])
        strip(
          g,
          at,
          sunk,
          [u0, u1],
          [a, b],
          facing > 0
            ? mixColour(color, WHITE, 0.5 * facing)
            : mixColour(color, INK, -0.5 * facing),
        );
    }
  }
  // Where paint meets steel.
  for (const u of [TIP, 1 - TIP])
    strip(g, at, sunk, [u - 0.004, u + 0.004], [-half, half], INK);
}

/** Under this size a bit's ink thins with it: the last of it is no black dot. */
const INKED = 5;
/** A bit of scrap: a nut, a bolt, a cog or a plate, turned by `turn`. */
export function scrap(
  g: G,
  p: Pt,
  kind: number,
  size: number,
  turn: number,
  a = 1,
) {
  if (size < 0.4) return;
  const ink = Math.min(1, size / INKED);
  const round = (n: number, r: (i: number) => number) =>
      Array.from({ length: n }, (_, i) => ({
        x: p.x + Math.cos(turn + (i * TAU) / n) * r(i),
        y: p.y + Math.sin(turn + (i * TAU) / n) * r(i),
      })),
    slab = (x0: number, x1: number, h: number) =>
      [
        [x0, -h],
        [x1, -h],
        [x1, h],
        [x0, h],
      ].map(([u, v]) => ({
        x: p.x + (u * Math.cos(turn) - v * Math.sin(turn)) * size,
        y: p.y + (u * Math.sin(turn) + v * Math.cos(turn)) * size,
      })),
    dark = mixColour(STEEL, INK, 0.45),
    pale = mixColour(STEEL, WHITE, 0.45);
  if (kind === 0 || kind === 2) {
    const teeth = kind === 2;
    const shape = (grow: number) =>
      teeth
        ? round(16, (i) => (i % 4 < 2 ? 1.12 : 0.82) * size + grow)
        : round(6, () => size + grow);
    g.fillStyle(INK, a).fillPoints(shape(2 * ink), true);
    g.fillStyle(teeth ? 0xc99a4e : STEEL, a).fillPoints(shape(0), true);
    g.fillStyle(teeth ? 0xe9c57f : pale, a).fillCircle(
      p.x - size * 0.12,
      p.y - size * 0.14,
      size * 0.62,
    );
    g.fillStyle(INK, a).fillCircle(p.x, p.y, size * 0.36);
    return;
  }
  const parts =
    kind === 1
      ? [slab(-1.3, -0.65, 0.8), slab(-0.65, 1.35, 0.36)]
      : [slab(-1, 1, 0.72)];
  for (const part of parts)
    g.fillStyle(INK, a)
      .fillPoints(part, true)
      .lineStyle(3.4 * ink, INK, a)
      .strokePoints([...part, part[0]]);
  for (const part of parts) g.fillStyle(STEEL, a).fillPoints(part, true);
  g.fillStyle(kind === 1 ? dark : pale, a).fillPoints(
    kind === 1 ? slab(-0.4, 1.35, 0.13) : slab(-0.8, 0.2, 0.2),
    true,
  );
}

interface Bit {
  /** The pull that brings it in (s). */
  lands: number;
  /** Where it lay, and where on the magnet it sticks. */
  from: number;
  far: number;
  u: number;
  off: number;
  kind: number;
  size: number;
  turn: number;
}
/** Seconds a bit takes from the edge to the magnet. */
const FLIGHT = 0.4;
/** What flies in with each pull: the first few straight to the bare tips. */
function bitsOf(z: Zone, each: number): Bit[] {
  const { duration, tickDelay = 0, tickInterval = 0.4 } = z.ability,
    bits: Bit[] = [];
  for (let n = 0; tickDelay + n * tickInterval < duration; n++)
    for (let i = 0; i < each; i++) {
      const s = z.id * 17 + n * 7 + i,
        blue = i % 2,
        place = hash(s + 0.3) ** 1.6 * 0.36;
      bits.push({
        lands: tickDelay + n * tickInterval + i * 0.025,
        from: hash(s) * TAU,
        far: 0.72 + hash(s + 0.7) * 0.24,
        u: blue ? 1 - place : place,
        off: (hash(s + 0.5) - 0.4) * THICK * 1.1,
        kind: Math.floor(hash(s + 0.9) * 4),
        size: 6.5 + hash(s + 0.1) * 3.5,
        turn: hash(s + 0.6) * TAU,
      });
    }
  return bits;
}

/** Bits on their way (on the floor, then a leap), stuck, or dropping. */
function drawBits(
  fx: Fx,
  g: G,
  z: Zone,
  at: Pt,
  sunk: number,
  m: Moment<Zone>,
) {
  // Those already on their way as it begins come up out of nothing too.
  const begun = Math.min(1, m.age / 0.08);
  for (const b of bitsOf(z, fx.lavish ? 6 : 3)) {
    const k = (m.age - b.lands) / FLIGHT + 1,
      home = spot(at, sunk, b.u, b.off);
    if (k <= 0 || (k < 1 && m.gone > 0)) continue;
    if (k >= 1 && m.gone > 0) {
      // Let go: down it drops, one small hop, and it is gone.
      const t = clamp01((m.gone * GOES - 0.02 - hash(b.turn) * 0.08) / 0.55),
        // From where it stuck.
        fall = spot(at, BEDDED, b.u, b.off),
        floor = at.y + 6 + hash(b.from) * 22,
        hop = t < 0.5 ? 0 : 14 * Math.sin(((t - 0.5) / 0.5) * Math.PI);
      scrap(
        t < 0.5 ? g : fx.stand(floor),
        {
          x: fall.x + (hash(b.from + 1) - 0.5) * 60 * t,
          y: fall.y + (floor - fall.y) * easeIn(clamp01(t / 0.5)) - hop,
        },
        b.kind,
        // Heaped up, they would be seen through one another in a fade.
        b.size * (1 - smoothstep(0.7, 1, t)),
        b.turn + t * 5,
      );
      continue;
    }
    if (k >= 1) {
      scrap(g, home, b.kind, b.size, b.turn);
      continue;
    }
    const pull = easeIn(k),
      from = onRing(at.x, at.y, z.radius * b.far, b.from),
      leap = smoothstep(0.55, 1, k),
      ground = {
        x: from.x + (home.x - from.x) * pull,
        y: from.y + (at.y - from.y) * pull,
      },
      p = { x: ground.x, y: ground.y + (home.y - at.y) * leap };
    fx.floorSolid
      .fillStyle(INK, 0.28 * Math.min(begun, k * 6))
      .fillEllipse(ground.x + 2, ground.y + 5, b.size * 2.4, b.size * 1.1);
    scrap(
      leap > 0 ? g : fx.floorSolid,
      p,
      b.kind,
      b.size * Math.min(begun, k * 6),
      b.turn + k * 7,
    );
  }
}

/** Each half of a loop, by the field's size and its own: it only fades. */
const halfLoops = new StillDrawings<string>(24);
/** Its field on the floor: loops from pole to pole, as filings show them. */
function field(
  fx: Fx,
  at: Pt,
  r: number,
  now: number,
  shown: number,
  c: number,
) {
  const g = fx.floorSolid,
    loops = fx.lavish ? [0.36, 0.56, 0.78, 1] : [0.56, 1],
    // r = L·sin²θ, the shape of a magnet's own field.
    on = (from: Pt, size: number, th: number, side: number): Pt => {
      const d = r * 0.97 * size * Math.sin(th) ** 2;
      return {
        x: from.x - Math.cos(th) * (SPAN + d * 0.9),
        // From the poles' feet, out round Coilemur.
        y: from.y - BACK * Math.cos(th) ** 2 + side * Math.sin(th) * d * SQ,
      };
    };
  for (const size of loops)
    for (const side of [-1, 1]) {
      const n = fx.lavish ? 44 : 26,
        loop = (g: G, alpha: number) => {
          const pts = Array.from({ length: n + 1 }, (_, i) =>
            on({ x: 0, y: 0 }, size, (i / n) * Math.PI, side),
          );
          for (const [half, color] of [
            [0, RED],
            [1, BLUE],
          ])
            g.lineStyle(3, color, 0.5 * alpha).strokePoints(
              pts.slice((half * n) / 2, ((half + 1) * n) / 2 + 1),
            );
        };
      halfLoops.put(g, `${r} ${size} ${side} ${n}`, at.x, at.y, shown, loop);
      // Filings running along it, red to blue.
      for (let i = 0; i < 3; i++) {
        const th = ((now / 900 + i / 3 + size) % 1) * Math.PI,
          p = on(at, size, th, side),
          q = on(at, size, Math.min(Math.PI, th + 0.09), side);
        g.lineStyle(3.5, mixColour(c, WHITE, 0.5), 0.95 * shown).lineBetween(
          p.x,
          p.y,
          q.x,
          q.y,
        );
      }
    }
}

function drawMagnet(fx: Fx, m: Moment<Zone>) {
  const z = m.held,
    at = { x: z.x, y: z.y + 3 - BACK },
    now = fx.reduced ? 0 : fx.time,
    { tickDelay = 0, tickInterval = 0.4 } = z.ability,
    since = m.age - tickDelay,
    // Each pull: 0 to 1, over in a third of a second.
    beat = since < 0 || m.gone ? 1 : clamp01((since % tickInterval) / 0.33),
    // Slow out of the floor, tips first.
    up = fx.reduced ? 1 : pop(smoothstep(0, RISE, m.age)),
    under = smoothstep(0.42, 0.85, m.gone),
    jolt = (1 - beat) * 3 * (fx.reduced ? 0 : Math.sin(beat * 20)),
    foot = { x: at.x + jolt, y: at.y },
    sunk = BEDDED + (TALL - BEDDED) * Math.max(1 - up, under),
    // Reduce motion: it stands there, and fades in.
    come = fx.reduced ? comesIn(m.age) : 1,
    g = (come < 1 ? faded(fx, come) : fx).stand(z.y - z.radius * SQ),
    shown = (1 - smoothstep(0, 0.4, m.gone)) * Math.min(1, m.age / 0.12);
  if (shown > 0) {
    fx.essential(() => {
      const ring = fx.floorSolid,
        half = Math.PI / 2;
      ring
        .fillStyle(z.color, 0.1 * shown)
        .fillEllipse(z.x, z.y, z.radius * 2, z.radius * 2 * SQ, 64);
      floorRing(ring, z, z.radius, 8, INK, 0.45 * shown);
      floorArc(ring, z.x, z.y, z.radius, half, half * 3, 4.5, RED, shown);
      floorArc(ring, z.x, z.y, z.radius, -half, half, 4.5, BLUE, shown);
      // The pull itself, from the edge in.
      if (!m.gone && beat < 1)
        floorRing(
          ring,
          z,
          z.radius * (1 - 0.72 * beat),
          4,
          mixColour(z.color, WHITE, 0.4),
          0.75 * smoothstep(0, 0.2, beat) * (1 - beat) * shown,
        );
    });
    field(fx, z, z.radius, now, shown, z.color);
    crackle(fx, z, now, shown);
  }
  footShade(fx, at.x, at.y, 120, 1.3 * (1 - under) * come * Math.min(1, up));
  horseshoe(g, foot, sunk, z.color);
  drawBits(fx, g, z, foot, sunk, m);
  // The arc is out before the tips it hangs between go down.
  if (up > 0.8)
    sparks(fx, foot, sunk, z, now, beat, 1 - smoothstep(0, 0.25, m.gone));
}

/** Small arcs running round the edge. */
function crackle(fx: Fx, z: Zone, now: number, shown: number) {
  if (fx.reduced) return;
  for (let i = 0; i < (fx.lavish ? 5 : 2); i++) {
    const a = now / 800 + (i * TAU) / 5 + hash(i + z.id) * 0.5,
      p = onRing(z.x, z.y, z.radius, a),
      q = onRing(z.x, z.y, z.radius, a + 0.24);
    fx.bolt(p.x, p.y, q.x, q.y, z.color, {
      width: 2,
      jag: 0.3,
      seed: i + Math.floor(now / 90),
      alpha: 0.8 * shown,
      depth: 1,
    });
  }
}

/** The arc from tip to tip, brightest as it pulls. */
function sparks(
  fx: Fx,
  at: Pt,
  sunk: number,
  z: Zone,
  now: number,
  beat: number,
  shown: number,
) {
  if (shown <= 0) return;
  const a = spot(at, sunk, 0, 0),
    b = spot(at, sunk, 1, 0);
  fx.bolt(a.x, a.y - 3, b.x, b.y - 3, z.color, {
    width: 2 + 2 * (1 - beat),
    jag: 0.22,
    seed: Math.floor(now / 90) + z.id,
    alpha: (0.65 + 0.35 * (1 - beat)) * shown,
    depth: 2,
  });
}

/** The zone, held while the server keeps it. */
export function electromagnet(g: G, z: Zone) {
  const fx = fxFor(g.scene);
  fx.trail(`magnet${z.id}`, 999, () => {
    fx.ultimate(z.color, 850);
    fx.shake(220, 0.005);
    // Broken where it came through, and still so when it has gone under.
    fx.mark({
      look: CRACKED,
      x: z.x,
      y: z.y + 3 - BACK,
      r: SPAN * BROKEN,
      life: (z.ability.duration ?? 0) + STAYS,
    });
    for (const side of [-1, 1])
      fx.burst({
        x: z.x + side * SPAN,
        y: z.y + 4,
        z: 4,
        count: fx.lavish ? 9 : 5,
        kind: "smoke",
        color: [0xb8b2ac, 0x8f8a94],
        speed: [40, 130],
        up: [20, 90],
        life: [0.4, 0.8],
        size: [8, 14],
        drag: 2.4,
      });
  });
  hold(g.scene, `magnet:${z.id}`, z, GOES, drawMagnet);
}
