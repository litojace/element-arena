// Bubble Barrage and Bubble Prison: heavy bubbles, a pearl in each, blown
// from its castle's towers; and the thick one that closes round a raider.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { TIDEWYRM } from "../../../../../packages/shared/src/raid";
import { tidelotlPoints } from "../../tidelotl-attack-fx";
import { drawTornFilm } from "../kit/film";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { dot } from "../kit/round";
import { drawPearls } from "./water";

/** The radii they are painted at (scripts/boss-skills/paint/bubbles.ts). */
const PAINTED = { bubble: 24, cell: 52 };
/** The prison stands this far above the raider's middle, and is this wide. */
const CELL = { up: 12, radius: 46 };
const FILM = 0xf2ffff,
  PINK = 0xffc2dd;
export const POP_LIFE = 0.75,
  BLOW_LIFE = 0.4;

/** Where its bubbles come from: the towers of its castle, or its mouth. */
const muzzlesOf = (stage: Stage) => {
  const points = tidelotlPoints(stage.fx.scene);
  return (
    points?.muzzles ?? [
      points?.mouth ?? { x: stage.boss.x, y: stage.boss.y - 40 },
    ]
  );
};
/** The one that the bubble of this number leaves by: each in turn. */
const muzzleOf = (stage: Stage, n: number) => {
  const all = muzzlesOf(stage);
  return all[n % all.length];
};
/** A picture of a bubble; its skin goes round its three moments. */
function float(
  stage: Stage,
  name: keyof typeof PAINTED,
  x: number,
  y: number,
  up: number,
  radius: number,
  alpha: number,
  seed: number,
  { under = false, depth }: { under?: boolean; depth?: number } = {},
) {
  const swing = stage.sway * 5 + seed;
  stage.put(
    `${name}-${Math.floor(stage.sway * 5 + hash(seed) * 3) % 3}`,
    x,
    y,
    up,
    {
      scale: (radius / PAINTED[name]) * (1 + 0.02 * Math.sin(swing)),
      tall: 1 + 0.05 * Math.sin(swing * 1.3),
      alpha,
      clear: true,
      under,
      depth,
    },
  );
}

/** It takes aim: small bubbles are drawn to each muzzle, one swells there. */
export function gatherWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start)),
    muzzles = muzzlesOf(stage),
    ground = stage.boss.y + 1,
    points = tidelotlPoints(stage.fx.scene),
    // Its towers are seen over it from every side.
    away = !!points?.away && !points.muzzles,
    // Over its face, or behind its head.
    deep = { depth: away ? stage.behindBoss() : stage.beforeBoss() },
    // They come in from the side its head leaves open, never over its eyes.
    side = away ? -1 : 1,
    count = stage.low ? 4 : 9;
  for (let i = 0; i < count; i++) {
    const at = u * 2.4 + i / count,
      life = at % 1,
      s = w.id * 5 + i * 3 + Math.floor(at) * 17,
      a = hash(s) * TAU,
      mouth = muzzles[i % muzzles.length],
      far = (50 + 45 * hash(s + 1)) * (1 - life) ** 1.4;
    float(
      stage,
      "bubble",
      mouth.x + Math.cos(a + life) * far,
      ground,
      ground - mouth.y - side * Math.abs(Math.sin(a + life)) * far * 0.8,
      3 + 5 * hash(s + 2) * (1 - life * 0.5),
      smooth(life / 0.2) * smooth((1 - life) / 0.15) * smooth(u / 0.1),
      s,
      deep,
    );
  }
  const big = 5 + 14 * smooth(u);
  for (const { x, y } of muzzles)
    float(stage, "bubble", x, ground, ground - y, big, u, w.id, deep);
}
/** It fires: a puff of spray leaves each muzzle along the aim. */
export function drawBlow(
  stage: Stage,
  hit: Landing<{ from: { x: number; y: number }[] }>,
) {
  const { age, cast, kept } = hit,
    from = (kept.from ??= muzzlesOf(stage).map(({ x, y }) => ({ x, y })));
  const u = age / BLOW_LIFE,
    { solid } = stage.fx,
    spread = cast.kind === "bubbles" ? (cast.spread ?? 0.45) : 0.3,
    count = stage.low ? 7 : 15;
  for (let i = 0; i < count; i++) {
    const s = cast.id * 9 + i * 5,
      { x, y } = from[i % from.length],
      a = cast.angle + (hash(s) * 2 - 1) * spread * 1.1,
      far = 12 + (40 + 95 * hash(s + 1)) * easeOut(u),
      size = (2 + 4 * hash(s + 2)) * (1 - u * 0.5),
      alpha = 0.9 * (1 - u ** 2);
    dot(solid, hash(s + 3) < 0.3 ? PINK : FILM, alpha, {
      x: x + Math.cos(a) * far,
      y: y + Math.sin(a) * far + 26 * u * u,
      r: size,
    });
  }
}

/** The bubbles in the air and the ones round raiders, each by its own name. */
export function bubblesNow(stage: Stage): Thing[] {
  const raid = stage.state.raid!;
  return [
    ...(raid.bubbles ?? []).map((b) => ({
      key: `bubble-${b.id}`,
      kind: "bubble",
      x: b.x,
      y: b.y,
      radius: TIDEWYRM.bubbles.radius,
    })),
    ...(raid.prisons ?? []).map((p) => ({
      key: `cell-${p.playerId}`,
      kind: "cell",
      x: p.x,
      y: p.y,
      radius: CELL.radius,
    })),
  ];
}
const numberOf = (b: Thing) => Number(b.key.slice(7));
/** How far from Tidelotl a bubble has settled onto its own way (px). */
const SETTLES = 190;
/** Where a bubble is seen: at its muzzle as it is blown, then where it hits. */
function outOfMuzzle(stage: Stage, b: Thing) {
  const { boss } = stage,
    far = Math.hypot(b.x - boss.x, b.y - boss.y),
    near = 1 - smooth(far / SETTLES);
  if (near <= 0) return { x: b.x, up: 0 };
  const muzzle = muzzleOf(stage, numberOf(b));
  return {
    x: b.x + (muzzle.x - boss.x) * near,
    // Down on its own way well before it is aside of it.
    up: Math.max(0, boss.y - muzzle.y) * near ** 2,
  };
}
/** How small a bubble is ever drawn: a big one, and one between two. */
const LEAST = { big: 1, small: 0.72 };
/** Every other bubble gives way to its neighbors while they are packed. */
const isSmall = (b: Thing) => numberOf(b) % 2 === 1;
/**
 * How big a bubble looks beside the next one, of the size that hits. They leave
 * the mouth shoulder to shoulder: every other one is a little smaller until
 * the two only touch, so they are bubbles and never one long string.
 */
export function swellOf(b: Thing, others: readonly Thing[]) {
  let room = Infinity;
  for (const o of others)
    if (o !== b && o.kind === "bubble")
      room = Math.min(room, Math.hypot(o.x - b.x, o.y - b.y));
  return isSmall(b)
    ? clamp(room / b.radius - 1, LEAST.small, LEAST.big)
    : LEAST.big;
}
/**
 * The ground a bubble stands on among the others: a small one is behind both
 * its neighbors, so each big one is seen whole and not as a link of a chain.
 */
export function standsAt(b: Thing, others: readonly Thing[]) {
  let y = b.y;
  if (isSmall(b))
    for (const o of others)
      if (
        o.kind === "bubble" &&
        !isSmall(o) &&
        Math.hypot(o.x - b.x, o.y - b.y) < b.radius * 2
      )
        y = Math.min(y, o.y);
  return y;
}
export function drawBubbles(stage: Stage, now: readonly Thing[]) {
  const raid = stage.state.raid!;
  for (const b of now)
    if (b.kind === "bubble") {
      const seed = numberOf(b);
      // Its shadow on the water, so the eye knows how high it floats.
      stage.fx.floorSolid
        .fillStyle(0x0b4a63, 0.26)
        .fillEllipse(
          b.x,
          b.y + b.radius * 0.95,
          b.radius * 1.3,
          b.radius * 0.5,
        );
      // It leaves by its muzzle, and sinks to where it hits on its way.
      const { x, up } = outOfMuzzle(stage, b),
        swell = swellOf(b, now),
        // A small one rides up between its neighbors.
        over = b.radius * 0.6 * (1 - swell),
        ground = standsAt(b, now);
      float(
        stage,
        "bubble",
        x,
        ground,
        up + over - (b.y - ground),
        (b.radius + 1) * swell,
        1,
        seed,
        { under: isSmall(b) },
      );
    }
  for (const p of raid.prisons ?? []) {
    const age = stage.time - p.startedAt,
      // Each blow leaves its skin shaking harder; it closes with a wobble.
      shake = 0.02 + 0.03 * p.hits + 0.09 * Math.exp(-age * 5),
      swing = Math.sin(stage.sway * (9 + 3 * p.hits));
    stage.put(
      `cell-${Math.floor(stage.sway * 5) % 3}`,
      p.x,
      p.y + 1,
      CELL.up + 1,
      {
        scale: (CELL.radius / PAINTED.cell) * (1 + shake * swing),
        tall: (1 - shake * swing) / (1 + shake * swing),
        alpha: smooth(age / 0.12),
        clear: true,
      },
    );
  }
}
/** The skin that will close round a raider, thin and wide at first. */
export function prisonWarning(stage: Stage, w: RaidWarning) {
  gatherWarning(stage, w);
  const target = stage.state.players.find((p) => p.id === w.targetId),
    start = w.startedAt ?? w.at - 1,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  if (!target || target.hp <= 0) return;
  float(
    stage,
    "cell",
    target.x,
    target.y + 1,
    CELL.up + 1,
    mix(70, CELL.radius, smooth(u)),
    0.65 * smooth(u),
    w.id,
  );
}

/** One pops: its film tears into arcs, drops fly, and its pearl falls. */
export function drawPop(stage: Stage, g: Gone) {
  const { solid } = stage.fx,
    cell = g.kind === "cell",
    y = g.y - (cell ? CELL.up : 0);
  drawTornFilm(
    stage,
    g.x,
    y,
    g.radius,
    g.age,
    cell
      ? { arcs: 9, width: 4.5, colors: [FILM, PINK] }
      : { arcs: 6, width: 3.2, colors: [FILM, PINK] },
    g.seed,
  );
  const drops = (cell ? 12 : 7) >> (stage.low ? 1 : 0);
  const v = clamp(g.age / 0.5);
  for (let i = 0; v < 1 && i < drops; i++) {
    const s = g.seed + 40 + i * 5,
      a = ((i + hash(s)) / drops) * TAU,
      far = g.radius * (0.9 + (0.7 + 0.8 * hash(s + 1)) * easeOut(v)),
      px = g.x + Math.cos(a) * far,
      py = y + Math.sin(a) * far + 46 * v * v,
      size = (2 + 2.4 * hash(s + 2)) * (1 - 0.4 * v);
    dot(solid, 0x2a7f98, 0.7 * (1 - v ** 3), {
      x: px,
      y: py + 1,
      r: size + 0.8,
    });
    dot(solid, FILM, 1 - v ** 3, { x: px, y: py, r: size });
  }
  if (!cell)
    drawPearls(
      stage,
      [
        {
          from: { x: g.x, y: g.y + 12 },
          angle: hash(g.seed) * TAU,
          speed: 16,
          up: 130,
          seed: g.seed,
        },
      ],
      g.age,
    );
}
