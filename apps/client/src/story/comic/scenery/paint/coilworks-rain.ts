/**
 * Coilworks' rain (chapter 7): two tiles of streaks that fall for ever
 * (ScenePiece.falls), each tile going on in itself on every side.
 *
 * - `coilworks-rain-far`: fine rain before the sky, behind the town.
 * - `coilworks-rain-near`: close to the eye, over the whole scene.
 * - `coilworks-rain-hits`: what it makes where it lands, side by side: a tiny
 *   crown, a short tick, a ring on water (rain-nodes.ts HITS).
 *
 * The streaks are painted upright; the page leans the whole fall
 * (story-rain.css), so that they move along their own length.
 */
import { css, pen, rng, type Ctx } from "./brush";
import { COIL } from "./coilworks-palette";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

/** One tile's streaks, in the frame's units. */
interface Streaks {
  w: number;
  h: number;
  count: number;
  long: readonly [number, number];
  wide: readonly [number, number];
  shows: readonly [number, number];
  seed: number;
}

const within = ([from, to]: readonly [number, number], share: number) =>
  from + share * (to - from);

/** A streak as water catches the light: faint where it comes from, brightest
 *  at the drop. */
function streak(c: Ctx, x: number, y: number, long: number, shows: number) {
  const light = c.createLinearGradient(0, y, 0, y + long);
  light.addColorStop(0, css(COIL.steelLit, 0));
  light.addColorStop(0.75, css(COIL.steelLit, shows));
  light.addColorStop(1, css(COIL.steelLit, shows * 0.7));
  c.strokeStyle = light;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y + long);
  c.stroke();
}

const fall = (s: Streaks): ScenePicture => ({
  w: s.w,
  h: s.h,
  scale: DEN_SCALE,
  paint(c) {
    const r = rng(s.seed);
    c.lineCap = "round";
    for (let i = 0; i < s.count; i++) {
      // (Kept off the sides; what runs out at the foot comes in at the top.)
      const x = 3 + r() * (s.w - 6),
        y = r() * s.h,
        long = within(s.long, r()),
        shows = within(s.shows, r());
      c.lineWidth = pen(within(s.wide, r()));
      streak(c, x, y, long, shows);
      if (y + long > s.h) streak(c, x, y - s.h, long, shows);
    }
  },
});

/** One splash's room, and where the ground is in it. */
const HIT = { w: 96, h: 64, ground: 51 };

/** A flat ring, as a round one on the ground looks. */
function ring(c: Ctx, rx: number, shows: number, wide: number) {
  c.strokeStyle = css(COIL.steelLit, shows);
  c.lineWidth = pen(wide);
  c.beginPath();
  c.ellipse(0, 0, rx, rx * 0.24, 0, 0, Math.PI * 2);
  c.stroke();
}

/** Water thrown up from the ground: each jet [from, out, up] is a pointed
 *  tongue that leans out, with a drop let go over its tip. */
function jets(c: Ctx, each: readonly (readonly [number, number, number])[]) {
  c.fillStyle = css(COIL.steelLit, 0.92);
  for (const [from, out, up] of each) {
    const half = 2.6;
    c.beginPath();
    c.moveTo(from - half, 0);
    c.quadraticCurveTo(
      from + out * 0.3 - half * 0.5,
      -up * 0.5,
      from + out,
      -up,
    );
    c.quadraticCurveTo(
      from + out * 0.3 + half * 0.9,
      -up * 0.5,
      from + half,
      0,
    );
    c.fill();
    c.beginPath();
    c.arc(from + out * 1.25, -up - 6, 2.5, 0, Math.PI * 2);
    c.fill();
  }
}

const HITS: ScenePicture = {
  w: HIT.w * 3,
  h: HIT.h,
  scale: DEN_SCALE,
  paint(c) {
    c.lineCap = "round";
    const at = (nth: number, draw: () => void) => {
      c.save();
      c.translate((nth + 0.5) * HIT.w, HIT.ground);
      draw();
      c.restore();
    };
    at(0, () => {
      ring(c, 24, 0.85, 2.6);
      jets(c, [
        [-15, -12, 14],
        [-5, -4, 25],
        [6, 5, 29],
        [16, 12, 16],
      ]);
    });
    at(1, () => {
      ring(c, 14, 0.8, 2.4);
      jets(c, [
        [-5, -6, 13],
        [4, 5, 20],
      ]);
    });
    at(2, () => {
      ring(c, 40, 0.9, 2.6);
      ring(c, 24, 0.6, 2);
    });
  },
};

export const COILWORKS_RAIN_SET = {
  id: "coilworks-rain",
  pictures: {
    "coilworks-rain-hits": HITS,
    "coilworks-rain-far": fall({
      w: 1080,
      h: 450,
      count: 190,
      long: [18, 42],
      wide: [1.2, 2],
      shows: [0.2, 0.44],
      seed: 418,
    }),
    "coilworks-rain-near": fall({
      w: 1440,
      h: 600,
      count: 120,
      long: [60, 130],
      wide: [2.2, 3.8],
      shows: [0.36, 0.78],
      seed: 417,
    }),
  },
} satisfies ScenerySet;
