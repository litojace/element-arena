import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import { auraTurn } from "./aura-turn";
import { orbit, type Ctx, type G } from "./raid-aura-fx";
import { sparkle } from "./skin-fx";

/**
 * The Founder aura (the Founder pack; the owner's pick of 15 Dec 2026,
 * "A · Keystone", docs/founder/): a platinum ring on the ground and four
 * keystone gems, each holding a heart, circling at knee height. The richest
 * aura in the game (owner, 15 Dec: "đẹp đẹp xíu ... vì ngta bỏ tiền ra ủng
 * hộ mình"), and bolder than the Solar aura where a fight is small.
 *
 * Drawn like every aura (collection-fx.ts, the Graphics layers of the
 * fighter; the near half of the circle on `front`). Its extra layers come
 * only when `lavish` (the effects engine's switch: High and Medium): a light
 * that runs round the ring, platinum sparks rising, a thin pulse ring every
 * 3 s, dashes turning the other way and a glint on the nearest gem. Low
 * keeps the ring and the gems; Reduce motion holds them still.
 *
 * Lines and small shapes only, and a faint tint inside the ring, so skill
 * warnings on the floor read through it (tests/unit/founder-aura.test.ts).
 * These layers are its Legendary finish: the generic rarity flourish
 * (tier-fx.ts), which would pool a second light and a second pulse under
 * it, is left out (OWN_FINISH, collection-fx.ts).
 */
export const FOUNDER_AURA_ID = FOUNDER_PACK.auraId;
/** The Founder colours: --founder, --founder-deep and platinum (tokens.css). */
export const FOUNDER_COLOURS = {
  main: 0x8c9bff,
  deep: 0x2b3480,
  shine: 0xeef2fb,
} as const;
const TAU = Math.PI * 2;
const { main, deep, shine } = FOUNDER_COLOURS;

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

/** A keystone gem (wide at the top) in two tones, a platinum heart inside. */
function keystone(g: G, x: number, y: number, d: number, f: number) {
  const w = 12 * d,
    h = 16.5 * d;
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
      x - w * 0.42,
      y - h * 0.82,
      x + w * 0.42,
      y - h * 0.82,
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
  heart(g, x, y - h * 0.18, 3.6 * d);
}

/** The layers High and Medium add (see above). */
function richLayers(c: Ctx, now: number) {
  const { g, front, x, y, flat } = c;
  const layer = (near: boolean) => (near && front ? front : g);
  // Dashes on an inner ring, turning against the gems.
  g.lineStyle(1.4, main, 0.65);
  const back = -auraTurn(now) * 1.5;
  for (let i = 0; i < 12; i++) {
    const a = back + (i / 12) * TAU;
    g.lineBetween(
      x + Math.cos(a) * 40,
      y + Math.sin(a) * 40 * flat,
      x + Math.cos(a + 0.22) * 40,
      y + Math.sin(a + 0.22) * 40 * flat,
    );
  }
  // The running light: a short bright arc round the ring, brightest ahead.
  const head = ((now / 1400) % 1) * TAU;
  for (let k = 0; k < 7; k++) {
    const a0 = head - k * 0.09,
      a1 = a0 - 0.09;
    layer(Math.sin(a0) > 0)
      .lineStyle(3 - k * 0.3, shine, 0.95 - k * 0.12)
      .lineBetween(
        x + Math.cos(a0) * 52,
        y + Math.sin(a0) * 52 * flat,
        x + Math.cos(a1) * 52,
        y + Math.sin(a1) * 52 * flat,
      );
  }
  // Platinum sparks rising from the ring, fading by chest height: small
  // diamonds, one fill each.
  for (let i = 0; i < 6; i++) {
    const cycle = now / 2600 + i / 6,
      life = cycle % 1;
    const a = i * 2.4 + Math.floor(cycle) * 1.3;
    const near = Math.sin(a);
    const fade = Math.min(1, life * 4) * (1 - life);
    const px = x + Math.cos(a) * 46,
      py = y + near * 46 * flat - life * 44,
      r = 1.8 + 1.4 * (1 - life);
    layer(near > 0)
      .fillStyle(shine, fade)
      .fillTriangle(px - r, py, px + r, py, px, py - r * 1.6)
      .fillTriangle(px - r, py, px + r, py, px, py + r * 1.6);
  }
  // A pulse every 3 s: a thin ring widening out from the feet and fading.
  const pulse = (now / 3000) % 1;
  if (pulse < 0.5) {
    const k = pulse / 0.5,
      w = 60 + 70 * k;
    g.lineStyle(1.6, main, 0.55 * (1 - k)).strokeEllipse(x, y, w, w * flat);
  }
}

/** Draw the Founder aura (its rarity flourish comes after, collection-fx.ts). */
export function drawFounderAura(c: Ctx, now: number, lavish: boolean) {
  const { g, x, y, flat, reduced } = c;
  // A faint tint inside the ring; the ring itself with a deep edge, so it
  // reads on a light court as on a dark one; a platinum pinstripe inside.
  g.fillStyle(main, 0.1).fillEllipse(x, y, 104, 104 * flat);
  g.lineStyle(8, deep, 0.8).strokeEllipse(x, y, 106, 106 * flat);
  g.lineStyle(4.6, main, 1).strokeEllipse(x, y, 106, 106 * flat);
  g.lineStyle(2, shine, 0.8).strokeEllipse(x, y, 120, 120 * flat);
  g.lineStyle(1.4, shine, 0.85).strokeEllipse(x, y, 92, 92 * flat);
  // Platinum ticks on the ring, turning with the gems.
  const turn = auraTurn(c.t);
  g.lineStyle(1.8, shine, 0.9);
  for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * TAU + TAU / 16;
    g.lineBetween(
      x + Math.cos(a) * 47,
      y + Math.sin(a) * 47 * flat,
      x + Math.cos(a) * 53,
      y + Math.sin(a) * 53 * flat,
    );
  }
  const rich = lavish && !reduced;
  if (rich) richLayers(c, now);
  orbit(c, 4, 50, 0, 18, (gg, px, py, i, _a, d, f) => {
    const bob = reduced ? 0 : Math.sin(now / 640 + i * 1.7) * 2.5 * d;
    keystone(gg, px, py - bob, d, f);
    // A glint on the gem passing nearest the camera.
    if (rich && d > 1.12)
      sparkle(
        gg,
        px + 7.2 * d,
        py - bob - 11.5 * d,
        3.4 * d,
        0xffffff,
        0.9 * f,
      );
  });
  return true;
}
