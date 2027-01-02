import type { Ability, Zone } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { heap, soilOf } from "../../fx-bits/soil";
import { rocks } from "../../fx-bits/earth";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { TAU, type Follow, type G, type Shot } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import { floorEdge, struckEdge } from "../../ultimate-fx/floor-edge";
import { footShade, onRing, type Pt } from "../../ultimate-fx/solids";
import type { HitFx, MoveFx } from "../move";
import { GREEN, mossHit, mossOf } from "./moss";
import { shedsMoss } from "./sheds";
import { CLENCHED, snapper, stalk } from "./snapper";
import { LEAVES } from "../../floor-marks/looks/plant";

/**
 * Seedling: a mound with a sprout, then a bud, then a flytrap that yawns. It
 * snaps shut on the side of who steps on it; the edge is the burst's reach.
 */
const FEET = WORLD_ART.fighterFeet;
const SOIL = soilOf(0x6e4c30);
/** How high it stands at each stage. */
const HEIGHTS = [11, 19, 25];
/** How wide its mound is. */
const MOUND = 27;
const SNAP = 560;
/** Shut by this moment (ms). */
const SHUTS = 90;
/** How far out the leaves it sheds come down, of its reach. */
const SHED = 0.7;

/** What the floor tells of the trap: as much as it always has, no more. */
function marks(g: G, z: Zone, stage: number, toNext: number) {
  const fx = fxFor(g.scene),
    trigger = (z.ability.seed?.trigger ?? 30) + 24,
    ring = (r: number, width: number, color: number, alpha: number) =>
      fx.floor
        .lineStyle(width, color, alpha)
        .strokeEllipse(z.x, z.y, r * 2, r * 2, 40);
  ring(trigger, 1.5, GREEN.leaf, 0.3 + 0.1 * stage);
  ring(z.radius, 1, GREEN.lime, 0.12);
  if (toNext >= 1) return;
  // How near it is to its next stage.
  const n = Math.ceil(toNext * 28) + 1;
  fx.floor.lineStyle(3, GREEN.lime, 0.55).strokePoints(
    Array.from({ length: n + 1 }, (_, i) =>
      onRing(z.x, z.y, trigger * 0.62, -Math.PI / 2 + (TAU * toNext * i) / n),
    ),
    false,
  );
}

function grows(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    seed = z.ability.seed ?? { grow: 1.5, stages: [1], trigger: 30 },
    age = progress * (z.ability.duration || 1),
    last = seed.stages.length - 1,
    stage = Math.min(last, Math.floor(age / seed.grow)),
    toNext = stage < last ? (age % seed.grow) / seed.grow : 1,
    // Each stage grows out of the one before over its first fifth.
    grown = smoothstep(0, 0.2, age / seed.grow - stage),
    before = stage ? HEIGHTS[stage - 1] : 0,
    h = before + ((HEIGHTS[stage] ?? before) - before) * grown,
    sway = fx.reduced ? 0 : Math.sin(now / 620 + z.id) * 0.1,
    foot = fx.resting(z, MOUND / 2),
    top = { x: foot.x + sway * h, y: foot.y - 4 - h },
    stand = fx.restLayer(foot);
  marks(g, z, stage, toNext);
  footShade(fx, foot.x, foot.y + 1, 26, 0.8, fx.shadeLayer(foot));
  heap(stand, { x: foot.x, y: foot.y + 2 }, MOUND, 9, 1, z.id, 1, SOIL);
  if (h < 1) return;
  stalk(
    stand,
    { x: foot.x, y: foot.y - 4 },
    top,
    stage ? 4 : 2,
    (stage ? 10 : 12) * (stage ? 1 : grown),
    1,
  );
  if (!stage) return;
  // A bud first; then it opens, and yawns now and then.
  const yawn = fx.reduced ? 0.7 : 0.62 + 0.3 * Math.sin(now / 780 + z.id),
    size = stage === 1 ? 10 * grown : 10 + 7 * grown;
  fx.hidesShots({
    ...{ x: foot.x, y: foot.ground, half: size / 2 },
    high: foot.y - top.y + size,
  });
  snapper(
    stand,
    top,
    size,
    sway * 1.6,
    stage === 1 ? 0.06 : yawn * grown,
    z.color,
    1,
  );
}

/** Whom a seedling has just hit: the snap itself says only where it was sown.
 * Told by the hit, never looked for: one in stealth nearby stays unknown. */
interface Bitten {
  x: number;
  y: number;
  at?: Follow;
  when: number;
}
const bitten = new WeakMap<Phaser.Scene, Bitten[]>();
/** The hit comes with its snap, or this soon after (ms). */
const WITH = 200;

const bites: HitFx = (scene, x, y, color, shot, at) => {
  const now = fxFor(scene).time,
    before = bitten.get(scene) ?? [];
  bitten.set(scene, [
    ...before.filter((b) => now - b.when < WITH),
    { x, y, at, when: now },
  ]);
  mossHit(scene, x, y, color, shot, at);
};

/** The one it caught nearest to where it was sown. */
function caughtBy(scene: Phaser.Scene, x: number, y: number, r: number) {
  const now = fxFor(scene).time,
    far = (b: Bitten) => Math.hypot(b.x - x, b.y - y);
  return (bitten.get(scene) ?? [])
    .filter((b) => now - b.when < WITH && far(b) < r + 30)
    .sort((p, q) => far(p) - far(q))[0];
}

/** Its stem, bent from the mound to the back of its head. */
function stem(g: G, foot: Pt, head: Pt, alpha: number) {
  const mid = { x: (foot.x + head.x * 2) / 3, y: Math.max(foot.y, head.y) - 2 },
    line = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8,
        a = (1 - t) ** 2,
        b = 2 * t * (1 - t),
        c = t * t;
      return {
        x: foot.x * a + mid.x * b + head.x * c,
        y: foot.y * a + mid.y * b + head.y * c,
      };
    });
  g.lineStyle(9, GREEN.ink, alpha).strokePoints(line, false);
  g.lineStyle(5.4, GREEN.shade, alpha).strokePoints(line, false);
  g.lineStyle(2, GREEN.lit, 0.8 * alpha).strokePoints(
    line.map((p) => ({ x: p.x - 0.6, y: p.y - 1.4 })),
    false,
  );
}

function snaps(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = mossOf(color),
    r = a.radius,
    long = r * 0.45;
  rocks(fx, x, y, 7, [60, 180], [110, 250], { size: [1.8, 3.8] });
  let prey: Bitten | undefined;
  fx.mark({ look: LEAVES, x, y, r: r * SHED });
  const lasts = fx.reduced ? 340 : SNAP;
  shot(lasts, (k) => {
    const ms = k * SNAP,
      shut = fx.reduced ? 1 : pop(clamp01(ms / SHUTS)),
      sinks = smoothstep(0.55, 1, k),
      fade = 1 - smoothstep(0.7, 1, k),
      // Out of the mound as it shuts, and back into it.
      out = clamp01(0.35 + shut) * (1 - sinks);
    prey ??= caughtBy(scene, x, y, r);
    floorEdge(
      fx,
      x,
      y,
      r,
      { width: 2.6, color: tones.lit, ink: tones.ink },
      0.85 * struckEdge((k * lasts) / 1000),
    );
    const foot = fx.resting({ x, y }, MOUND / 2),
      mound = { x: foot.x, y: foot.y + 2 },
      who = prey && (prey.at?.() ?? prey),
      // It comes at them from the mound's side, at the hip: the face is clear.
      side = who && who.x < x ? -1 : 1,
      reach = who
        ? { x: who.x - side * (long * 0.72 + 9), y: who.y + 16 }
        : { x: foot.x, y: foot.y - 18 },
      head = {
        x: mound.x + (reach.x - mound.x) * out,
        y: mound.y - 6 + (reach.y - mound.y + 6) * out,
      },
      g = fx.stand(who ? inFrontOf(Math.max(who.y, y - FEET)) : y + 9);
    footShade(fx, foot.x, foot.y + 4, 40, 0.8 * fade, fx.shadeLayer(foot));
    stem(g, { x: mound.x, y: mound.y - 7 }, head, fade);
    heap(g, mound, 46, 15 * (1 - 0.6 * sinks), 1, 3, fade, SOIL);
    snapper(
      g,
      head,
      long * (1 - 0.4 * sinks),
      who ? side * 1.45 : 0,
      1.15 + (CLENCHED - 1.15) * Math.min(1, shut),
      color,
      fade,
    );
  });
}

export const seedling: MoveFx = {
  cast: shedsMoss,
  zone: grows,
  impact: snaps,
  hit: bites,
};
