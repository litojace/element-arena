import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { CRACKED } from "../floor-marks/looks/stone";
import { TAU, ease, type FxKit, type G, type Shot } from "../fx-kits";
import { standHidingNoOne } from "./fighter-spots";
import { SQ, floorRing, landingOf, type Pt } from "./solids";

/**
 * Astrabun · Full Moon: "Leap onto your aim with the whole moon." Its shadow
 * grows on the floor over the whole ground it will hit; in the last moment
 * the moon itself comes down, as wide as that ground, and lands as the blow
 * does, with everyone on it. It sits a beat, half in the floor, then the
 * floor takes it like milk takes a pebble: it goes under and rings run out.
 *
 * Coming down it passes behind everyone on that ground, and once it is there
 * they stand on it, shadows and rings and all: it never hides anyone. The
 * edge of what it hits is in `fx.essential`.
 */
/** Astrabun's own tones, whatever the skin: its colour only tints them. */
export const MOONLIT = {
  cream: 0xfff3cf,
  rose: 0x9a5f8f,
  ink: 0x3c2350,
} as const;
const { cream: CREAM, rose: ROSE, ink: INK } = MOONLIT;
/** Its colour as it lands, so the blow's flash never makes it a white sheet. */
const DUSK = 0xa98a78;
/** The moon's own radius, as a share of the ground it hits. */
const ROUND = 0.87;
/** How high it starts to fall from (world units): off the top of a phone. */
const HIGH = 620;

/** Its craters: place and size as shares of its radius, seen from above. */
const CRATERS = [
  [-0.38, -0.32, 0.2],
  [0.3, -0.5, 0.13],
  [0.52, 0.02, 0.19],
  [-0.62, 0.2, 0.12],
  [-0.12, 0.5, 0.23],
  [0.34, 0.52, 0.11],
  [-0.08, -0.7, 0.09],
  [-0.72, -0.16, 0.07],
  [0.12, 0.06, 0.08],
] as const;

/** The outline of what shows of it, `deep` 0 whole to 1 under the floor. */
interface Shown {
  /** Half its width, how far it reaches up and how far down. */
  w: number;
  up: number;
  down: number;
}
/** In the air a round ball; `sunk` 0.5 is half in the floor, 1 is under. */
function shownOf(r: number, sunk: number): Shown {
  if (sunk <= 0) return { w: r, up: r, down: r };
  const depth = Math.max(0, sunk * 2 - 1),
    w = r * Math.sqrt(Math.max(0, 1 - depth ** 2)),
    into = Math.min(1, sunk * 2);
  return {
    w,
    // Above the floor a dome, below it the line where the floor meets it.
    up: w * SQ + (r - r * SQ) * (1 - depth),
    down: w * (1 + (SQ - 1) * into),
  };
}
const rimPoint = (c: Pt, s: Shown, a: number, k = 1): Pt => ({
  x: c.x + Math.cos(a) * s.w * k,
  y: c.y + Math.sin(a) * (Math.sin(a) < 0 ? s.up : s.down) * k,
});
const rim = (c: Pt, s: Shown, a0 = 0, a1 = TAU, inset = 0, n = 48) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return rimPoint(
      c,
      s,
      a0 + (a1 - a0) * k,
      1 - inset * Math.sin(k * Math.PI),
    );
  });

/** The moon where it is: lit from the upper left, shaded lower right. */
function moonBall(
  g: G,
  c: Pt,
  r: number,
  sunk: number,
  color: number,
  alpha = 1,
  dim = 0,
) {
  const s = shownOf(r, sunk);
  if (s.w < 2 || alpha <= 0) return;
  const body = mixColour(mixColour(CREAM, color, 0.05), DUSK, dim),
    shade = mixColour(ROSE, color, 0.3);
  g.fillStyle(body, alpha).fillPoints(rim(c, s), true);
  // The shaded side in three soft steps, along the lower right.
  for (const [deep, share] of [
    [0.62, 0.13],
    [0.4, 0.17],
    [0.2, 0.24],
  ])
    g.fillStyle(shade, share * alpha).fillPoints(
      [
        ...rim(c, s, -0.75, 2.35, 0, 30),
        ...rim(c, s, -0.75, 2.35, deep, 30).reverse(),
      ],
      true,
    );
  for (const [u, v, size] of CRATERS) {
    // The floor's edge closes over a crater as the moon goes under.
    const far = Math.hypot(u, v) + size,
      left = Math.min(1, Math.max(0, (s.w / r - far + size) / size));
    if (left <= 0) continue;
    const cx = c.x + u * r,
      cy = c.y + v * (v < 0 ? s.up : s.down) * (r / s.w),
      w = size * r * 2 * left,
      h = w * 0.8;
    g.fillStyle(shade, 0.5 * alpha).fillEllipse(cx, cy, w, h, 22);
    g.fillStyle(mixColour(body, shade, 0.26), alpha).fillEllipse(
      cx + w * 0.05,
      cy + h * 0.08,
      w * 0.84,
      h * 0.8,
      22,
    );
    // The lip that faces the light: gone before the floor's edge is there.
    const lip = Math.min(1, Math.max(0, (s.w / r - far) / 0.1));
    g.lineStyle(2, 0xffffff, 0.75 * alpha * lip).strokePoints(
      Array.from({ length: 9 }, (_, i) => {
        const a = 0.15 + (i / 8) * 1.4;
        return {
          x: cx + (Math.cos(a) * w) / 2 + 1,
          y: cy + (Math.sin(a) * h) / 2 + 1,
        };
      }),
    );
  }
  // Light along its upper left, and its edge.
  g.fillStyle(0xffffff, 0.55 * alpha).fillPoints(
    [
      ...rim(c, s, Math.PI + 0.1, 1.5 * Math.PI + 0.2, 0, 16),
      ...rim(c, s, Math.PI + 0.1, 1.5 * Math.PI + 0.2, 0.09, 16).reverse(),
    ],
    true,
  );
  g.lineStyle(2.6, INK, 0.85 * alpha).strokePoints(rim(c, s), true);
}

/** Its shadow, `k` 0 to 1 of the ground it hits, and the edge of that. */
function warning(fx: Fx, at: Pt, r: number, color: number, k: number) {
  const g = fx.floorSolid,
    dark = mixColour(INK, color, 0.18);
  g.fillStyle(color, 0.12).fillEllipse(at.x, at.y, r * 2, r * 2 * SQ);
  // A shadow sharpens as what casts it comes near.
  for (const [wide, share] of [
    [1, 0.16],
    [0.93, 0.18],
    [0.85, 0.2],
  ]) {
    const w = r * wide * k;
    g.fillStyle(dark, share + 0.08 * k).fillEllipse(
      at.x,
      at.y,
      w * 2,
      w * 2 * SQ,
    );
  }
  floorRing(g, at, r, 6, INK, 0.5);
  floorRing(g, at, r, 3, mixColour(color, 0xffffff, 0.3), 1);
}

/** How deep it lies where it landed: half in the floor. */
const PRESSED = 0.5;
/**
 * The moon on its way down, `k` 0 to 1 of the fall. With Reduce motion
 * nothing falls: it fades in where it will lie.
 */
function falling(fx: Fx, at: Pt, r: number, color: number, k: number) {
  if (k <= 0) return;
  const still = fx.reduced,
    up = still ? 0 : HIGH * (1 - k * k),
    c = { x: at.x, y: at.y - up },
    ball = r * ROUND,
    // Before the rocks behind that ground, behind everyone on it, and never
    // over whoever it flies past.
    g = fx.stand(
      standHidingNoOne(fx.fighters(), at.y - r * SQ, {
        left: c.x - ball,
        right: c.x + ball,
        top: c.y - ball,
        bottom: c.y + ball,
      }),
    );
  // The light it drags behind it, all of it caught up as it lands.
  const drags = smoothstep(0, 0.4, k) * (1 - smoothstep(0.72, 1, k));
  if (!still && drags > 0)
    for (const [w, long] of [
      [0.9, 1.5],
      [0.55, 2.1],
    ])
      g.fillStyle(CREAM, 0.16 * drags).fillTriangle(
        c.x - ball * w,
        c.y,
        c.x + ball * w,
        c.y,
        c.x,
        c.y - ball * (0.9 + (long - 0.9) * drags),
      );
  moonBall(
    g,
    c,
    ball,
    still ? PRESSED : 0,
    color,
    still ? smoothstep(0.15, 1, k) : smoothstep(0, 0.3, k),
    still ? 0.6 : 0.6 * smoothstep(0.6, 1, k),
  );
}

export function moonWindup(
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
    at = landingOf(a, x, y, angle, aimX, aimY);
  fx.essential(() =>
    warning(fx, at, a.radius, color, ease(Math.min(1, k * 1.15))),
  );
  falling(fx, at, a.radius, color, (k - 0.35) / 0.65);
}

/** The floor's rings as it takes the moon: raised, lit on their far side. */
function milkRing(
  g: G,
  at: Pt,
  r: number,
  width: number,
  color: number,
  alpha: number,
) {
  const under = { x: at.x, y: at.y + width * 0.6 };
  floorRing(g, under, r, width, INK, 0.3 * alpha);
  floorRing(g, at, r, width, mixColour(CREAM, color, 0.25), 0.8 * alpha);
}

/** The dust Astrabun leaves as it goes to meet the moon: only that, so
 * nothing stays lying where it was. */
export const moonLeaves: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
) =>
  fxFor(scene).burst({
    x,
    y: y + 26,
    z: 4,
    count: 6,
    kind: "smoke",
    color: [0xf3e8dc, 0xe6d3e6],
    speed: [30, 90],
    up: [10, 40],
    life: [0.3, 0.5],
    size: [6, 10],
    drag: 2.6,
  });

/** It lands, sits a beat, and sinks; with Reduce motion it fades instead. */
const SITS = 1150;
/** How long the floor it broke is seen: under the moon, and a while on (s). */
const BROKEN = 3.4;
/** With no wind-up (Harvest Moon) it still comes down, this quickly (ms). */
const DROP = 100;
export function moonLands(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius,
    at = { x, y };
  fx.ultimate(color, 850);
  fx.shake(320, 0.01);
  fx.mark({ look: CRACKED, x, y, r, life: BROKEN });
  // Moon dust thrown out along its edge, and flecks of its crust.
  for (let i = 0; i < 14; i++) {
    const aa = (i * TAU) / 14,
      from = {
        x: x + Math.cos(aa) * r * ROUND,
        y: y + Math.sin(aa) * r * ROUND * SQ,
      };
    fx.burst({
      ...from,
      z: 3,
      count: 1,
      kind: "smoke",
      color: [0xf3e8dc, 0xe6d3e6],
      angle: aa,
      spread: 0.4,
      speed: [50, 130],
      up: [14, 50],
      life: [0.5, 0.95],
      size: [9, 15],
      drag: 2.6,
    });
    fx.burst({
      ...from,
      z: 4,
      count: 2,
      kind: "debris",
      color: [CREAM, 0xd9c3d2, 0xb795b4],
      angle: aa,
      spread: 0.5,
      speed: [50, 170],
      up: [140, 330],
      life: [0.5, 0.9],
      size: [1.8, 3.8],
      grav: 1000,
      bounce: 0.3,
    });
  }
  const drop = a.cast > 0 ? 0 : DROP,
    sits = fx.reduced ? 620 : SITS;
  shot(drop + sits, (whole) => {
    const ms = whole * (drop + sits);
    if (ms < drop) {
      fx.essential(() => floorRing(fx.floorSolid, at, r, 5, CREAM, 1));
      const k = ms / drop;
      return falling(fx, at, r, color, fx.reduced ? k : 0.7 + 0.3 * k);
    }
    const k = (ms - drop) / sits,
      g = fx.ground,
      sink = smoothstep(0.34, 0.86, k),
      stays = fx.reduced ? 1 - smoothstep(0.55, 1, k) : 1,
      // Pressed in by the blow, and back up a little.
      press = PRESSED + 0.09 * Math.sin(Math.min(1, k / 0.16) * Math.PI),
      // Into the floor in the first 0.04 s: it never turns flat in one frame.
      sunk = fx.reduced
        ? PRESSED
        : (press + (1 - press) * sink) *
          smoothstep(-0.02, 0.04, (ms - drop) / 1000);
    fx.essential(() => {
      // The ground it hit, at its real edge, as the blow lands.
      const lit = 1 - smoothstep(0.04, 0.3, k);
      floorRing(fx.floorSolid, at, r, 5, CREAM, lit);
    });
    const s = shownOf(r * ROUND, sunk);
    // The hollow round it, dark where the floor goes in.
    for (const [wide, share] of [
      [1.12, 0.16],
      [1.05, 0.24],
    ])
      g.fillStyle(
        INK,
        share * stays * (1 - smoothstep(0.8, 0.95, k)),
      ).fillEllipse(x + 4, y + 5, s.w * 2 * wide, s.w * 2 * SQ * wide);
    moonBall(
      g,
      at,
      r * ROUND,
      sunk,
      color,
      stays,
      0.6 * (1 - smoothstep(0.06, 0.32, k)),
    );
    if (fx.reduced) return;
    // Rings: one from the blow, two more as the floor closes over it.
    for (const [from, to] of [
      [0.42, 0.88],
      [0.62, 0.98],
      [0.74, 1],
    ]) {
      const kk = (k - from) / (to - from);
      if (kk <= 0 || kk >= 1) continue;
      milkRing(
        g,
        at,
        s.w + (r - s.w) * ease(kk),
        7 * (1 - kk) + 2,
        color,
        smoothstep(0, 0.2, kk) * (1 - kk),
      );
    }
  });
}
