/**
 * The fountain's jets, each a picture of its own so a panel says how many
 * play, how high and in which colours (backdrops/plaza-fountain.ts): one
 * for every note back in tune, in its Keeper's colour, plain water for the
 * rest (docs/story, chapter 4, panel 16). Each springs from the box's foot.
 */
import { blob, bloom, css, mix, pen, rng, type Ctx, type RGB } from "./brush";

export const JET_BOX = { w: 130, h: 330 } as const;
const MID = JET_BOX.w / 2;
const FOOT = JET_BOX.h - 12;
const CROWN = 46;
const WHITE: RGB = [255, 255, 255];

export function jet(c: Ctx, col: RGB) {
  const pale = mix(col, WHITE, 0.55);
  const r = rng(7);
  bloom(c, MID, CROWN + 34, 60, 78, col, 0.42);
  // The crown: arcs out of the top, falling most of the way back.
  c.lineCap = "round";
  for (let k = 0; k < 11; k++) {
    const side = (k / 10) * 2 - 1,
      reach = side * (30 + r() * 16),
      drop = 120 + r() * 120;
    const arc = () => {
      c.beginPath();
      c.moveTo(MID, CROWN);
      c.bezierCurveTo(
        MID + reach * 0.35,
        CROWN - 26 - r() * 8,
        MID + reach * 0.9,
        CROWN + 6,
        MID + reach,
        CROWN + drop,
      );
    };
    arc();
    const g = c.createLinearGradient(0, CROWN, 0, CROWN + drop);
    g.addColorStop(0, css(pale, 0.85));
    g.addColorStop(1, css(col, 0));
    c.strokeStyle = g;
    c.lineWidth = pen(5);
    c.stroke();
    for (let d = 0; d < 3; d++) {
      const u = 0.55 + r() * 0.45;
      blob(
        c,
        MID + reach * (0.7 + u * 0.32),
        CROWN + drop * u,
        3.4,
        4.6,
        pale,
        0.95,
      );
    }
  }
  // The column: broad at its foot, a bright core.
  const column = (half: number) => {
    c.beginPath();
    c.moveTo(MID - half * 2, FOOT);
    c.quadraticCurveTo(MID - half * 0.9, FOOT - 120, MID - half * 0.7, CROWN);
    c.quadraticCurveTo(MID, CROWN - 12, MID + half * 0.7, CROWN);
    c.quadraticCurveTo(MID + half * 0.9, FOOT - 120, MID + half * 2, FOOT);
    c.closePath();
  };
  column(8.5);
  const g = c.createLinearGradient(MID - 14, 0, MID + 14, 0);
  g.addColorStop(0, css(pale, 0.95));
  g.addColorStop(0.55, css(col, 0.9));
  g.addColorStop(1, css(mix(col, [40, 30, 80], 0.25), 0.85));
  c.fillStyle = g;
  c.fill();
  column(3);
  c.fillStyle = css(WHITE, 0.72);
  c.fill();
  // Foam where it breaks the water.
  blob(c, MID, FOOT, 44, 9, pale, 0.85);
  blob(c, MID, FOOT, 24, 5, WHITE, 0.9);
}

/** The light running up every jet and off its crown, faded in and out over it. */
export function jetGlints(c: Ctx) {
  const r = rng(19);
  c.lineCap = "round";
  for (let k = 0; k < 9; k++) {
    const y = CROWN + 20 + k * 27 + r() * 10;
    c.beginPath();
    c.moveTo(MID + (r() - 0.5) * 7, y);
    c.lineTo(MID + (r() - 0.5) * 7, y + 12 + r() * 10);
    c.strokeStyle = css(WHITE, 0.95);
    c.lineWidth = pen(4);
    c.stroke();
  }
  for (let k = 0; k < 26; k++) {
    const side = r() * 2 - 1,
      down = r();
    blob(
      c,
      MID + side * (18 + down * 30),
      CROWN - 14 + down * 190,
      2.6 + r() * 1.6,
      3.4 + r() * 2,
      WHITE,
      0.9 * (1 - down * 0.5),
    );
  }
}
