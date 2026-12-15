// Founder aura candidates for the owner's design review (docs/founder/).
// Sheet-only prototypes: the picked one moves into
// apps/client/src/skins/collection-fx.ts like every other aura, and this
// file goes. Drawn with the same Graphics calls and the same orbit rules as
// the shipped auras (collection-fx.ts `ring`): a ground ring on `g`, items
// circling at one speed (aura-turn.ts), near half on `front`.
import { auraTurn } from "../../apps/client/src/skins/aura-turn";

type G = {
  fillStyle(c: number, a?: number): G;
  lineStyle(w: number, c: number, a?: number): G;
  fillEllipse(x: number, y: number, w: number, h: number): G;
  strokeEllipse(x: number, y: number, w: number, h: number): G;
  fillCircle(x: number, y: number, r: number): G;
  fillTriangle(...p: number[]): G;
  lineBetween(a: number, b: number, c: number, d: number): G;
};
const TAU = Math.PI * 2;

export interface FounderPalette {
  /** The light colour: words, edges and items on ink. */
  main: number;
  /** Its deep twin: shading and the ground's tint. */
  deep: number;
  /** The metal or highlight that goes with it. */
  shine: number;
}

/** One orbit, as collection-fx.ts `ring` places it. */
function orbit(
  g: G,
  front: G | undefined,
  t: number,
  n: number,
  rx: number,
  flat: number,
  draw: (
    gg: G,
    px: number,
    py: number,
    i: number,
    d: number,
    f: number,
  ) => void,
  lift = 0,
) {
  for (let i = 0; i < n; i++) {
    const a = auraTurn(t) + (i / n) * TAU;
    const near = Math.sin(a);
    draw(
      front && near > 0 ? front : g,
      Math.cos(a) * rx,
      -lift + near * rx * flat,
      i,
      1 + 0.16 * near,
      0.82 + 0.18 * near,
    );
  }
}
const sparkle = (g: G, x: number, y: number, s: number, c: number, a = 1) =>
  g
    .fillStyle(c, a)
    .fillTriangle(x - s * 0.3, y, x + s * 0.3, y, x, y - s * 1.3)
    .fillTriangle(x - s * 0.3, y, x + s * 0.3, y, x, y + s * 1.3)
    .fillTriangle(x, y - s * 0.3, x, y + s * 0.3, x - s * 1.3, y)
    .fillTriangle(x, y - s * 0.3, x, y + s * 0.3, x + s * 1.3, y);
/** A small heart, point down, centred on (x, y). */
const heart = (g: G, x: number, y: number, s: number) =>
  g
    .fillCircle(x - s * 0.5, y - s * 0.25, s * 0.56)
    .fillCircle(x + s * 0.5, y - s * 0.25, s * 0.56)
    .fillTriangle(
      x - s * 1.04,
      y - s * 0.05,
      x + s * 1.04,
      y - s * 0.05,
      x,
      y + s * 1.15,
    );

/**
 * The layers a Founder aura adds on High and Medium (owner, 15 Dec: paid
 * rewards look richer, with layered motion): a light that runs round the
 * ring, motes rising from it and, every few seconds, a thin pulse ring
 * going out from the feet. Lines and small dots only, never a filled disc,
 * so the court's skill warnings stay readable under it.
 */
function richLayers(
  g: G,
  front: G | undefined,
  now: number,
  flat: number,
  p: FounderPalette,
  mote: (gg: G, x: number, y: number, s: number, a: number) => void,
) {
  // The running light: a short bright arc, brighter at its head.
  const head = ((now / 1400) % 1) * TAU;
  for (let k = 0; k < 7; k++) {
    const a0 = head - k * 0.09,
      a1 = a0 - 0.09;
    const near = Math.sin(a0) > 0;
    (near && front ? front : g)
      .lineStyle(2.6 - k * 0.25, p.shine, 0.95 - k * 0.12)
      .lineBetween(
        Math.cos(a0) * 52,
        Math.sin(a0) * 52 * flat,
        Math.cos(a1) * 52,
        Math.sin(a1) * 52 * flat,
      );
  }
  // Motes rising from the ring and fading by chest height.
  for (let i = 0; i < 7; i++) {
    const life = (now / 2600 + i / 7) % 1;
    const a = i * 2.4 + Math.floor(now / 2600 + i / 7) * 1.3;
    const near = Math.sin(a);
    const x = Math.cos(a) * 46,
      y = near * 46 * flat - life * 44;
    const fade = Math.min(1, life * 4) * (1 - life);
    mote(near > 0 && front ? front : g, x, y, 1.6 + 1.2 * (1 - life), fade);
  }
  // A pulse every 3 s: a thin ring that widens and fades.
  const pulse = (now / 3000) % 1;
  if (pulse < 0.5) {
    const k = pulse / 0.5,
      w = 60 + 70 * k;
    g.lineStyle(1.6, p.main, 0.55 * (1 - k)).strokeEllipse(0, 0, w, w * flat);
  }
}

export type AuraOption = (
  g: G,
  now: number,
  reduced: boolean,
  front: G | undefined,
  flat: number,
  lavish: boolean,
) => void;

/**
 * A · Keystone: a platinum ring on the ground, and four keystone gems
 * floating round at knee height, each holding a small heart. On High and
 * Medium (lavish) a glint crosses the gem nearest the camera.
 */
export const keystoneAura =
  (p: FounderPalette): AuraOption =>
  (g, now, reduced, front, flat, lavish) => {
    const t = reduced ? 0 : now;
    g.lineStyle(5, p.deep, 0.7).strokeEllipse(0, 0, 104, 104 * flat);
    g.lineStyle(3, p.main, 0.95).strokeEllipse(0, 0, 104, 104 * flat);
    g.lineStyle(1.4, p.shine, 0.85).strokeEllipse(0, 0, 92, 92 * flat);
    // Four short platinum ticks on the ring, turning with the gems.
    const turn = auraTurn(t);
    g.lineStyle(1.6, p.shine, 0.85);
    for (let i = 0; i < 8; i++) {
      const a = turn + (i / 8) * TAU + TAU / 16;
      const x0 = Math.cos(a) * 47,
        y0 = Math.sin(a) * 47 * flat,
        x1 = Math.cos(a) * 52,
        y1 = Math.sin(a) * 52 * flat;
      g.lineBetween(x0, y0, x1, y1);
    }
    if (lavish && !reduced) {
      // An inner ring of dashes turning the other way.
      g.lineStyle(1.2, p.main, 0.6);
      for (let i = 0; i < 12; i++) {
        const a = -turn * 1.5 + (i / 12) * TAU;
        g.lineBetween(
          Math.cos(a) * 40,
          Math.sin(a) * 40 * flat,
          Math.cos(a + 0.22) * 40,
          Math.sin(a + 0.22) * 40 * flat,
        );
      }
      richLayers(g, front, now, flat, p, (gg, x, y, s, a) =>
        sparkle(gg, x, y, s, p.shine, a),
      );
    }
    orbit(g, front, t, 4, 50, flat, (gg, px, py, i, d, f) => {
      const bob = reduced ? 0 : Math.sin(now / 640 + i * 1.7) * 2.5;
      const cy = py - (18 + bob) * d;
      const w = 9.6 * d,
        h = 13.2 * d;
      // The keystone: wider at the top, a cut gem in the founder colour.
      gg.fillStyle(p.deep, 0.95 * f)
        .fillTriangle(px - w, cy - h * 0.55, px + w, cy - h * 0.55, px, cy + h)
        .fillTriangle(
          px - w,
          cy - h * 0.55,
          px - w * 0.55,
          cy - h,
          px + w * 0.55,
          cy - h,
        )
        .fillTriangle(
          px - w,
          cy - h * 0.55,
          px + w * 0.55,
          cy - h,
          px + w,
          cy - h * 0.55,
        );
      gg.fillStyle(p.main, 0.95 * f)
        .fillTriangle(
          px - w * 0.78,
          cy - h * 0.5,
          px + w * 0.78,
          cy - h * 0.5,
          px,
          cy + h * 0.78,
        )
        .fillTriangle(
          px - w * 0.78,
          cy - h * 0.5,
          px - w * 0.42,
          cy - h * 0.82,
          px + w * 0.42,
          cy - h * 0.82,
        )
        .fillTriangle(
          px - w * 0.78,
          cy - h * 0.5,
          px + w * 0.42,
          cy - h * 0.82,
          px + w * 0.78,
          cy - h * 0.5,
        );
      gg.fillStyle(p.shine, 0.95 * f);
      heart(gg, px, cy - h * 0.18, 2.9 * d);
      if (lavish && d > 1.12 && !reduced)
        sparkle(gg, px + w * 0.6, cy - h * 0.7, 2.6 * d, 0xffffff, 0.9 * f);
    });
  };

/**
 * B · Heartbeat: a soft ring on the ground pulses once a second, and small
 * hearts rise from it and fade by shoulder height, one at a time round the
 * circle. Lavish adds a second, fainter ring on the beat.
 */
export const heartAura =
  (p: FounderPalette): AuraOption =>
  (g, now, reduced, front, flat, lavish) => {
    const beat = reduced
      ? 0.5
      : Math.pow(Math.max(0, Math.sin((now / 1000) * Math.PI)), 6);
    g.lineStyle(5 + beat, p.deep, 0.7).strokeEllipse(0, 0, 100, 100 * flat);
    g.lineStyle(3 + beat, p.main, 0.8 + 0.2 * beat).strokeEllipse(
      0,
      0,
      100,
      100 * flat,
    );
    g.lineStyle(1.4, p.shine, 0.75).strokeEllipse(0, 0, 90, 90 * flat);
    if (lavish && !reduced)
      g.lineStyle(1.4, p.main, 0.45 * (1 - beat)).strokeEllipse(
        0,
        0,
        100 + 18 * beat,
        (100 + 18 * beat) * flat,
      );
    const t = reduced ? 0 : now;
    if (lavish && !reduced)
      richLayers(g, front, now, flat, p, (gg, x, y, s, a) => {
        gg.fillStyle(p.shine, a);
        heart(gg, x, y, s);
      });
    orbit(g, front, t, 6, 48, flat, (gg, px, py, i, d, f) => {
      // Each heart rises over 2.4 s, offset so one leaves the ring at a time.
      const life = reduced ? 0.45 : (now / 2400 + i / 6) % 1;
      const rise = 8 + life * 36,
        fade = Math.min(1, life * 5) * (1 - life);
      const s = (6 + life * 2.4) * d;
      gg.fillStyle(p.deep, 0.9 * fade * f);
      heart(gg, px, py - rise * d + 0.6, s + 1.6);
      gg.fillStyle(p.main, 0.95 * fade * f);
      heart(gg, px, py - rise * d, s);
      gg.fillStyle(p.shine, 0.8 * fade * f).fillCircle(
        px - s * 0.45,
        py - rise * d - s * 0.35,
        s * 0.2,
      );
    });
  };

/**
 * C · First sprout: a ring of soil-gold light, leaves spiralling up round
 * you, and a small gold seed glinting as it passes in front. Lavish adds
 * the seed's glint.
 */
export const sproutAura =
  (p: FounderPalette): AuraOption =>
  (g, now, reduced, front, flat, lavish) => {
    g.lineStyle(5, p.deep, 0.7).strokeEllipse(0, 0, 102, 102 * flat);
    g.lineStyle(3, p.main, 0.95).strokeEllipse(0, 0, 102, 102 * flat);
    g.lineStyle(1.4, p.shine, 0.8).strokeEllipse(0, 0, 92, 92 * flat);
    const t = reduced ? 0 : now;
    if (lavish && !reduced)
      richLayers(g, front, now, flat, p, (gg, x, y, s, a) =>
        gg.fillStyle(p.shine, a).fillCircle(x, y, s * 0.8),
      );
    orbit(g, front, t, 6, 49, flat, (gg, px, py, i, d, f) => {
      const sway = reduced ? 0 : Math.sin(now / 520 + i * 1.1);
      const cy = py - (8 + (i % 3) * 7 + sway * 2) * d;
      const L = 12.5 * d,
        W = 5.4 * d,
        tilt = 0.6 * sway;
      const ax = px - L * Math.cos(tilt),
        ay = cy - L * Math.sin(tilt) * 0.4,
        bx = px + L * Math.cos(tilt),
        by = cy + L * Math.sin(tilt) * 0.4;
      gg.fillStyle(p.deep, 0.9 * f)
        .fillTriangle(ax - 1, ay, bx + 1, by, px, cy - W - 1.4)
        .fillTriangle(ax - 1, ay, bx + 1, by, px, cy + W + 1.4);
      gg.fillStyle(i % 2 ? p.main : p.shine, 0.95 * f)
        .fillTriangle(ax, ay, bx, by, px, cy - W)
        .fillTriangle(ax, ay, bx, by, px, cy + W);
      gg.lineStyle(0.8 * d, p.shine, 0.8 * f).lineBetween(ax, ay, bx, by);
    });
    orbit(g, front, t + 4500, 1, 44, flat, (gg, px, py, _i, d, f) => {
      gg.fillStyle(p.shine, 0.95 * f).fillCircle(px, py - 4 * d, 2.6 * d);
      if (lavish && !reduced && d > 1.08)
        sparkle(gg, px, py - 4 * d, 3 * d, 0xffffff, 0.9 * f);
    });
  };
