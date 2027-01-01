/**
 * The Vale's morning sky (docs/story-scenery.md): blue overhead paling to
 * a warm haze at the horizon, the low sun's bloom in the west, thin high
 * wisps, a bank of far cloud resting on the horizon; and, as pictures of
 * their own that drift, the near cotton clouds (the dens' cumulus, owner
 * 8 Dec: every cloud the cotton one) and a few birds.
 */
import { cumulus } from "../../../../lobby-dens/scenery";
import { FRAME, HORIZON } from "../vale-frame";
import { blob, bloom, css, fbm, mix, rng, texture, type Ctx } from "./brush";
import { VALE } from "./palette";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** The sky down to a little under the horizon (the land covers the rest). */
export function skyDome(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY + 20);
  g.addColorStop(0, css(VALE.zenith));
  g.addColorStop(0.3, css(VALE.skyHigh));
  g.addColorStop(0.7, css(VALE.skyMid));
  g.addColorStop(1, css(VALE.skyLow));
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY + 40);
  // The low sun, off the left edge behind you: a wide warm bloom and a
  // brighter core near the horizon. No hard disc: it is out of frame.
  bloom(c, -120, HY - 70, W * 0.55, H * 0.75, VALE.sunGlow, 0.7);
  bloom(c, -60, HY - 50, W * 0.16, H * 0.3, VALE.sunCore, 0.65);
  // The sky's own faint mottle, so it isn't a flat gradient.
  texture(c, 0, 0, W, HY, 6, (x, y) => {
    const n = fbm(x / 420, y / 160, 3, 3) - 0.5;
    return [255, 248, 236, Math.max(0, n) * 26];
  });
}

/** Thin high wisps, combed by the wind, lit warm from the west. */
export function wisps(c: Ctx) {
  const r = rng(41);
  for (let i = 0; i < 9; i++) {
    const x = r() * W,
      y = H * (0.06 + r() * 0.22),
      len = 260 + r() * 420;
    for (let k = 0; k < 14; k++) {
      const t = k / 13;
      blob(
        c,
        x + t * len,
        y + Math.sin(t * 3 + i) * 10 - t * 18,
        40 + r() * 50,
        5 + r() * 5,
        mix(VALE.cloudLit, VALE.sunGlow, 0.3),
        0.16 + r() * 0.12,
      );
    }
  }
}

/**
 * A long bank of far cloud resting on the horizon behind the hills,
 * flat-bottomed and pale with distance, rose where the sun warms it.
 */
export function horizonBank(c: Ctx) {
  const r = rng(77);
  for (let x = -100; x < W + 100; x += 70 + r() * 60) {
    const s = 34 + r() * 46;
    const y = HY - H * 0.14 - r() * 26;
    cumulus(c, x, y, s, 300 + Math.round(x), {
      lit: mix(VALE.cloudLit, VALE.haze, 0.35),
      shade: mix(VALE.cloudShade, VALE.haze, 0.5),
      belly: mix(VALE.cloudBelly, VALE.haze, 0.5),
    });
  }
}

/** A few birds far off, wings in a soft M, for the comic to glide across. */
export function birds(c: Ctx) {
  const r = rng(13);
  const flock: [number, number, number][] = [
    [60, 70, 1],
    [120, 40, 0.85],
    [150, 96, 0.8],
    [210, 64, 0.7],
  ];
  c.fillStyle = css(mix(VALE.rockDeep, VALE.hazeBlue, 0.35), 0.85);
  for (const [x, y, s] of flock) {
    const span = 22 * s,
      lift = 7 * s * (0.7 + r() * 0.6),
      t = 2.6 * s;
    // Each wing a thin crescent, thick at the body, fine at its tip.
    c.beginPath();
    c.moveTo(x - span, y - lift * 0.2);
    c.quadraticCurveTo(x - span * 0.5, y - lift - t, x, y - t * 0.4);
    c.quadraticCurveTo(x + span * 0.5, y - lift - t, x + span, y - lift * 0.2);
    c.quadraticCurveTo(x + span * 0.5, y - lift + t * 0.6, x, y + t * 0.5);
    c.quadraticCurveTo(
      x - span * 0.5,
      y - lift + t * 0.6,
      x - span,
      y - lift * 0.2,
    );
    c.fill();
  }
}

/** The birds' picture's size (a small strip, glided across by the comic). */
export const BIRDS_SIZE = { w: 260, h: 120 } as const;
