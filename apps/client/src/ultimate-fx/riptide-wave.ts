import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  hash,
  lifeOf,
  shotOn,
  type FxKit,
  type G,
} from "../fx-kits";
import { WATER, breakingWave, onLane, type Lane } from "./breaking-wave";
import { StillDrawings } from "../graphics-list/still-drawings";
import { drawnMemory } from "./drawn-memory";
import { SQ } from "./solids";

/**
 * Tidefin · Riptide Wave: "Two walls of water roll across the court." The
 * sea draws back to Tidefin, a wall rears up out of the floor, throws its lip
 * over and goes; whoever it takes rides in the foam at its foot. A thin sheet
 * laced with foam drains away behind it.
 *
 * What players must read is in `fx.essential`: the lane, as wide as the
 * server's, and the line the water has reached.
 */
const HIGH = 82;
/** Seconds: up out of the floor, then its lip comes over. */
const REAR = 0.2,
  OVER = 0.34;
/** How long the floor stays wet behind it. */
const WET = 0.95;
/**
 * The server strikes from this far behind the front up to the front itself:
 * a surge of white water on the floor, with whoever it carries in it. The
 * wall stands behind it, so it never hides them.
 */
const SURGE = 60;
/** The water's own depth: the sheet starts behind it. */
const DEEP = SURGE + 74;

const laneOf = (z: Zone): Lane => ({
  x: z.x,
  y: z.y,
  angle: z.angle ?? 0,
  half: z.radius,
});

/** The lane from `from` to `to` along it, filled, with its two true edges. */
function laneMark(
  fx: Fx,
  l: Lane,
  from: number,
  to: number,
  color: number,
  fill: number,
  edge: number,
) {
  if (to - from < 2) return;
  const [a, b, c, d] = [
    onLane(l, from, -l.half),
    onLane(l, to, -l.half),
    onLane(l, to, l.half),
    onLane(l, from, l.half),
  ];
  fx.floorSolid.fillStyle(color, fill).fillPoints([a, b, c, d], true);
  for (const [width, tone, share] of [
    [5.5, WATER.ink, 0.45],
    [2.6, mixColour(color, WATER.white, 0.35), 1],
  ])
    fx.floorSolid
      .lineStyle(width, tone, share * edge)
      .lineBetween(a.x, a.y, b.x, b.y)
      .lineBetween(d.x, d.y, c.x, c.y);
}

/** A foam edge of water on the floor, right across the lane. */
function tideLine(
  fx: Fx,
  l: Lane,
  along: number,
  bow: number,
  time: number,
  alpha: number,
) {
  const n = 22,
    pts = Array.from({ length: n + 1 }, (_, i) => {
      const s = (i / n) * 2 - 1;
      return onLane(
        l,
        along + bow * (1 - s * s) + 3.5 * Math.sin(i * 1.9 + time * 6),
        s * l.half,
      );
    });
  fx.floorSolid
    .lineStyle(8, WATER.deep, 0.4 * alpha)
    .strokePoints(pts, false)
    .lineStyle(4.5, WATER.foam, 0.95 * alpha)
    .strokePoints(pts, false);
}

function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    l: Lane = { x, y, angle, half: a.radius },
    long = Math.min(a.range, 520) * (0.4 + k * 0.6),
    time = now / 1000;
  fx.essential(() => {
    laneMark(fx, l, 0, long, color, 0.1 + k * 0.12, 0.4 + 0.6 * k);
    // Foam arrowheads down the lane: the way the wall will go.
    for (let i = 0; i < 4; i++) {
      const t = ((now / 700 + i / 4) % 1) * long,
        tip = onLane(l, t, 0),
        show = (0.3 + k * 0.5) * fadeInOut(t / long, 0.15, 0.7);
      for (const side of [-1, 1]) {
        const end = onLane(l, t - 24, side * a.radius * 0.5);
        fx.floorSolid
          .lineStyle(4, WATER.foam, show)
          .lineBetween(end.x, end.y, tip.x, tip.y);
      }
    }
  });
  // The sea draws back under Tidefin, and swells there.
  const back = 230 * (1 - ease(k)) + 16;
  laneMark(fx, l, 0, back, mixColour(color, WATER.deep, 0.4), 0.3 * k, 0);
  tideLine(fx, l, back, 14, time, 0.4 + 0.6 * k);
  breakingWave(
    fx,
    l,
    { front: 0, high: 16 * smoothstep(0.35, 1, k), curl: 0, time, seed: 1 },
    color,
    1,
  );
  fx.glow(x, y - 12, 22 + k * 20, color, 0.3 + k * 0.3);
}

/** The lines of foam of a few waves, for Low. */
const stills = new StillDrawings<string>(60);

/**
 * One line of foam across the lane. Each bends against the next, so together
 * they are the net that a wave leaves on sand. It is broken where it has
 * run dry.
 */
function lace(
  g: G,
  /** Loops across it. */
  cells: number,
  l: Lane,
  i: number,
  step: number,
  half: number,
  alpha: number,
  width: number,
  seed: number,
) {
  const each = 8,
    n = cells * each;
  g.lineStyle(width, WATER.foam, alpha);
  for (let c = 0; c < cells; c++) {
    if (hash(i * 7.3 + c * 3.1 + seed) < 0.25) continue;
    const pts = Array.from({ length: each + 1 }, (_, m) => {
      const s = (c * each + m) / n,
        bend =
          Math.cos(s * cells * TAU + (i % 2) * Math.PI) *
          step *
          (0.3 + 0.24 * hash(i * 3.7 + c));
      return onLane(
        l,
        (i + 0.5) * step +
          bend +
          4 * Math.sin(m * 1.3 + i * 2.7) +
          9 * Math.sin(s * 9 + i),
        (s * 2 - 1) * half,
      );
    });
    g.strokePoints(pts, false);
  }
}

/** White water rushing ahead of the wall: all of the band that strikes. */
function surge(fx: Fx, l: Lane, z: Zone, front: number, time: number) {
  const back = Math.max(0, front - SURGE - 10);
  if (front - back < 4) return;
  const g = fx.floorSolid,
    band = (from: number, to: number) => [
      onLane(l, from, -l.half),
      onLane(l, to, -l.half),
      onLane(l, to, l.half),
      onLane(l, from, l.half),
    ];
  g.fillStyle(mixColour(z.color, WATER.deep, 0.15), 0.75).fillPoints(
    band(back, front),
    true,
  );
  // Foam: packed along its edge, broken into flecks further back.
  const n = fx.lavish ? 96 : 40;
  for (let i = 0; i < n; i++) {
    const deep = hash(i * 4.1) ** 1.7,
      sway = 4 * Math.sin(time * 9 + i * 2.2),
      p = onLane(
        l,
        Math.max(back, front - 5 - deep * (SURGE - 8) + sway * deep),
        (((i + hash(i * 2.9)) / n) * 2 - 1) * (l.half - 5),
      ),
      r = (9 - 6 * deep) * (0.75 + 0.5 * hash(i * 1.7)) * (96 / n) ** 0.4;
    g.fillStyle(
      i % 4 ? WATER.foam : WATER.white,
      0.95 - 0.35 * deep,
    ).fillEllipse(p.x, p.y, r * 2.2, r * 1.5, 10);
  }
}

/**
 * The floor it has crossed: a thin sheet of water with foam lace lying where
 * the wall left it, draining. `front` runs on past the lane's end while it
 * dries.
 */
function wake(fx: Fx, l: Lane, z: Zone, front: number, alpha: number) {
  const speed = z.ability.speed,
    step = 46,
    end = Math.min(front - DEEP, z.ability.range),
    // Wet floor older than this has dried.
    from = Math.max(0, front - DEEP - speed * WET),
    dry = (d: number) => (front - DEEP - d) / (speed * WET);
  if (end <= from) return;
  for (let i = Math.floor(from / step); i * step < end; i++) {
    const d0 = Math.max(from, i * step),
      d1 = Math.min(end, (i + 1) * step),
      age = dry((d0 + d1) / 2),
      wet = (1 - age) ** 1.4 * alpha;
    if (wet <= 0.02) continue;
    // It drains to the middle, and leaves islands of dry floor.
    const half = l.half * (1 - 0.1 * age - 0.05 * hash(i * 1.3 + z.id)),
      quad = [
        onLane(l, d0, -half),
        onLane(l, d1, -half),
        onLane(l, d1, half),
        onLane(l, d0, half),
      ];
    fx.floorSolid
      .fillStyle(mixColour(z.color, WATER.deep, 0.35), 0.34 * wet)
      .fillPoints(quad, true);
    if (fx.reduced) continue;
    if (fx.lavish)
      lace(
        fx.floorSolid,
        5,
        l,
        i,
        step,
        half,
        0.7 * wet,
        3 * (1 - 0.6 * age),
        z.id,
      );
    else
      // On Low it only fades: drawn once, not anew as it dries.
      stills.put(
        fx.floorSolid,
        `${z.id} ${i} ${l.angle} ${l.half}`,
        l.x,
        l.y,
        0.7 * wet,
        (g, alpha) =>
          lace(
            g,
            3,
            { ...l, x: 0, y: 0 },
            i,
            step,
            l.half * 0.92,
            alpha,
            2.2,
            z.id,
          ),
      );
  }
}

const waves = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  () => ({ reared: false }),
  (scene, z) => {
    const fx = fxFor(scene),
      l = laneOf(z);
    shotOn(scene)(WET * 1000, (k) =>
      wake(fx, l, z, z.ability.range + z.ability.speed * WET * k, 1),
    );
  },
);

function zone(g: G, z: Zone, progress: number, now: number) {
  const scene = g.scene,
    fx = fxFor(scene),
    kept = waves.of(scene, z),
    a = z.ability,
    l = laneOf(z),
    life = a.range / Math.max(1, a.speed),
    t = lifeOf(z, progress) * life,
    front = Math.min(a.range, a.speed * t),
    time = now / 1000,
    // Rolling away from the camera it stays low: it stands between the
    // camera and whoever it carries.
    away = Math.max(0, -Math.sin(l.angle)),
    rear = fx.reduced ? 1 : smoothstep(0, REAR, t),
    swell = fx.reduced
      ? 0
      : 0.18 * Math.sin(Math.PI * smoothstep(0.05, OVER, t));
  if (!kept.reared) {
    kept.reared = true;
    rearUp(fx, l, z.color);
  }
  wake(fx, l, z, front, 1);
  fx.essential(() => {
    // The lane still ahead of it (it crosses the whole court): jump it.
    laneMark(fx, l, front, Math.min(a.range, front + 360), z.color, 0.13, 0.9);
    tideLine(fx, l, front, 0, time, 1);
  });
  const high = HIGH * (0.2 + 0.8 * rear + swell) * (1 - 0.62 * away),
    // Where the wall stands: it drops back behind the surge as it rears.
    wall = front - SURGE * rear;
  if (!fx.reduced) surge(fx, l, z, front, time);
  shade(fx, l, wall, high);
  breakingWave(
    fx,
    l,
    {
      front: wall,
      high,
      curl: fx.reduced ? 1 : smoothstep(REAR * 0.7, OVER, t),
      time,
      seed: z.id % 7,
    },
    z.color,
    1,
  );
  if (!fx.reduced) foot(fx, l, z, wall, high);
}

/** Its shadow on the floor in front: it leans over, and light is above. */
function shade(fx: Fx, l: Lane, front: number, high: number) {
  for (const [reach, share] of [
    [high * 0.42, 0.16],
    [high * 0.22, 0.2],
  ])
    fx.floorSolid
      .fillStyle(WATER.ink, share)
      .fillPoints(
        [
          onLane(l, front - 20, -l.half),
          onLane(l, front + reach, -l.half * 0.96),
          onLane(l, front + reach, l.half * 0.96),
          onLane(l, front - 20, l.half),
        ],
        true,
      );
}

/** Foam boiling at its foot, and spray torn off the lip. */
function foot(fx: Fx, l: Lane, z: Zone, front: number, high: number) {
  const g = fx.floorSolid,
    n = fx.lavish ? 24 : 12,
    puffs = Array.from({ length: n + 1 }, (_, i) => {
      const beat = 0.5 + 0.5 * Math.sin(front / 23 + i * 2.1);
      return {
        ...onLane(
          l,
          front - 9 + 9 * beat * hash(i * 1.7),
          ((i / n) * 2 - 1) * l.half,
        ),
        r: (8 + 7 * hash(i * 3.3) + 2 * beat) * (24 / n) ** 0.5,
      };
    });
  // One bank of foam: its shade first, then its white tops.
  for (const [tone, drop, share] of [
    [mixColour(z.color, WATER.deep, 0.45), 3, 1],
    [mixColour(z.color, WATER.foam, 0.65), 0, 0.94],
    [WATER.white, -2, 0.62],
  ])
    for (const p of puffs)
      g.fillStyle(tone, 1).fillEllipse(
        p.x,
        p.y + drop,
        p.r * 2.2 * share,
        p.r * 1.6 * share,
        14,
      );
  fx.trail(`rw${z.id}`, 0.03, () => {
    const at = onLane(l, front, (Math.random() * 2 - 1) * l.half);
    fx.burst({
      x: at.x,
      y: at.y,
      z: high * (0.5 + 0.4 * Math.random()),
      count: 2,
      kind: "drop",
      color: [WATER.foam, z.color],
      angle: l.angle,
      spread: 0.7,
      speed: [160, 420],
      up: [60, 210],
      life: [0.35, 0.55],
      size: [1.6, 2.8],
      grav: 1100,
    });
  });
}

/** Water thrown up along the line it breaks out of. */
function rearUp(fx: Fx, l: Lane, color: number) {
  const n = fx.lavish ? 9 : 4;
  for (let i = 0; i < n; i++) {
    const p = onLane(l, -10, (((i + 0.5) / n) * 2 - 1) * l.half);
    fx.burst({
      x: p.x,
      y: p.y,
      z: 30,
      count: 4,
      kind: "drop",
      color: [WATER.foam, WATER.white, color],
      speed: [20, 120],
      up: [260, 480],
      life: [0.45, 0.75],
      size: [1.6, 3],
      grav: 1200,
    });
  }
}

const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.ultimate(color);
  fx.shake(240, 0.005);
  shot(fx.reduced ? 160 : 460, (k) => {
    fx.glow(x, y - 20, 34, WATER.foam, 0.4 * (1 - k) ** 2);
    if (fx.reduced) return;
    // The floor rings like a pool where the sea came from.
    for (let i = 0; i < 3; i++) {
      const kk = Math.min(1, Math.max(0, k * 1.4 - i * 0.18));
      if (kk <= 0 || kk >= 1) continue;
      const r = 26 + kk * 110;
      fx.floorSolid
        .lineStyle(6 * (1 - kk), WATER.deep, 0.4 * (1 - kk))
        .strokeEllipse(x, y + 11, r * 2, r * 2 * SQ)
        .lineStyle(3.5 * (1 - kk), WATER.foam, 0.9 * (1 - kk))
        .strokeEllipse(x, y + 8, r * 2, r * 2 * SQ);
    }
  });
};

/** One splash of water standing up from the floor: fingers off a crown. */
function crown(
  g: G,
  x: number,
  y: number,
  wide: number,
  high: number,
  color: number,
  alpha: number,
) {
  const n = 48,
    fingers = 4.5,
    edge = Array.from({ length: n + 1 }, (_, i) => {
      const u = (i / n) * 2 - 1,
        // Round heads of water with thin webs between them.
        head = Math.abs(Math.cos(u * fingers * Math.PI * 0.5)) ** 0.7,
        own = 0.8 + 0.3 * hash(Math.round((u * fingers) / 2) + 9);
      return {
        x: x + u * wide * (0.72 + 0.42 * head),
        y: y - high * (1 - 0.5 * u * u) * own * (0.4 + 0.6 * head),
      };
    }),
    pts = [{ x: x - wide * 0.6, y }, ...edge, { x: x + wide * 0.6, y }];
  g.lineStyle(4.5, WATER.ink, alpha).strokePoints(pts, true, true);
  g.fillStyle(mixColour(color, WATER.deep, 0.2), alpha).fillPoints(pts, true);
  g.fillStyle(mixColour(color, WATER.foam, 0.55), alpha).fillPoints(
    pts.map((p) => ({ x: x + (p.x - x) * 0.66, y: y - (y - p.y) * 0.62 })),
    true,
  );
  g.lineStyle(3, WATER.foam, alpha).strokePoints(edge, false);
}

/** Carried into a wall: the water bursts up it round them. */
const impact: NonNullable<FxKit["impact"]>[string] = (
  scene,
  _a,
  x,
  y,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y: y + 10,
    z: 16,
    count: 22,
    kind: "drop",
    color: [color, WATER.foam],
    speed: [120, 360],
    up: [160, 380],
    life: [0.45, 0.8],
    size: [1.6, 3],
    grav: 1100,
  });
  fx.decal({ kind: "wet", x, y: y + 10, r: 60, color, life: 3 });
  fx.shake(160, 0.005);
  shot(fx.reduced ? 200 : 480, (k) => {
    const up = Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.9)),
      fade = 1 - smoothstep(0.7, 1, k);
    // Tall behind them, low in front: they are never covered.
    crown(fx.stand(y - 17), x, y + 12, 34 + 26 * k, 92 * up, color, fade);
    crown(fx.stand(y + 34), x, y + 32, 30 + 24 * k, 20 * up, color, fade);
  });
};

export const RIPTIDE_WAVE = { windup, cast, zone, impact };
