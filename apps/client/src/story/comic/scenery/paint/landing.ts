/**
 * What the seven Keepers come down with (docs/story/finale.md, panel 13):
 * the light the hall's roof opens in, Snoozaku's cloud, the puddle Tidelotl
 * brings, the spotlight Prismell brings, and the string Lumoth has
 * Lumiwick on. Each a picture of its own, laid over the hall.
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  hex,
  ink,
  mix,
  pen,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import type { ScenerySet } from "./scene-picture";

const DAY: RGB = hex("#fff3cf"),
  CLOUD: RGB = hex("#f1dcf4"),
  CLOUD_DEEP: RGB = hex("#a88cc9"),
  SEA: RGB = hex("#3f9fc4"),
  SEA_LIT: RGB = hex("#9fe3e4"),
  STRING: RGB = hex("#f2d9a6");

/** Daylight through a ring in the roof, thinning on its way down. */
function roofLight(c: Ctx) {
  const x = FRAME.w / 2,
    reach = 640;
  c.save();
  c.filter = "blur(26px)";
  const fall = c.createLinearGradient(0, 0, 0, reach);
  fall.addColorStop(0, css(DAY, 0.5));
  fall.addColorStop(1, css(DAY, 0));
  c.fillStyle = fall;
  // A tube of light: its wall is brighter than its middle.
  for (const [left, right] of [
    [-560, -330],
    [-250, -60],
    [90, 280],
    [350, 560],
  ] as const) {
    c.beginPath();
    c.moveTo(x + left, 0);
    c.lineTo(x + right, 0);
    c.lineTo(x + right * 1.5, reach);
    c.lineTo(x + left * 1.5, reach);
    c.closePath();
    c.fill();
  }
  c.restore();
  c.save();
  c.filter = "blur(9px)";
  c.beginPath();
  c.ellipse(x, 14, 600, 46, 0, 0, Math.PI * 2);
  c.fillStyle = css(DAY, 0.95);
  c.fill();
  c.restore();
  bloom(c, x, 20, 860, 170, DAY, 0.5);
}

const CLOUD_BOX = { w: 640, h: 250 } as const;
function cloud(c: Ctx) {
  const puffs = [
    [120, 150, 84],
    [220, 112, 92],
    [336, 100, 100],
    [450, 124, 88],
    [540, 162, 70],
  ] as const;
  const shape = () => {
    c.beginPath();
    for (const [x, y, r] of puffs) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, Math.PI * 2);
    }
    c.roundRect(48, 140, 552, 86, 43);
  };
  // Its outline is behind it, so no line crosses it where the puffs meet.
  shape();
  ink(c, 7, 0.75);
  shape();
  c.save();
  c.clip();
  texture(c, 0, 0, CLOUD_BOX.w, CLOUD_BOX.h, 2, (x, y) =>
    mix(
      CLOUD,
      CLOUD_DEEP,
      clamp01((y - 90) / 150 + (fbm(x / 60, y / 34, 7, 4) - 0.5) * 0.7),
    ),
  );
  c.restore();
}

const PUDDLE = { w: 760, h: 130 } as const;
function puddle(c: Ctx) {
  const rim = () => {
    c.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2,
        r =
          1 + (fbm(Math.cos(a) * 2 + 9, Math.sin(a) * 2 + 9, 5, 3) - 0.5) * 0.3;
      c.lineTo(380 + Math.cos(a) * 340 * r, 66 + Math.sin(a) * 50 * r);
    }
    c.closePath();
  };
  rim();
  c.save();
  c.clip();
  texture(c, 0, 0, PUDDLE.w, PUDDLE.h, 2, (x, y) =>
    mix(
      SEA_LIT,
      SEA,
      clamp01(Math.hypot((x - 380) / 340, (y - 66) / 50) * 0.9 + 0.1),
    ),
  );
  for (const [w, h] of [
    [230, 30],
    [130, 16],
  ] as const) {
    c.beginPath();
    c.ellipse(380, 66, w, h, 0, 0, Math.PI * 2);
    c.lineWidth = pen(2.6);
    c.strokeStyle = css(DAY, 0.7);
    c.stroke();
  }
  c.restore();
  rim();
  ink(c, 2.4, 0.6);
}

const BEAM = { w: 560, h: 900 } as const;
function spotlight(c: Ctx) {
  const x = BEAM.w / 2,
    foot = 846;
  c.save();
  c.filter = "blur(8px)";
  const fall = c.createLinearGradient(0, 0, 0, foot);
  fall.addColorStop(0, css(DAY, 0.1));
  fall.addColorStop(1, css(DAY, 0.5));
  c.fillStyle = fall;
  c.beginPath();
  c.moveTo(x - 60, 0);
  c.lineTo(x + 60, 0);
  c.lineTo(x + 226, foot);
  c.ellipse(x, foot, 226, 34, 0, 0, Math.PI);
  c.closePath();
  c.fill();
  c.restore();
  bloom(c, x, foot, 230, 36, DAY, 0.75);
}

const LINE = { w: 300, h: 350 } as const;
/** From Lumiwick's hem at the upper left to Lumoth's paw, sagging. */
function kiteString(c: Ctx) {
  const along = () => {
    c.beginPath();
    c.moveTo(12, 10);
    c.bezierCurveTo(50, 190, 160, 320, 288, 338);
  };
  c.lineCap = "round";
  along();
  ink(c, 5.4, 0.85);
  along();
  c.lineWidth = pen(2.6);
  c.strokeStyle = css(STRING);
  c.stroke();
}

const BLANKET = { w: 420, h: 250 } as const,
  INK_DARK: RGB = hex("#2c1f52"),
  INK_EDGE: RGB = hex("#7a5fd0");
/** The edge of Inkpurr's own shadow, laid over somebody small. */
function shadowBlanket(c: Ctx) {
  c.save();
  c.filter = "blur(5px)";
  c.beginPath();
  c.moveTo(404, 236);
  c.bezierCurveTo(380, 90, 300, 26, 200, 30);
  c.bezierCurveTo(96, 34, 30, 120, 18, 236);
  c.quadraticCurveTo(70, 214, 116, 236);
  c.quadraticCurveTo(170, 212, 220, 236);
  c.quadraticCurveTo(280, 214, 330, 236);
  c.quadraticCurveTo(370, 222, 404, 236);
  c.closePath();
  const fall = c.createLinearGradient(0, 30, 0, 236);
  fall.addColorStop(0, css(INK_DARK, 0.5));
  fall.addColorStop(1, css(INK_DARK, 0.82));
  c.fillStyle = fall;
  c.fill();
  c.lineWidth = pen(3);
  c.strokeStyle = css(INK_EDGE, 0.7);
  c.stroke();
  c.restore();
}

export const LANDING_SET = {
  id: "landing",
  pictures: {
    // All soft light: less of the pixels shows the same.
    "landing-roof": { ...FRAME, scale: 0.4, paint: roofLight },
    "landing-cloud": { ...CLOUD_BOX, paint: cloud },
    "landing-puddle": { ...PUDDLE, paint: puddle },
    "landing-spotlight": { ...BEAM, scale: 0.6, paint: spotlight },
    "shadow-blanket": { ...BLANKET, paint: shadowBlanket },
    "landing-string": { ...LINE, paint: kiteString },
  },
} satisfies ScenerySet;
