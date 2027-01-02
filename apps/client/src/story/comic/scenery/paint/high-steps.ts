/**
 * What moves on the high steps of Candlewax Peaks (chapter 6, panel 9; the
 * places themselves are modeled in scripts/comic-blender/high_steps): the one
 * warm spot sliding over the old festival ring's flags, and the last of the
 * Echo Captain, a bubble.
 */
import { FRAME } from "../vale-frame";
import { css, hex, mix, pen, trace, type Ctx } from "./brush";
import { circleOn, type FloorPlane } from "./floor-plane";
import { PEAKS } from "./peaks-light";
import { type ScenerySet } from "./scene-picture";

const { w: W } = FRAME;

// ── the festival's ring ──

/** The ring's ground, seen from above a fighter's head. */
const GROUND: FloorPlane = { cx: W / 2, horizon: 250, eye: 470, lens: 2300 };

/** Where the ring's one warm spot comes to rest, and its picture's box. */
const WARM = { gx: -0.02, gz: 1.05, r: 0.13 } as const;
export const WARM_SPOT = { x: 1360, y: 610, w: 800, h: 190 } as const;
/** Firelight with no fire: a round pool of it, lying on the flags. */
function warmSpot(c: Ctx) {
  c.save();
  c.translate(-WARM_SPOT.x, -WARM_SPOT.y);
  const n = 26;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    trace(c, circleOn(GROUND, WARM.gx, WARM.gz, WARM.r * (1 - t * 0.94)));
    c.fillStyle = css(mix(PEAKS.lava, PEAKS.lavaCore, t ** 1.6), 0.045);
    c.fill();
  }
  c.restore();
}

/** What is left of the Echo Captain: a soap bubble's ring, thinning out. */
const BUBBLE = { w: 360, h: 360 } as const;
function bubble(c: Ctx) {
  const m = BUBBLE.w / 2;
  for (const [r, a] of [
    [150, 0.85],
    [141, 0.35],
  ]) {
    const g = c.createLinearGradient(m - r, m - r, m + r, m + r);
    [hex("#fff6e0"), hex("#ffb7c9"), hex("#bfe9ff"), hex("#ffe2a0")].forEach(
      (col, i) => g.addColorStop(i / 3, css(col, a)),
    );
    c.beginPath();
    c.arc(m, m, r, 0, Math.PI * 2);
    c.lineWidth = pen(r === 150 ? 6.6 : 12);
    c.strokeStyle = g;
    c.stroke();
  }
  c.beginPath();
  c.ellipse(m - 72, m - 84, 30, 13, -0.75, 0, Math.PI * 2);
  c.fillStyle = css(hex("#fffaf0"), 0.8);
  c.fill();
}

export const HIGH_STEPS_SET = {
  id: "high-steps",
  pictures: {
    "high-steps-warm": { ...WARM_SPOT, paint: warmSpot },
    "high-steps-bubble": { ...BUBBLE, paint: bubble },
  },
} satisfies ScenerySet;
