/**
 * Pillarfoot's well at dusk (chapter 1: who goes and who stays): the sun
 * down in the west, at the end of the road, the well brimming, and salt
 * water run over its rim and away down the road toward it, shining. One
 * picture, `dusk-well`, painted by day and then washed in the evening.
 */
import { FRAME, HORIZON, ROAD_BOTTOM, ROAD_TOP } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { hillRow, hillsOf, plain, road, tufts, verge } from "./vale-ground";
import { farPlain, farRange, mesa } from "./vale-land";
import {
  bush,
  cottage,
  pineShade,
  pineTree,
  rock,
  roundTree,
  roundTreeShade,
  signpost,
  well,
} from "./vale-props";
import { horizonBank, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
const RT = H * ROAD_TOP,
  RB = H * ROAD_BOTTOM;
const SUN: RGB = [255, 190, 104];
/** Where the sun goes down: half behind the far hills. */
const SET = { x: W * 0.225, y: HY - 172 } as const;
/** The well stands behind the road, east of where they say goodbye. */
const WELL = { x: W * 0.665, y: RT - 4, s: 210 } as const;

function sky(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY + 20);
  g.addColorStop(0, css([112, 118, 170]));
  g.addColorStop(0.4, css([196, 160, 178]));
  g.addColorStop(0.75, css([250, 186, 130]));
  g.addColorStop(1, css([255, 212, 140]));
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY + 40);
  bloom(c, SET.x, SET.y, W * 0.4, H * 0.55, SUN, 0.75);
}

/** The sun, half set behind the hills at the road's west end. */
function sun(c: Ctx) {
  const { x, y } = SET;
  bloom(c, x, y, 210, 190, [255, 232, 170], 0.8);
  c.beginPath();
  c.arc(x, y, 62, 0, Math.PI * 2);
  c.fillStyle = css([255, 244, 206]);
  c.fill();
}

/**
 * Where the water runs: from the well's foot along the road's far side, and
 * west, behind the feet of whoever stands on the road (WELL_BACKDROPS).
 */
const streamAt = (x: number) => {
  const t = clamp01((WELL.x + 40 - x) / (W * 0.62));
  const y = RT + 12 + Math.min(1, t * 5) * (RB - RT) * 0.16;
  const wave = Math.sin(x / 190) * 7 + (fbm(x / 130, 2, 44, 3) - 0.5) * 16;
  return { y: y + wave, half: 16 + fbm(x / 90, 5, 45, 3) * 18 - t * 5 };
};

/** The trail of sea water, holding the evening's sky, foam at its edges. */
function stream(c: Ctx) {
  const x1 = WELL.x + 60;
  const outline = () => {
    c.beginPath();
    c.moveTo(-10, streamAt(0).y);
    for (let x = 0; x <= x1; x += 8) {
      const { y, half } = streamAt(x);
      c.lineTo(x, y - half * 0.62);
    }
    c.quadraticCurveTo(x1 + 60, RT + 10, x1 + 10, RT + 26);
    for (let x = x1; x >= 0; x -= 8) {
      const { y, half } = streamAt(x);
      c.lineTo(x, y + half * 0.7);
    }
    c.closePath();
  };
  outline();
  grain(c, { x: 0, y: RT - 20, w: x1 + 80, h: RB - RT + 40 }, 1.5, (x, y) => {
    const { y: mid, half } = streamAt(x);
    const v = (y - mid) / half;
    let col = mix([96, 168, 190], [160, 214, 224], clamp01(0.5 - v * 0.5));
    // The low sun lies along it, brightest toward the west.
    const shine = fbm(x / 60, y / 3.2, 46, 3);
    const toWest = clamp01(1.25 - x / (W * 0.7));
    col = mix(col, [255, 226, 168], clamp01((shine - 0.5) * 6) * 0.75 * toWest);
    const foam = clamp01(
      (Math.abs(v) - 0.42 + (fbm(x / 22, y / 5, 47, 3) - 0.5) * 0.5) * 6,
    );
    col = mix(col, [250, 246, 236], foam * 0.85);
    return [...col, 255];
  });
  outline();
  ink(c, 1.6, 0.4);
}

/** The well's overflow: down its stones, round its foot. */
function brim(c: Ctx) {
  const { x, y, s } = WELL;
  const r = rng(18);
  for (let i = 0; i < 9; i++) {
    const px = x - s * 0.44 + i * s * 0.105 + r() * 6,
      top = y - s * 0.44,
      long = s * (0.2 + r() * 0.24);
    c.beginPath();
    c.moveTo(px - 6, top);
    c.quadraticCurveTo(px - 9, top + long * 0.6, px, top + long);
    c.quadraticCurveTo(px + 9, top + long * 0.6, px + 7, top);
    c.closePath();
    c.fillStyle = css([150, 200, 208], 0.85);
    c.fill();
    ink(c, 1.4, 0.4);
  }
  c.beginPath();
  c.ellipse(x - s * 0.1, y + 5, s * 0.82, s * 0.1, 0, 0, Math.PI * 2);
  c.fillStyle = css([112, 168, 184], 0.95);
  c.fill();
  ink(c, 1.4, 0.4);
}

function dusk(c: Ctx) {
  sky(c);
  wisps(c);
  sun(c);
  horizonBank(c);
  farRange(c);
  mesa(c, W * 0.72, W + 80, HY - 205, 8);
  farPlain(c);
  hillRow(c, HY + 36, hillsOf(7, 4, 52), H, 4, 0.4, 6);
  for (const [k, s, seed] of [
    [0.775, 62, 1],
    [0.812, 54, 2],
    [0.846, 66, 3],
  ] as const)
    cottage(c, W * k, HY + 84, s, seed, 0.18);
  hillRow(c, HY + 90, hillsOf(6, 6, 44), H, 6, 0.24, 8);
  plain(c, HY + 122);
  tufts(c, HY + 124, RT, 800, 3, 12, 0.1);
  road(c);
  for (const [k, h, seed] of [
    [0.075, 300, 11],
    [0.235, 240, 14],
  ] as const) {
    pineShade(c, W * k, RT - 6, h);
    pineTree(c, W * k, RT - 6, h, seed);
  }
  signpost(c, W * 0.29, RT - 2, 150);
  bush(c, W * 0.31, RT - 8, 24, 31);
  roundTreeShade(c, W * 0.76, RT - 16, 330);
  roundTree(c, W * 0.76, RT - 16, 330, 4);
  well(c, WELL.x, WELL.y, WELL.s);
  brim(c);
  stream(c);
  rock(c, W * 0.86, RT + 2, 28, 21);
  tufts(c, RT - 12, RT + 6, 240, 9, 16);
  tufts(c, RB - 4, RB + 30, 800, 10, 22);
  tufts(c, RB + 20, H + 10, 900, 11, 34);
  verge(c);
  evening(c);
}

/** The light going: everything on the ground warm and deeper. */
function evening(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "multiply";
  const top = H * 0.24;
  const g = c.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, css([255, 255, 255]));
  g.addColorStop(0.28, css([255, 214, 184]));
  g.addColorStop(0.55, css([244, 190, 164]));
  g.addColorStop(1, css([176, 124, 146]));
  c.fillStyle = g;
  c.fillRect(0, top, W, H - top);
  c.restore();
  bloom(c, SET.x, HY + 20, W * 0.34, H * 0.3, tone(SUN, 0.1), 0.42);
}

export const DUSK_WELL_SET = {
  id: "dusk-well",
  pictures: {
    "dusk-well": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: dusk },
  },
} satisfies ScenerySet;
