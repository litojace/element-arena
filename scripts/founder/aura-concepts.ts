// Founder aura concepts, round 2 (owner, 15 Dec: "sinh động và chi tiết
// hơn ... hình kim cương màu xanh hơi to"): livelier, more detailed, the
// keystone smaller. Sheet-only: the picked one replaces
// apps/client/src/skins/founder-aura-fx.ts, and this file goes. Drawn with
// the same Graphics calls and orbit rules as every aura (raid-aura-fx.ts
// `orbit`): ring and far items behind, near items on `front`.
import { auraTurn } from "../../apps/client/src/skins/aura-turn";
import {
  orbit,
  type Ctx,
  type G,
} from "../../apps/client/src/skins/raid-aura-fx";
import { sparkle } from "../../apps/client/src/skins/skin-fx";

const TAU = Math.PI * 2;
/** The Founder colours (tokens.css --founder, --founder-deep), platinum,
 * and a warm gold used only as a small accent in the effect. */
const MAIN = 0x8c9bff,
  DEEP = 0x2b3480,
  SHINE = 0xeef2fb,
  GOLD = 0xffd36b;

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
/** The keystone, `k` times today's size (today: 12 by 16.5). */
function keystone(g: G, x: number, y: number, d: number, f: number, k: number) {
  const w = 12 * k * d,
    h = 16.5 * k * d;
  g.fillStyle(DEEP, 0.95 * f)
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
  g.fillStyle(MAIN, 0.95 * f)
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
  g.fillStyle(SHINE, 0.95 * f);
  heart(g, x, y - h * 0.18, 3.6 * k * d);
}
/** A ground ring with a deep edge, so it reads on light courts too: as
 * bold as today's aura's (founder-aura-fx.ts), with its outer platinum line. */
function ring(
  c: Ctx,
  w: number,
  width: number,
  colour: number,
  a: number,
  edge = true,
) {
  if (edge) {
    c.g
      .lineStyle(width + 4.6, DEEP, 0.8)
      .strokeEllipse(c.x, c.y, w, w * c.flat);
    c.g
      .lineStyle(width + 1.2, colour, a)
      .strokeEllipse(c.x, c.y, w, w * c.flat);
    c.g
      .lineStyle(2, SHINE, 0.8)
      .strokeEllipse(c.x, c.y, w + 14, (w + 14) * c.flat);
  } else c.g.lineStyle(width, colour, a).strokeEllipse(c.x, c.y, w, w * c.flat);
}
const on = (c: Ctx, near: boolean) => (near && c.front ? c.front : c.g);

/**
 * A · Keystone & runes: four keystones at 60%, an inner ring of runes
 * turning slowly the other way, and gold motes on a wider orbit trailing
 * light, with a shimmer running round the ring.
 */
export function keystoneRunes(c: Ctx, now: number, lavish: boolean) {
  const { g, x, y, flat, reduced } = c;
  const rich = lavish && !reduced;
  g.fillStyle(MAIN, 0.1).fillEllipse(x, y, 104, 104 * flat);
  ring(c, 106, 3.4, MAIN, 0.95);
  ring(c, 92, 1.2, SHINE, 0.8, false);
  // Runes between the rings: a stroke and one of three marks across it.
  const back = -auraTurn(c.t) * 0.6;
  g.lineStyle(1.4, SHINE, 0.85);
  for (let i = 0; i < 10; i++) {
    const a = back + (i / 10) * TAU,
      rx = x + Math.cos(a) * 49,
      ry = y + Math.sin(a) * 49 * flat,
      v = 2.6;
    g.lineBetween(rx, ry - v, rx, ry + v);
    if (i % 3 === 0)
      g.lineBetween(rx - 2.4, ry - v * 0.4, rx + 2.4, ry + v * 0.4);
    else if (i % 3 === 1) g.lineBetween(rx, ry - v, rx + 2.4, ry);
    else g.lineBetween(rx - 2.4, ry, rx + 2.4, ry);
  }
  if (rich) {
    const head = ((now / 1400) % 1) * TAU;
    for (let k = 0; k < 5; k++) {
      const a0 = head - k * 0.1,
        a1 = a0 - 0.1;
      on(c, Math.sin(a0) > 0)
        .lineStyle(2.8 - k * 0.4, SHINE, 0.9 - k * 0.16)
        .lineBetween(
          x + Math.cos(a0) * 53,
          y + Math.sin(a0) * 53 * flat,
          x + Math.cos(a1) * 53,
          y + Math.sin(a1) * 53 * flat,
        );
    }
  }
  // Gold motes on a wider, faster orbit, each with a short trail.
  orbit(
    { ...c, t: reduced ? 0 : c.t * 1.6 },
    6,
    60,
    0,
    26,
    (gg, px, py, i, a, d, f) => {
      const bob = reduced ? 0 : Math.sin(now / 500 + i) * 3 * d;
      if (rich)
        for (let k = 1; k <= 2; k++) {
          const b = a - k * 0.12;
          gg.fillStyle(GOLD, (0.5 - k * 0.14) * f).fillCircle(
            x + Math.cos(b) * 60,
            py - bob + (Math.sin(b) - Math.sin(a)) * 60 * flat,
            (2.2 - k * 0.4) * d,
          );
        }
      gg.fillStyle(GOLD, 0.95 * f).fillCircle(px, py - bob, 2.2 * d);
      gg.fillStyle(0xffffff, 0.9 * f).fillCircle(
        px - 0.6 * d,
        py - bob - 0.6 * d,
        0.9 * d,
      );
    },
  );
  orbit(c, 4, 48, 0, 16, (gg, px, py, i, _a, d, f) => {
    const bob = reduced ? 0 : Math.sin(now / 640 + i * 1.7) * 2 * d;
    keystone(gg, px, py - bob, d, f, 0.6);
    if (rich && d > 1.12)
      sparkle(gg, px + 4.4 * d, py - bob - 7 * d, 2.4 * d, 0xffffff, 0.9 * f);
  });
}

/**
 * B · Gem crown: eight small gems (keystones at 45%, indigo and platinum in
 * turn) circle at knee height like a turning crown, each drawing a short
 * comet of light; under them a crown band on the floor, points turning.
 */
export function gemCrown(c: Ctx, now: number, lavish: boolean) {
  const { g, x, y, flat, reduced } = c;
  const rich = lavish && !reduced;
  g.fillStyle(MAIN, 0.1).fillEllipse(x, y, 104, 104 * flat);
  ring(c, 104, 3, MAIN, 0.95);
  // The crown band: small points standing out of the ring, turning.
  const turn = auraTurn(c.t);
  g.fillStyle(SHINE, 0.9);
  for (let i = 0; i < 12; i++) {
    const a = turn + (i / 12) * TAU,
      bx = x + Math.cos(a) * 52,
      by = y + Math.sin(a) * 52 * flat,
      s = i % 2 ? 2.2 : 3.4;
    g.fillTriangle(bx - 2, by, bx + 2, by, bx, by - s * 1.6);
  }
  orbit(c, 8, 50, 0, 20, (gg, px, py, i, a, d, f) => {
    const lift = reduced ? 0 : Math.sin(now / 700 + i * 0.8) * 3 * d;
    if (rich)
      for (let k = 1; k <= 2; k++) {
        const b = a - k * 0.1;
        gg.lineStyle(
          (2.6 - k * 0.6) * d,
          i % 2 ? SHINE : MAIN,
          (0.55 - k * 0.15) * f,
        ).lineBetween(
          x + Math.cos(b + 0.1) * 50,
          py - lift + (Math.sin(b + 0.1) - Math.sin(a)) * 50 * flat,
          x + Math.cos(b) * 50,
          py - lift + (Math.sin(b) - Math.sin(a)) * 50 * flat,
        );
      }
    if (i % 2) {
      // A platinum brilliant: a small diamond with a light facet.
      const s = 4.2 * d;
      gg.fillStyle(SHINE, 0.95 * f)
        .fillTriangle(
          px - s,
          py - lift,
          px + s,
          py - lift,
          px,
          py - lift - s * 1.3,
        )
        .fillTriangle(
          px - s,
          py - lift,
          px + s,
          py - lift,
          px,
          py - lift + s * 1.3,
        );
      gg.fillStyle(MAIN, 0.8 * f).fillTriangle(
        px,
        py - lift - s * 1.3,
        px + s,
        py - lift,
        px,
        py - lift,
      );
    } else keystone(gg, px, py - lift, d, f, 0.45);
    if (rich && d > 1.14)
      sparkle(
        gg,
        px + 3.6 * d,
        py - lift - 5.8 * d,
        2.2 * d,
        0xffffff,
        0.9 * f,
      );
  });
  if (rich) {
    // Now and then a gold glint runs up one gem's comet.
    const k = (now / 2200) % 1;
    if (k < 0.3) {
      const a = auraTurn(c.t) + TAU * Math.floor(now / 2200) * 0.375;
      sparkle(
        on(c, Math.sin(a) > 0),
        x + Math.cos(a) * 50,
        y + Math.sin(a) * 50 * flat - 20 - k * 30,
        3,
        GOLD,
        1 - k / 0.3,
      );
    }
  }
}

/**
 * C · Rising halo: two small keystones (55%) circle opposite each other
 * over a ring; light rises round you in two slow spirals of sparks and
 * small hearts, and a pair of light wing marks opens on the floor behind.
 */
export function risingHalo(c: Ctx, now: number, lavish: boolean) {
  const { g, x, y, flat, reduced } = c;
  const rich = lavish && !reduced;
  g.fillStyle(MAIN, 0.1).fillEllipse(x, y, 104, 104 * flat);
  ring(c, 106, 3.2, MAIN, 0.95);
  ring(c, 118, 1.4, SHINE, 0.7, false);
  // Wing marks on the floor behind: feathers fanning out either side.
  const open = reduced ? 1 : 0.85 + 0.15 * Math.sin(now / 900);
  g.lineStyle(2, SHINE, 0.75);
  for (const s of [-1, 1])
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * 1.5 + s * (0.35 + k * 0.17) * open,
        r0 = 40,
        r1 = 54 + k * 3;
      g.lineBetween(
        x + Math.cos(a) * r0,
        y + Math.sin(a) * r0 * flat,
        x + Math.cos(a) * r1,
        y + Math.sin(a) * r1 * flat,
      );
    }
  // Two spirals of light rising round you, sparks and hearts in turn.
  const n = rich ? 12 : 6;
  for (let i = 0; i < n; i++) {
    const life = reduced ? (i / n) % 1 : (now / 3000 + i / n) % 1;
    const a = (i % 2 ? Math.PI : 0) + life * TAU * 0.75 + auraTurn(c.t);
    const near = Math.sin(a);
    const px = x + Math.cos(a) * 44,
      py = y + near * 44 * flat - life * 52;
    const fade = Math.min(1, life * 5) * (1 - life);
    const gg = on(c, near > 0);
    if (i % 3 === 2) {
      gg.fillStyle(MAIN, fade);
      heart(gg, px, py, 2.4 + near * 0.4);
    } else sparkle(gg, px, py, 2.4 + near * 0.4, i % 3 ? SHINE : GOLD, fade);
  }
  // Two small keystones (55%) circling opposite each other, a pulse of
  // light round each now and then.
  orbit(c, 2, 50, 0, 18, (gg, px, py, i, _a, d, f) => {
    const bob = reduced ? 0 : Math.sin(now / 800 + i * Math.PI) * 2 * d;
    keystone(gg, px, py - bob, d, f, 0.55);
    if (rich) {
      const k = (now / 1800 + i / 2) % 1;
      gg.lineStyle(1.2 * d, SHINE, 0.6 * (1 - k) * f).strokeEllipse(
        px,
        py - bob - 2 * d,
        (12 + 12 * k) * d,
        (12 + 12 * k) * 0.6 * d,
      );
    }
  });
}

export const CONCEPTS = {
  "founder-aura-a": keystoneRunes,
  "founder-aura-b": gemCrown,
  "founder-aura-c": risingHalo,
} as const;
