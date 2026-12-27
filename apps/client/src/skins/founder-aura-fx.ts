import type Phaser from "phaser";
import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import { auraTurn } from "./aura-turn";
import { sparkle } from "./skin-fx";

/**
 * The Founder aura (the Founder pack; the owner's pick of 15 Dec 2026, round
 * two, "B · Gem crown", docs/founder/round2/): eight small gems circle at
 * knee height like a turning crown, keystones holding a heart and platinum
 * brilliants in turn, over a ring whose crown points turn with them. The
 * owner asked for it livelier and more detailed than the first, with a
 * smaller keystone ("sinh động và chi tiết hơn ... hình kim cương màu xanh
 * hơi to").
 *
 * Drawn like every aura (collection-fx.ts, the fighter's Graphics layers;
 * the near half of the circle on `front`). Its extra layers come only when
 * `lavish` (the effects engine's switch: High and Medium): each gem draws a
 * short comet of light, the gem nearest the camera glints, and now and then
 * a gold glint rises from one. Low keeps the ring, the crown and the gems;
 * Reduce motion holds them still. These layers are its Legendary finish.
 *
 * Lines and small shapes only, and a faint tint inside the ring, so skill
 * warnings on the floor read through it (tests/unit/founder-aura.test.ts).
 */
export const FOUNDER_AURA_ID = FOUNDER_PACK.auraId;
/** The Founder colours: --founder, --founder-deep and platinum (tokens.css). */
export const FOUNDER_COLOURS = {
  main: 0x8c9bff,
  deep: 0x2b3480,
  shine: 0xeef2fb,
} as const;
/** A warm glint, only ever a small accent in the effect (never a fill). */
const GLINT = 0xffd36b;
const TAU = Math.PI * 2;
const { main, deep, shine } = FOUNDER_COLOURS;
/** The gems' orbit: its width, how high over the ground, how many. */
const ORBIT = 50,
  LIFT = 20,
  GEMS = 8;

/** Hermite ease from 0 at `lo` to 1 at `hi`, flat at both ends. */
function smoothstep(lo: number, hi: number, v: number) {
  const k = Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  return k * k * (3 - 2 * k);
}

/**
 * How strongly the white glint shows on a gem of nearness `d` (orbit()'s
 * scale, 0.84 at the back to 1.16 at the very front): nothing until the gem
 * is well round to the front, then it swells to full as the gem passes
 * nearest the camera and fades as it turns away. A ramp, never a step, so
 * the glint never pops on or off (owner, 16 Dec 2026: "blinks on and blinks
 * off, which looks cheap").
 */
export const frontGlint = (d: number) => smoothstep(1.12, 1.16, d);

/**
 * How strongly the gold glint shows `k` of the way through its rise (0 to
 * 1): a quick fade in, then fading as it rises, 0 at both ends.
 */
export const risingGlint = (k: number) =>
  k <= 0 || k >= 1 ? 0 : smoothstep(0, 0.35, k) * (1 - k);

type G = Phaser.GameObjects.Graphics;
type Item = (
  gg: G,
  px: number,
  py: number,
  i: number,
  a: number,
  d: number,
  f: number,
) => void;

/** What it is drawn on. */
interface Ctx {
  g: G;
  front?: G;
  x: number;
  y: number;
  /** Milliseconds; 0 when motion is reduced. */
  t: number;
  reduced: boolean;
  flat: number;
  lift: number;
}
/** `n` items round an ellipse `rx` wide, `up` higher than the aura's items. */
function orbit(
  c: Ctx,
  n: number,
  rx: number,
  _legacySpeed: number,
  up: number,
  draw: Item,
  phase = 0,
) {
  for (let i = 0; i < n; i++) {
    // Every aura turns at one speed (aura-turn.ts).
    const a = auraTurn(c.t) + (i / n) * TAU + phase;
    const near = Math.sin(a);
    draw(
      c.front && near > 0 ? c.front : c.g,
      c.x + Math.cos(a) * rx,
      c.y - c.lift - up + near * rx * c.flat,
      i,
      a,
      1 + 0.16 * near,
      0.82 + 0.18 * near,
    );
  }
}

/** A small heart, point down, centred on (x, y). */
function heart(g: G, x: number, y: number, s: number) {
  g.fillCircle(x - s * 0.5, y - s * 0.25, s * 0.56)
    .fillCircle(x + s * 0.5, y - s * 0.25, s * 0.56)
    .fillTriangle(
      x - s * 1.04,
      y - s * 0.05,
      x + s * 1.04,
      y - s * 0.05,
      x,
      y + s * 1.15,
    );
}

/** A small keystone (wide at the top) in two tones, a platinum heart inside. */
function keystone(g: G, x: number, y: number, d: number, f: number) {
  const w = 5.4 * d,
    h = 7.4 * d;
  g.fillStyle(deep, 0.95 * f)
    .fillTriangle(x - w, y - h * 0.55, x + w, y - h * 0.55, x, y + h)
    .fillTriangle(x - w, y - h * 0.55, x - w * 0.55, y - h, x + w * 0.55, y - h)
    .fillTriangle(
      x - w,
      y - h * 0.55,
      x + w * 0.55,
      y - h,
      x + w,
      y - h * 0.55,
    );
  g.fillStyle(main, 0.95 * f)
    .fillTriangle(
      x - w * 0.78,
      y - h * 0.5,
      x + w * 0.78,
      y - h * 0.5,
      x,
      y + h * 0.78,
    )
    .fillTriangle(
      x - w * 0.78,
      y - h * 0.5,
      x + w * 0.42,
      y - h * 0.82,
      x + w * 0.78,
      y - h * 0.5,
    );
  g.fillStyle(shine, 0.95 * f);
  heart(g, x, y - h * 0.18, 1.6 * d);
}

/** A platinum brilliant: a small diamond with an indigo facet. */
function brilliant(g: G, x: number, y: number, d: number, f: number) {
  const s = 4.2 * d;
  g.fillStyle(shine, 0.95 * f)
    .fillTriangle(x - s, y, x + s, y, x, y - s * 1.3)
    .fillTriangle(x - s, y, x + s, y, x, y + s * 1.3);
  g.fillStyle(main, 0.8 * f).fillTriangle(x, y - s * 1.3, x + s, y, x, y);
}

/** The ground: a faint tint, the ring with a deep edge (it reads on a light
 *  court as on a dark one), its outer platinum line, and the crown points. */
function ground(c: Ctx) {
  const { g, x, y, flat } = c;
  g.fillStyle(main, 0.1).fillEllipse(x, y, 104, 104 * flat);
  g.lineStyle(7.6, deep, 0.8).strokeEllipse(x, y, 104, 104 * flat);
  g.lineStyle(4.2, main, 0.95).strokeEllipse(x, y, 104, 104 * flat);
  g.lineStyle(2, shine, 0.8).strokeEllipse(x, y, 118, 118 * flat);
  const turn = auraTurn(c.t);
  g.fillStyle(shine, 0.9);
  for (let i = 0; i < 12; i++) {
    const a = turn + (i / 12) * TAU,
      bx = x + Math.cos(a) * 52,
      by = y + Math.sin(a) * 52 * flat,
      s = i % 2 ? 2.2 : 3.4;
    g.fillTriangle(bx - 2, by, bx + 2, by, bx, by - s * 1.6);
  }
}

/** Draw the Founder aura. */
export function drawFounderAura(c: Ctx, now: number, lavish: boolean) {
  const { x, y, flat, reduced } = c;
  const rich = lavish && !reduced;
  ground(c);
  orbit(c, GEMS, ORBIT, 0, LIFT, (gg, px, py, i, a, d, f) => {
    const bob = reduced ? 0 : Math.sin(now / 700 + i * 0.8) * 3 * d;
    const gy = py - bob;
    // Its comet: two short strokes of light behind it on the orbit.
    if (rich)
      for (let k = 1; k <= 2; k++) {
        const b = a - k * 0.1;
        gg.lineStyle(
          (2.6 - k * 0.6) * d,
          i % 2 ? shine : main,
          (0.55 - k * 0.15) * f,
        ).lineBetween(
          x + Math.cos(b + 0.1) * ORBIT,
          gy + (Math.sin(b + 0.1) - Math.sin(a)) * ORBIT * flat,
          x + Math.cos(b) * ORBIT,
          gy + (Math.sin(b) - Math.sin(a)) * ORBIT * flat,
        );
      }
    if (i % 2) brilliant(gg, px, gy, d, f);
    else keystone(gg, px, gy, d, f);
    // A glint on the gem passing nearest the camera, swelling in and out.
    const w = rich ? frontGlint(d) : 0;
    if (w > 0.01)
      sparkle(
        gg,
        px + 3.6 * d,
        gy - 5.8 * d,
        2.2 * d * (0.55 + 0.45 * w),
        0xffffff,
        0.9 * f * w,
      );
  });
  if (rich) {
    // Now and then a gold glint rises from one gem.
    const k = (now / 2200) % 1;
    if (k < 0.3) {
      const a = auraTurn(c.t) + TAU * Math.floor(now / 2200) * 0.375;
      const near = Math.sin(a) > 0;
      sparkle(
        near && c.front ? c.front : c.g,
        x + Math.cos(a) * ORBIT,
        y + Math.sin(a) * ORBIT * flat - LIFT - k * 30,
        3,
        GLINT,
        risingGlint(k / 0.3),
      );
    }
  }
  return true;
}
