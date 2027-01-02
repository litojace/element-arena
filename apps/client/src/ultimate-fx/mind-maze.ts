import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, skyOver, type G } from "../fx-kits";
import { clamp01 } from "../skins/fx-timing";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { standHidingNoOne } from "./fighter-spots";
import { warnedAt } from "./floor-edge";
import { hold, type Moment } from "./held";
import {
  floorArc,
  floorBand,
  floorRing,
  landingOf,
  leaf,
  onRing,
  wallPiece,
  wallTones,
  footOf,
  type Pt,
  type WallPiece,
  type WallTones,
} from "./solids";

/**
 * Mystowl · Mind Maze: "A maze at your aim: enemies caught take damage and
 * are Confused." The maze's plan is cut into the floor, its outer wall on
 * the very edge of what it hits, and light runs round that edge from the
 * gate: when the two ends meet, it hits. Then the walls stand up along the
 * plan for as long as the maze lasts, and sink back into the floor as each
 * ring turns against the next.
 *
 * What players must read is in `fx.essential`, at the zone's own radius: the
 * edge, the floor inside it, and the light that closes on the hit.
 */
/** Mystowl's own tones, whatever the skin: its colour only tints them. */
export const MIND = {
  ink: 0x24123f,
  pale: 0xfdf0ff,
  violet: 0x7a4fe0,
} as const;
const { ink: INK, pale: PALE, violet: VIOLET } = MIND;

/** A ring of the maze, sizes as shares of the zone's radius. */
interface Ring {
  /** Its outer face. */
  r: number;
  /** Way through it: where, and how wide (radians), before it turns. */
  gates: { at: number; wide: number }[];
  /** Walls from this ring to the next one in, and where. */
  spokes: number[];
  /** Where those reach, and which way the ring turns. */
  inner: number;
  way: 1 | -1;
  high: number;
}
const DOWN = Math.PI / 2;
export const RINGS: Ring[] = [
  {
    r: 1,
    gates: [{ at: DOWN, wide: 0.42 }],
    spokes: [DOWN + 0.75, DOWN + 2.5, DOWN - 1.5],
    inner: 0.7,
    way: 1,
    high: 25,
  },
  {
    r: 0.7,
    gates: [
      { at: -DOWN, wide: 0.6 },
      { at: 0.5, wide: 0.6 },
    ],
    spokes: [-DOWN + 0.9, DOWN + 0.4],
    inner: 0.4,
    way: -1,
    high: 21,
  },
  {
    r: 0.4,
    gates: [{ at: Math.PI - 0.4, wide: 1 }],
    spokes: [],
    inner: 0.4,
    way: 1,
    high: 17,
  },
];
const THICK = 9;
/** The gate: where the light starts round the edge, and the walls rise. */
const GATE = DOWN;

/** The stretches of wall a ring has between its gates. */
function stretches(ring: Ring): [number, number][] {
  const gates = [...ring.gates].sort((p, q) => p.at - q.at);
  return gates.map((g, i) => {
    const next = gates[(i + 1) % gates.length];
    return [
      g.at + g.wide / 2,
      next.at - next.wide / 2 + (i + 1 === gates.length ? TAU : 0),
    ];
  });
}

/** The maze's plan in the floor: grooves where its walls will stand. */
function plan(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  k: number,
  shown = 1,
) {
  fx.floorSolid
    .fillStyle(color, (0.1 + 0.14 * k) * shown)
    .fillEllipse(x, y, r * 2, r * 2);
  grooves(fx, x, y, r, color, k, shown);
  // The edge of what it hits, whole from the first moment.
  floorRing(fx.floorSolid, { x, y }, r - THICK / 2, THICK, INK, 0.7 * shown);
  floorRing(fx.floorSolid, { x, y }, r, 3, color, 0.95 * shown);
}
/** The grooves of the inner walls, cut as far as `k` (0 to 1) says. */
function grooves(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  k: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  const deep = mixColour(color, INK, 0.65);
  for (const ring of RINGS.slice(1)) {
    const rr = r * ring.r - THICK / 2;
    for (const [a0, a1] of stretches(ring)) {
      const to = a0 + (a1 - a0) * Math.min(1, k * 1.6);
      floorArc(fx.floorSolid, x, y, rr, a0, to, THICK, deep, 0.75 * alpha);
      floorArc(fx.floorSolid, x, y, rr, a0, to, 2.4, color, 0.9 * alpha);
    }
  }
  for (const ring of RINGS)
    for (const a of ring.spokes) {
      const p = onRing(x, y, r * ring.inner, a),
        far = ring.inner + (ring.r - ring.inner) * Math.min(1, k * 1.6),
        q = onRing(x, y, r * far - THICK, a);
      // It only ever grows outward.
      if (r * far - THICK <= r * ring.inner) continue;
      fx.floorSolid
        .lineStyle(THICK, deep, 0.75 * alpha)
        .lineBetween(p.x, p.y, q.x, q.y);
      fx.floorSolid
        .lineStyle(2.4, color, 0.9 * alpha)
        .lineBetween(p.x, p.y, q.x, q.y);
    }
}

/** Light running round the edge from the gate: its ends meet at the hit. */
function closingLight(fx: Fx, x: number, y: number, r: number, k: number) {
  const reach = Math.PI * k;
  if (reach < 0.02) return;
  floorArc(
    fx.floorSolid,
    x,
    y,
    r - THICK / 2,
    GATE - reach,
    GATE + reach,
    5,
    PALE,
    0.95,
  );
  for (const side of [-1, 1]) {
    const p = onRing(x, y, r - THICK / 2, GATE + side * reach);
    fx.floorSolid.fillStyle(0xffffff, 1).fillCircle(p.x, p.y, 5);
    fx.glow(p.x, p.y, 22, PALE, 0.6, true);
  }
}

/** How far from someone's feet a wall lies flat, and stands whole (px). */
const LETS_BY = { flat: 20, whole: 62 };
/**
 * How much of a wall stands at `p`: it sinks out of the way of whoever walks
 * through it, or it would cut across them. 0 flat, to 1.
 */
function standsAt(feet: readonly Pt[], p: Pt) {
  let near = Infinity;
  for (const at of feet)
    near = Math.min(near, Math.hypot(at.x - p.x, at.y - p.y));
  return smoothstep(LETS_BY.flat, LETS_BY.whole, near);
}

/** Every wall of a ring turned by `turn`, `high(angle, at)` px high there. */
export function ringPieces(
  ring: Ring,
  x: number,
  y: number,
  r: number,
  turn: number,
  step: number,
  high: (a: number, at: Pt) => number,
): WallPiece[] {
  const out: WallPiece[] = [],
    ro = r * ring.r,
    ri = ro - THICK,
    at = (d: number, a: number) => onRing(x, y, d, a + turn);
  for (const [a0, a1] of stretches(ring)) {
    const n = Math.max(2, Math.round(((a1 - a0) * ro) / step));
    for (let i = 0; i < n; i++) {
      const p = a0 + ((a1 - a0) * i) / n,
        q = a0 + ((a1 - a0) * (i + 1)) / n,
        // Nearer the camera the outside shows, further off the inside does.
        front = Math.sin((p + q) / 2 + turn) > 0,
        [near, far] = front ? [ro, ri] : [ri, ro];
      out.push({
        near: [at(near, p), at(near, q)],
        far: [at(far, p), at(far, q)],
        h: [high(p, at(ro, p)), high(q, at(ro, q))],
        stops: [i === 0, i === n - 1],
        odd: i % 2 === 1,
      });
    }
  }
  for (const a of ring.spokes) {
    const from = r * ring.inner,
      to = ri,
      half = THICK / 2,
      // Its long side that faces the camera.
      side = Math.cos(a + turn) > 0 ? 1 : -1,
      n = Math.max(1, Math.round((to - from) / step)),
      edge = (d: number, s: number) => at(d, a + (s * half) / d);
    for (let i = 0; i < n; i++) {
      const d0 = from + ((to - from) * i) / n,
        d1 = from + ((to - from) * (i + 1)) / n;
      out.push({
        near: [edge(d0, side), edge(d1, side)],
        far: [edge(d0, -side), edge(d1, -side)],
        h: [high(a, at(d0, a)) * 0.92, high(a, at(d1, a)) * 0.92],
        // Its inner end stands free where the next ring has a gate.
        stops: [i === 0, false],
      });
    }
  }
  return out;
}

/**
 * The walls' beats (s). They stand as long as the maze does something: they
 * sink from the moment its zone is gone (held.ts), which is when their stone
 * slide is heard, and shut flush on its thud. Then they lie flat and fade.
 */
const RISES = 0.18,
  FLUSH = 0.32,
  LIES = 0.28;

interface Maze {
  x: number;
  y: number;
  r: number;
  color: number;
  eyeY: number;
  tones: WallTones;
  /** How long it stands after its hit, unless cut short (s). */
  stands: number;
}

/**
 * The walls `age` seconds after the hit, `left` seconds after the maze
 * ended: they rise from the gate round, then turn as they sink.
 */
function maze(
  fx: Fx,
  { x, y, r, tones, stands: lasts }: Maze,
  age: number,
  left: number,
) {
  const turn = fx.reduced
      ? 0
      : (Math.PI / 2) * smoothstep(RISES * 0.8, lasts + FLUSH, age),
    step = fx.lavish ? 15 : 26,
    // Faster as they go, so they shut with weight.
    down = Math.min(1, left / FLUSH) ** 1.5,
    feet = [...fx.fighters()].map((at) => ({
      x: at.x,
      y: at.y + WORLD_ART.fighterFeet,
    })),
    pieces: WallPiece[] = [];
  for (const ring of RINGS) {
    const high = (a: number, at: Pt) => {
      // Up in turn, the gate's posts first, with a little overshoot.
      const away =
          Math.abs(Math.atan2(Math.sin(a - GATE), Math.cos(a - GATE))) /
          Math.PI,
        up = clamp01((age - 0.06 * away) / (RISES - 0.06));
      const stands = (ring.high * Math.sin(up * 1.9)) / Math.sin(1.9);
      // Flat, its top still lies on the floor for as long as it fades.
      return Math.max(
        up > 0 ? 0.6 : 0,
        stands * (1 - down) * standsAt(feet, at),
      );
    };
    pieces.push(...ringPieces(ring, x, y, r, ring.way * turn, step, high));
    // The shade along its foot, to the lower right.
    for (const [a0, a1] of stretches(ring))
      floorBand(
        fx.floorSolid,
        { x: x + 3, y: y + 3 },
        r * ring.r - THICK / 2,
        [a0 + ring.way * turn, a1 + ring.way * turn],
        THICK + 7,
        INK,
        0.3 * (1 - down) * Math.min(1, age / 0.07),
      );
  }
  for (const p of pieces.sort((p, q) => footOf(p) - footOf(q))) {
    const [a, b] = p.near;
    fx.hidesShots({
      ...{ x: (a.x + b.x) / 2, y: footOf(p), half: Math.abs(a.x - b.x) / 2 },
      high: Math.min(...p.h),
    });
    wallPiece(
      fx.standOnFloor(footOf(p)),
      p,
      tones,
      1 - smoothstep(FLUSH + 0.04, FLUSH + LIES, left),
    );
  }
}

/** The great eye over the maze, an owl's: `open` 0 shut to 1. */
function greatEye(
  fx: Fx,
  x: number,
  y: number,
  color: number,
  open: number,
  look: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  const w = 84,
    h = 40 * open,
    // Over the court, but behind whoever it opens on.
    // Its brow and its tufts reach past the lids.
    behind = standHidingNoOne(fx.fighters(), Infinity, {
      left: x - w - 30,
      right: x + w + 30,
      top: y - h - 34,
      bottom: y + h + 13,
    }),
    g = behind < Infinity ? fx.stand(behind) : fx.solid,
    lid = (dir: number, grow = 0) =>
      Array.from({ length: 13 }, (_, i) => {
        const t = i / 12 - 0.5;
        return {
          x: x + t * (w + grow) * 2,
          y: y + dir * Math.cos(t * Math.PI) * (h + grow),
        };
      }),
    shape = (grow: number) => [...lid(-1, grow), ...lid(1, grow).reverse()];
  // Feathers over the brow, then the lids over their quills.
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + ((i + 0.5) / 11) * Math.PI,
      out = Math.cos(a),
      base = { x: x + out * (w - 2), y: y + Math.sin(a) * (h * 0.94) },
      // The two at the ends are an owl's tufts: longer, swept outward.
      long = 21 + 13 * out ** 4,
      tip = {
        x: base.x + out * long * 0.9,
        y: base.y - long * (0.6 + 0.4 * Math.abs(Math.sin(a))),
      };
    leaf(g, base, tip, 9, INK, alpha);
    leaf(
      g,
      base,
      { x: tip.x - out * 2, y: tip.y + 4 },
      6,
      mixColour(color, INK, i % 2 ? 0.12 : 0.34),
      alpha,
    );
  }
  g.fillStyle(INK, alpha).fillPoints(shape(13), true);
  g.fillStyle(mixColour(color, INK, 0.45), alpha).fillPoints(shape(9), true);
  g.fillStyle(mixColour(color, 0xffffff, 0.35), alpha).fillPoints(
    [...lid(-1, 9), ...lid(-1, 3).reverse()],
    true,
  );
  if (h < 3) return;
  g.fillStyle(PALE, alpha).fillPoints(shape(0), true);
  // The iris, cut off by the lids as they close: a stack of flat rounds.
  const iris = 35,
    ry = Math.min(iris, h * 0.97),
    cy = y + look * Math.max(0, h - ry);
  for (const [k, tone] of [
    [1, INK],
    [0.92, mixColour(color, INK, 0.3)],
    [0.74, color],
    [0.56, mixColour(color, 0xffffff, 0.45)],
  ] as const)
    g.fillStyle(tone, alpha).fillEllipse(x, cy, iris * 2 * k, ry * 2 * k, 26);
  g.fillStyle(INK, alpha).fillEllipse(x, cy, 26, Math.min(26, ry * 1.5), 22);
  // The upper lid's shade over the ball, and the light in the eye.
  g.fillStyle(INK, 0.28 * alpha).fillPoints(
    [
      ...lid(-1),
      ...lid(-1)
        .reverse()
        .map((p) => ({ x: p.x, y: p.y + h * 0.42 })),
    ],
    true,
  );
  g.fillStyle(0xffffff, alpha).fillEllipse(x - 13, cy - ry * 0.4, 10, 8, 14);
}
const eyeAt = (g: G, y: number) => skyOver(g.scene, y, 178, 150);

/** Charging: the maze's plan where it will be, and Mystowl's gaze to it. */
export function mazeWindup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
  color: number,
  k: number,
) {
  const fx = fxFor(g.scene),
    { x: tx, y: ty } = landingOf(a, x, y, angle, aimX, aimY);
  plan(fx, tx, ty, a.radius, color, 0.25 * k, warnedAt(k));
  greatEye(fx, tx, eyeAt(g, ty), color, 0.04, 0, smoothstep(0, 0.7, k));
}

/** The zone: the plan and the closing light, then the hit. */
export function mindMaze(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    { x, y, radius: r, color } = z,
    strikeAt = (a.tickDelay ?? 0.35) / a.duration,
    eyeY = eyeAt(g, y);
  if (progress < strikeAt) {
    const k = progress / strikeAt;
    fx.essential(() => {
      plan(fx, x, y, r, color, 0.25 + 0.75 * k);
      closingLight(fx, x, y, r, k);
    });
    greatEye(
      fx,
      x,
      eyeY,
      color,
      0.04 + 0.96 * ease(Math.min(1, k * 1.5)),
      k,
      1,
    );
    return;
  }
  fx.trail(`maze${z.id}`, 999, () => strike(fx, x, y, r, color));
  hold<Maze>(
    g.scene,
    `maze:${z.id}`,
    {
      x,
      y,
      r,
      color,
      eyeY,
      tones: wallTones(mixColour(color, VIOLET, 0.5), INK),
      stands: a.duration * (1 - strikeAt),
    },
    FLUSH + LIES,
    standing,
  );
}

/** How many, each the golden angle on from the last: even over a round floor. */
const THOUGHTS = 14,
  GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** The hit: dust and thoughts shaken loose as the walls come up. */
function strike(fx: Fx, x: number, y: number, r: number, color: number) {
  fx.ultimate(color, 850);
  fx.shake(240, 0.008);
  // Dust pushed out along the walls as they come up.
  for (let i = 0; i < 12; i++) {
    const at = onRing(x, y, r * (i % 3 ? 0.98 : 0.68), (i * TAU) / 12 + 0.2);
    fx.burst({
      ...at,
      z: 3,
      count: 1,
      kind: "smoke",
      color: [mixColour(color, 0xffffff, 0.5), 0xcdbfe0],
      speed: [10, 40],
      up: [12, 40],
      life: [0.45, 0.8],
      size: [7, 12],
      drag: 2.4,
    });
  }
  // Thoughts shaken loose, hanging weightless all over the maze: out of one
  // spot their lights add up to a white ball.
  for (let i = 0; i < THOUGHTS; i++)
    fx.burst({
      ...onRing(x, y, r * 0.9 * Math.sqrt((i + 0.5) / THOUGHTS), i * GOLDEN),
      z: 20,
      count: 1,
      kind: "mote",
      color: [color, PALE],
      speed: [r * 0.1, r * 0.3],
      up: [30, 90],
      life: [0.7, 1.2],
      size: [1.4, 2.4],
      drag: 2.6,
    });
}

/** From the hit on: the floor it covers is lit and its walls stand. */
function standing(fx: Fx, { held: m, age, gone }: Moment<Maze>) {
  const { x, y, r, color } = m,
    left = gone * (FLUSH + LIES),
    lit = 1 - smoothstep(0, 0.37, age),
    // The floor lights up in a few frames, its edge at once.
    flush = 0.3 * lit * smoothstep(-0.02, 0.05, age);
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(color, 0.12 * (1 - gone) + flush)
      .fillEllipse(x, y, r * 2, r * 2);
    floorRing(fx.floorSolid, { x, y }, r, 4, PALE, lit);
  });
  // Its plan stays until the walls stand on it.
  grooves(fx, x, y, r, color, 1, 1 - smoothstep(0.06, RISES, age));
  maze(fx, m, age, left);
  // The eye shuts on the blow and is gone.
  greatEye(
    fx,
    x,
    m.eyeY,
    color,
    Math.max(0.04, 1 - ease(Math.min(1, age / 0.13))),
    1,
    1 - smoothstep(0.14, 0.35, age),
  );
}
