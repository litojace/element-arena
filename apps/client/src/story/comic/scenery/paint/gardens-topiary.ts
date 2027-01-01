/**
 * What Bramble has about it (chapter 3, "The Gardener"): `gardens-shears` on its
 * belly, `gardens-quill-leaves` in its quills (cast/gardens-people.ts).
 */
import { css, ink, mix, tone } from "./brush";
import { rod } from "./gardens-build";
import { leaf, leafGreen } from "./gardens-leaves";
import { GARDEN } from "./gardens-palette";
import type { ScenePicture } from "./scene-picture";

/** Garden shears, open a little, lying on their back. */
const SHEARS: ScenePicture = {
  w: 120,
  h: 120,
  paint(c) {
    const half = (side: 1 | -1) => {
      c.save();
      c.translate(60, 62);
      c.scale(side, 1);
      c.rotate(0.24);
      c.beginPath();
      c.moveTo(-6, 4);
      c.quadraticCurveTo(-11, -30, 0, -54);
      c.quadraticCurveTo(9, -28, 6, 4);
      c.closePath();
      const steel = c.createLinearGradient(-10, 0, 9, 0);
      steel.addColorStop(0, css(GARDEN.stoneLit));
      steel.addColorStop(0.5, css(GARDEN.tileLit));
      steel.addColorStop(1, css(GARDEN.tile));
      c.fillStyle = steel;
      c.fill();
      ink(c, 2.4, 0.85);
      c.beginPath();
      c.moveTo(-3, -4);
      c.lineTo(-1, -42);
      c.lineCap = "round";
      rod(c, 1.6, css([255, 255, 255], 0.7));
      // Its handle, turned wood with a worn grip.
      c.beginPath();
      c.roundRect(-6, 4, 12, 46, 6);
      const wood = c.createLinearGradient(-6, 0, 6, 0);
      wood.addColorStop(0, css(tone(GARDEN.timberLit, 0.2)));
      wood.addColorStop(1, css(GARDEN.timber));
      c.fillStyle = wood;
      c.fill();
      ink(c, 2.4, 0.85);
      c.fillStyle = css(GARDEN.lanterns[1]);
      c.beginPath();
      c.rect(-6, 34, 12, 7);
      c.fill();
      ink(c, 1.4, 0.7);
      c.restore();
    };
    half(-1);
    half(1);
    c.beginPath();
    c.arc(60, 62, 5.5, 0, Math.PI * 2);
    c.fillStyle = css(GARDEN.bronze);
    c.fill();
    ink(c, 1.8, 0.85);
  },
};

/** A day's work caught in its quills. */
const QUILL_LEAVES: ScenePicture = {
  w: 200,
  h: 100,
  paint(c) {
    for (const [x, y, s, a, l] of [
      [26, 72, 30, -2.5, 0.5],
      [58, 38, 36, -1.95, 0.9],
      [98, 24, 32, -1.4, 0.7],
      [120, 40, 26, -0.7, 0.95],
      [150, 46, 36, -1.0, 0.6],
      [176, 76, 28, -0.4, 0.85],
    ] as const)
      leaf(c, x, y, s, a, mix(leafGreen(l), GARDEN.hedgeLit, 0.3));
  },
};

export const TOPIARY: Record<string, ScenePicture> = {
  "gardens-shears": SHEARS,
  "gardens-quill-leaves": QUILL_LEAVES,
};
