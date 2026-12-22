/**
 * A floor of slabs or plates seen at eye level (chapter 7): the platform,
 * the works floor, the roof's pavers, the Ring's decks. Courses across,
 * closer together far off, and joints that close on the frame's middle.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { css, fbm, ink, mix, rng, texture, type Ctx, type RGB } from "./brush";
import { COIL } from "./coilworks-palette";

const { w: W, h: H } = FRAME;

export interface Floor {
  /** Its far edge, and each course's near edge below it. */
  top: number;
  rows: readonly number[];
  col: RGB;
  lit: RGB;
  /** A slab's width at the far edge, and how fast it widens (lower: faster). */
  pitch: number;
  widen: number;
  /** How long and how flat its stains lie. */
  grain: readonly [number, number];
  /** Bolt heads at each plate's corner. */
  riveted?: boolean;
}

export function slabFloor(
  c: Ctx,
  { top, rows, col, lit, pitch, widen, grain, riveted = false }: Floor,
) {
  c.fillStyle = css(col);
  c.fillRect(0, top, W, H - top);
  texture(c, 0, top, W, H - top, 3, (x, y) => {
    const n =
      fbm(x / grain[0], y / grain[1], 9, 3) * 0.6 +
      fbm(x / 90, y / 36, 29, 3) * 0.4 -
      0.48;
    const to = n > 0 ? lit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 220];
  });
  const across = Math.ceil(W / 2 / (pitch * 0.86)) + 1;
  rows.forEach((y, i) => {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    ink(c, 1.8 + i * 0.35, 0.48);
    const y0 = i ? rows[i - 1] : top;
    for (let k = -across; k <= across; k++) {
      const u = (k + (i % 2) * 0.5) * pitch;
      const at = (yy: number) => W / 2 + u * (0.88 + (yy - top) / widen);
      c.beginPath();
      c.moveTo(at(y0), y0);
      c.lineTo(at(y), y);
      ink(c, 1.6 + i * 0.28, 0.44);
      if (!riveted) continue;
      for (const d of [10, 26]) {
        c.beginPath();
        c.arc(at(y) + d, y - 7, 2.4, 0, Math.PI * 2);
        c.fillStyle = css(COIL.steelLit, 0.7);
        c.fill();
      }
    }
  });
}

/** Wet cinders from the horizon down, stones close to the eye. */
export function cinders(c: Ctx) {
  const top = H * HORIZON + 34;
  c.fillStyle = css(COIL.cinder);
  c.fillRect(0, top, W, H - top);
  texture(c, 0, top, W, H - top, 3, (x, y) => {
    const k = (y - top + 14) / (H - top);
    const n = fbm(x / (110 * k + 14), y / (26 * k + 3), 61, 4) - 0.48;
    const to = n > 0 ? COIL.streetLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 240];
  });
  const r = rng(88);
  for (let i = 0; i < 900; i++) {
    const t = r() ** 0.6,
      x = r() * W,
      y = top + 6 + (H - top) * t,
      s = 1.6 + t * 7 * (0.5 + r());
    c.beginPath();
    c.ellipse(x, y, s, s * 0.6, r(), 0, Math.PI * 2);
    c.fillStyle = css(mix(COIL.cinder, COIL.steelLit, 0.05 + r() * 0.2));
    c.fill();
    ink(c, 1.2, 0.4);
  }
}
