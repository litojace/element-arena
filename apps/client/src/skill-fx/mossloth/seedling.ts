import type { Ability, Zone } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { heap, soilOf } from "../../fx-bits/soil";
import { rocks } from "../../fx-bits/earth";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { TAU, hash, type G, type Shot } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import { floorEdge } from "../../ultimate-fx/floor-edge";
import { SQ, footShade, onRing } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { GREEN, mossHit, mossOf } from "./moss";
import { shedsMoss } from "./sheds";
import { snapper, stalk } from "./snapper";

/**
 * Seedling: a mound with a sprout, then a bud, then a snapper that yawns. It
 * snaps shut on the legs of who steps on it; the edge is the burst's reach.
 */
const FEET = WORLD_ART.fighterFeet;
const SOIL = soilOf(0x6e4c30);
/** How high it stands at each stage. */
const HEIGHTS = [11, 19, 25];
const SNAP = 560;
/** Shut by this moment (ms). */
const SHUTS = 90;

/** What the floor tells of the trap: as much as it always has, no more. */
function marks(g: G, z: Zone, stage: number, toNext: number) {
  const fx = fxFor(g.scene),
    trigger = (z.ability.seed?.trigger ?? 30) + 24,
    ring = (r: number, width: number, color: number, alpha: number) =>
      fx.floor
        .lineStyle(width, color, alpha)
        .strokeEllipse(z.x, z.y, r * 2, r * 2 * SQ, 40);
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
    foot = { x: z.x, y: z.y },
    top = { x: z.x + sway * h, y: z.y - 4 - h },
    stand = fx.stand(z.y);
  marks(g, z, stage, toNext);
  footShade(fx, z.x, z.y + 1, 26, 0.8);
  heap(stand, { x: z.x, y: z.y + 2 }, 27, 9, 1, z.id, 1, SOIL);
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
    r = a.radius;
  rocks(fx, x, y, 7, [60, 180], [110, 250], { size: [1.8, 3.8] });
  shot(fx.reduced ? 340 : SNAP, (k) => {
    const ms = k * SNAP,
      shut = fx.reduced ? 1 : pop(clamp01(ms / SHUTS)),
      sinks = smoothstep(0.55, 1, k),
      fade = 1 - smoothstep(0.7, 1, k);
    floorEdge(
      fx,
      x,
      y,
      r,
      { width: 2.6, color: tones.lit, ink: tones.ink },
      0.85 * (1 - smoothstep(0.2, 0.7, k)),
    );
    // The earth it burst up through.
    for (let i = 0; i < 7; i++) {
      const p = onRing(x, y + FEET - 8, r * 0.46, (i * TAU) / 7 + 0.4);
      heap(
        fx.floorSolid,
        p,
        20 + 6 * hash(i),
        9 * shut * (1 - sinks),
        0,
        i,
        fade,
        SOIL,
      );
    }
    // The mouth under them, shut on the legs: low enough to leave the face
    // clear.
    snapper(
      fx.stand(inFrontOf(y)),
      { x, y: y + FEET + 9 },
      r * 0.56 * (1 - 0.4 * sinks),
      0,
      2 - 0.85 * shut + 0.7 * sinks,
      color,
      fade,
    );
  });
}

export const seedling: MoveFx = {
  cast: shedsMoss,
  zone: grows,
  impact: snaps,
  hit: mossHit,
};
