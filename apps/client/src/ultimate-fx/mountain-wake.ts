import type Phaser from "phaser";
import { kitOf, type Ability, type Fighter } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { StillDrawings } from "../graphics-list/still-drawings";
import { fxFor, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  hash,
  shotOn,
  type Follow,
  type G,
  type Shot,
} from "../fx-kits";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { inBackOf, inFrontOf } from "../fx-bits/around";
import { DARK, dust, rocks } from "../fx-bits/earth";
import { MOUNTAIN_STONE } from "../fx-bits/stone";
import { clamp01, pop } from "../skins/fx-timing";
import { drawnMemory } from "./drawn-memory";
import { SQ, footShade, type Pt } from "./solids";

/**
 * Terradon · Mountain Wake: "Become a mountain for 4 seconds." A ridge with
 * snow on its peaks stands up behind Terradon's shoulders and slabs of the
 * floor round its feet, and they walk with it the whole time: every step
 * shakes dust and pebbles off. As it shrinks back the slabs fall outward and
 * lie there a moment.
 *
 * `mountainRises` is the moment of the cast; `drawMountain` is drawn each
 * frame while the server says Terradon is a giant (battle/arena-scene.ts).
 */
const { ink: INK, stone: STONE, shade: SHADE, pale: PALE } = MOUNTAIN_STONE;
const SNOW = 0xf6fbff;
const SNOW_SHADE = 0xa9c0dc;

/** A peak of the ridge: where its foot is, how wide and high, its lean. */
interface Peak {
  dx: number;
  w: number;
  h: number;
  lean: number;
}
/** Back to front: the tall one behind the head, one at each shoulder. */
export const RIDGE: Peak[] = [
  { dx: 4, w: 84, h: 124, lean: 5 },
  { dx: -42, w: 58, h: 86, lean: -7 },
  { dx: 45, w: 54, h: 78, lean: 8 },
];
/** The slabs round its feet, by angle: 0 to its right, half a turn left. */
const SLABS = Array.from({ length: 10 }, (_, i) => {
  const a = (i * TAU) / 10 + 0.18 + (hash(i * 7) - 0.5) * 0.24;
  return {
    a,
    out: 47 + hash(i * 3) * 9,
    w: 21 + hash(i * 5) * 9,
    // Low in front, so its feet and the fight there still show.
    h: (Math.sin(a) > 0.15 ? 13 : 24) + hash(i * 11) * 8,
    late: hash(i * 13) * 0.3,
  };
}).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));

/** A snow-capped peak of flat facets, lit from the upper left. */
export function peak(
  g: G,
  foot: Pt,
  p: Peak,
  size: number,
  up: number,
  alpha: number,
) {
  const h = p.h * size * up,
    // One that is low is narrow too, not a peak pressed flat.
    w = p.w * size * (0.3 + 0.7 * Math.min(1, up));
  if (h < 2 || alpha <= 0) return;
  const x = foot.x + p.dx * size,
    y = foot.y,
    top = { x: x + p.lean * size, y: y - h },
    left = { x: x - w / 2, y },
    right = { x: x + w / 2, y },
    // The edge between its lit side and its shaded one.
    keel = { x: x + w * 0.1, y },
    along = (to: Pt, k: number): Pt => ({
      x: top.x + (to.x - top.x) * k,
      y: top.y + (to.y - top.y) * k,
    }),
    bump = (q: Pt, dx: number, dy: number): Pt => ({
      x: q.x + dx * w,
      y: q.y + dy * h,
    }),
    ledgeL = bump(along(left, 0.55), -0.035, 0),
    ledgeR = bump(along(right, 0.6), 0.04, 0),
    outline = [top, ledgeL, left, right, ledgeR];
  g.lineStyle(4.4 * size, INK, alpha).strokePoints(outline, true);
  // Its two lines meet at the top in a round point, not in two horns.
  g.fillStyle(INK, alpha).fillCircle(top.x, top.y, 2.2 * size);
  g.fillStyle(STONE, alpha).fillPoints([top, ledgeL, left, keel], true);
  g.fillStyle(SHADE, alpha).fillPoints([top, keel, right, ledgeR], true);
  // Facets: a pale one that catches the light, a darker one under a ledge.
  g.fillStyle(PALE, 0.7 * alpha).fillPoints(
    [along(left, 0.3), ledgeL, bump(along(keel, 0.62), -0.05, 0)],
    true,
  );
  g.fillStyle(INK, 0.22 * alpha).fillPoints(
    [ledgeL, left, bump(keel, -0.2, 0), bump(along(keel, 0.62), -0.05, 0)],
    true,
  );
  g.fillStyle(INK, 0.2 * alpha).fillPoints(
    [ledgeR, right, bump(keel, 0.18, 0)],
    true,
  );
  // Snow: melted to a ragged hem, blue on the shaded side.
  g.fillStyle(SNOW, alpha).fillPoints(
    [
      top,
      along(left, 0.36),
      bump(along(left, 0.3), 0.07, 0.03),
      bump(along(keel, 0.42), -0.09, 0),
      bump(along(keel, 0.31), -0.03, 0),
      along(keel, 0.44),
    ],
    true,
  );
  g.fillStyle(SNOW_SHADE, alpha).fillPoints(
    [
      top,
      along(keel, 0.44),
      bump(along(keel, 0.32), 0.05, 0),
      bump(along(right, 0.4), -0.06, 0.02),
      along(right, 0.3),
    ],
    true,
  );
}

/**
 * A slab of the floor on its edge at `foot`, `up` 0 to 1 of its height;
 * `fell` 0 standing to 1 flat, fallen the way it leaned (`out`).
 */
function slab(
  g: G,
  foot: Pt,
  s: { w: number; h: number; a: number },
  size: number,
  up: number,
  fell: number,
  alpha: number,
) {
  const h = s.h * size * up,
    w = s.w * size;
  if (h < 1.5 || alpha <= 0) return;
  const ox = Math.cos(s.a),
    oy = Math.sin(s.a) * SQ,
    lean = 0.24 + 0.76 * fell,
    // How far its top is out over the floor, and how high it still is.
    top = { x: ox * h * lean, y: oy * h * lean - h * (1 - fell) * 0.95 },
    thick = 5 * size,
    a = { x: foot.x - w / 2, y: foot.y },
    b = { x: foot.x + w / 2, y: foot.y - w * 0.08 },
    c = { x: b.x + top.x - w * 0.14, y: b.y + top.y },
    d = { x: a.x + top.x + w * 0.1, y: a.y + top.y + w * 0.05 },
    back = (p: Pt): Pt => ({ x: p.x + thick, y: p.y - thick * 0.7 }),
    face = mixColour(STONE, SHADE, 0.35 + 0.35 * ox);
  // Round all of it: fallen toward the camera, its top is its lowest edge.
  g.lineStyle(4, INK, alpha)
    .strokePoints([a, b, back(b), back(c), back(d), d], true)
    .strokePoints([a, b, c, d], true);
  g.fillStyle(mixColour(SHADE, INK, 0.2), alpha).fillPoints(
    [b, back(b), back(c), c],
    true,
  );
  g.fillStyle(PALE, alpha).fillPoints([d, c, back(c), back(d)], true);
  g.fillStyle(face, alpha).fillPoints([a, b, c, d], true);
  g.fillStyle(INK, 0.2 * alpha).fillTriangle(
    a.x,
    a.y,
    b.x,
    b.y,
    (b.x + c.x) / 2,
    (b.y + c.y) / 2,
  );
}

/** How long a fighter's Mountain Wake lasts, its round upgrades counted. */
export const giantLasts = (p: Pick<Fighter, "character" | "rites">) =>
  kitOf(p.character, p.rites).skills.find((a) => a.giant)?.duration ?? 0;

/** Seconds a giant takes to grow, and to shrink back at the end. */
const GROWS = 0.12;
const SHRINKS = 0.25;
/** Whether one with `left` seconds to go still stands, not shrinking back. */
export const giantStands = (left: number) => left > SHRINKS;
/** How much of a giant's extra size shows, `left` of its `lasts` seconds on. */
export const giantGrown = (lasts: number, left: number) =>
  smoothstep(0, GROWS, lasts - left) * clamp01(left / SHRINKS);

/** How much wider a fighter's ring is while its mountain stands. */
export const MOUNTAIN_RING = 88;

export interface Mountain {
  id: string;
  x: number;
  /** Its middle on the court: fighters and stone blocks sort by it. */
  middle: number;
  /** Where Terradon's feet are drawn: lower for a giant than for others. */
  feetY: number;
  /** Its size as it is drawn now against a giant's full size (0 to 1). */
  size: number;
  /** Seconds since it woke. */
  age: number;
  /** Whether it is up; `stood` eases after it, 1 up and 0 down. */
  standing: boolean;
  stood: number;
  walking: boolean;
  alpha: number;
}

/**
 * What of the mountain stands behind Terradon and what before it, wherever on
 * the court its `middle` is.
 */
const around = (fx: Fx, middle: number) => ({
  back: fx.stand(inBackOf(middle)),
  front: fx.stand(inFrontOf(middle)),
});
/** Where a slab stands round the foot of the mountain. */
const slabFoot = (foot: Pt, s: (typeof SLABS)[number], size: number): Pt => ({
  x: foot.x + Math.cos(s.a) * s.out * size,
  y: foot.y + Math.sin(s.a) * s.out * 0.5 * size,
});
const isFront = (s: (typeof SLABS)[number]) => Math.sin(s.a) > 0.15;

/**
 * When each mountain woke, on the engine's clock (ms): the server tells its
 * age some 30 times a second, and it would rise in steps.
 */
const wokeAt = drawnMemory(
  (m: Mountain) => m.id,
  (m, scene) => fxFor(scene).time - m.age * 1000,
  () => {},
);
/** Seconds it takes to stand up. */
const WAKES = 0.42;

/** The walking mountain this frame, round the fighter the rig draws. */
export function drawMountain(scene: Phaser.Scene, m: Mountain) {
  const fx = fxFor(scene),
    woke = fx.reduced
      ? 1
      : clamp01((fx.time - wokeAt.of(scene, m)) / 1000 / WAKES),
    foot = { x: m.x, y: m.feetY };
  // As it goes down all of it is left where it stood, to sink and to fall.
  if (!m.standing && m.alpha >= 1) {
    fx.trail(`wake-end${m.id}`, 1.5, () =>
      mountainFalls(scene, foot, m.middle, m.size),
    );
    return;
  }
  // Each stride lifts it and sets it down.
  const lift =
      m.walking && !fx.reduced
        ? Math.sin(((fx.time / 1000 / STEP) % 1) * Math.PI)
        : 0,
    { back, front } = around(fx, m.middle);
  footShade(
    fx,
    foot.x,
    foot.y + 4,
    128 * m.size * woke,
    0.75 * m.alpha * m.stood * Math.min(1, woke * 3),
  );
  RIDGE.forEach((p, i) =>
    peak(
      back,
      { x: foot.x, y: foot.y - 5 - lift * 3 },
      p,
      m.size,
      pop(smoothstep(0, 1, woke * 1.15 - i * 0.075)) * m.stood,
      m.alpha,
    ),
  );
  for (const s of SLABS) {
    const side = Math.cos(s.a) > 0 ? lift : 1 - lift,
      hop = m.walking ? side * 3 : 0,
      at = slabFoot(foot, s, m.size);
    slab(
      isFront(s) ? front : back,
      { x: at.x, y: at.y - hop },
      s,
      m.size,
      pop(smoothstep(0, 1, woke * 1.6 - s.late)) * m.stood,
      0,
      m.alpha,
    );
  }
  if (m.walking && m.standing && m.alpha >= 1)
    fx.trail(`wake-step${m.id}`, STEP, () => footfall(fx, foot, m.size));
}
/** Seconds between two of its steps. */
const STEP = 0.36;

/** A foot comes down: dust to both sides, pebbles shaken off the slabs. */
function footfall(fx: Fx, foot: Pt, size: number) {
  dust(fx, foot.x, foot.y, 4, [40, 110], { size: [9, 15] });
  for (const s of SLABS) {
    if (Math.random() >= 0.4) continue;
    const at = slabFoot(foot, s, size);
    rocks(fx, at.x, at.y, 1, [20, 80], [80, 200], {
      angle: s.a,
      spread: 0.6,
      size: [1.6, 3],
    });
  }
}

/** When the ridge has sunk away, behind slabs still upright (0 to 1). */
const SUNK = 0.15;
/**
 * It ends where it stands: the ridge sinks into the floor, the slabs round it
 * go over outward, lie a moment and are gone with the dust.
 */
function mountainFalls(
  scene: Phaser.Scene,
  foot: Pt,
  middle: number,
  size: number,
) {
  const fx = fxFor(scene),
    /** Each slab once it is down: from then on it only goes. */
    lying = new StillDrawings<(typeof SLABS)[number]>(SLABS.length);
  dust(fx, foot.x, foot.y, 9, [70, 190], { size: [11, 19] });
  shotOn(scene)(fx.reduced ? 500 : 1300, (k) => {
    const { back, front } = around(fx, middle),
      up = 1 - smoothstep(0, SUNK, k),
      gone = 1 - smoothstep(0.62, 1, k);
    // The shade under it goes as it does.
    footShade(
      fx,
      foot.x,
      foot.y + 4,
      128 * size,
      0.75 * (1 - smoothstep(0, 0.28, k)),
    );
    for (const p of RIDGE)
      peak(back, { x: foot.x, y: foot.y - 5 }, p, size, up, 1);
    for (const s of SLABS) {
      const t = clamp01((k - s.late * 0.12) / 0.17),
        at = slabFoot(foot, s, size);
      if (t < 1) slab(isFront(s) ? front : back, at, s, size, 1, t * t, gone);
      else
        lying.put(fx.floorSolid, s, at.x, at.y, gone, (g, alpha) =>
          slab(g, { x: 0, y: 0 }, s, size, 1, 1, alpha),
        );
    }
  });
}

/** The hole it leaves in the floor: cracks running out of a torn middle. */
const RIFT = Array.from({ length: 28 }, (_, i) => [
  (i * TAU) / 28 + (hash(i) - 0.5) * 0.1,
  i % 2 ? 40 + hash(i * 3) * 9 : 54 + hash(i * 5) * 52,
]);
/** Its feet below its own point (WORLD_ART.fighterFeet). */
const FEET = WORLD_ART.fighterFeet;

/** The cast: the floor heaves up under Terradon. */
export function mountainRises(
  scene: Phaser.Scene,
  _a: Ability,
  x0: number,
  y0: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    { x, y } = at?.() ?? { x: x0, y: y0 },
    floor = y + FEET;
  fx.ultimate(color, 900);
  fx.shake(360, 0.01);
  // Off the slabs as they tear out, away from Terradon: none over its face.
  for (const s of SLABS) {
    const at = slabFoot({ x, y: floor }, s, 1);
    rocks(fx, at.x, at.y, 2, [90, 320], [240, 560], {
      angle: s.a,
      spread: 0.5,
      size: [3, 6.5],
    });
  }
  dust(fx, x, floor, 14, [120, 300], { size: [13, 23] });
  // The floor broken open where the slabs came out of it.
  shot(fx.reduced ? 500 : 1500, (k) => {
    const open = ease(clamp01(k / 0.1)),
      alpha = 1 - smoothstep(0.5, 1, k);
    for (const [size, color] of [
      [1, mixColour(DARK, INK, 0.4)],
      [0.74, INK],
    ])
      fx.ground.fillStyle(color, 0.9 * alpha).fillPoints(
        RIFT.map(([a, d]) => ({
          x: x + Math.cos(a) * d * size * open,
          y: floor + Math.sin(a) * d * size * open * 0.55,
        })),
        true,
      );
  });
}
