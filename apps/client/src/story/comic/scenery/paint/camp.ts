/**
 * The Gladiators' Camp (chapter 1, panel 8a; the trail's stage 4): the
 * practice ring's packed sand and rope, striped tents either side, and
 * behind them the mouth of Echo Canyon, a dark cleft between two red
 * cliffs. `camp-far` (sky, cliffs, canyon), `camp-mid` (the camp) and
 * `camp-dummy`, the straw dummy on its own so a panel can wobble it.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  clamp01,
  fbm,
  grain,
  ink,
  mix,
  rng,
  tone,
  valueNoise,
  type Ctx,
} from "./brush";
import {
  DUMMY_SIZE,
  barrel,
  dummy,
  ropes,
  swordRack,
  tent,
} from "./camp-props";
import { WHISTLE_SIZE, whistle } from "./camp-whistle";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { hillRow, hillsOf, plain, tufts, verge } from "./vale-ground";
import { farPlain, farRange, mesa } from "./vale-land";
import { bush, pebble, pineTree, rock } from "./vale-props";
import { horizonBank, skyDome, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/**
 * Echo Canyon behind its mouth: walls coming in from the right and the left
 * by turns, each farther one lower and paler, so the way winds in and is
 * lost in the haze. Their feet cross, and the floor runs out between them.
 */
function canyon(c: Ctx) {
  mesa(c, W * 0.4, W * 0.7, HY - 205, 21, 0.62);
  mesa(c, W * 0.536, W * 0.74, HY - 232, 33, 0.46);
  mesa(c, W * 0.36, W * 0.547, HY - 262, 29, 0.24);
}

/**
 * The canyon's dry stream bed: sand washed out from between its walls,
 * fanning over the plain and lost in its grass, with no edge of its own.
 */
function wash(c: Ctx) {
  const area = { x: W * 0.45, y: HY - 8, w: W * 0.18, h: 76 };
  c.beginPath();
  c.rect(area.x, area.y, area.w, area.h);
  grain(c, area, 1.5, (x, y) => {
    const t = (y - area.y) / area.h;
    const mid = W * 0.5385 - 34 * t;
    const half = 12 + 190 * t ** 1.3;
    const ragged = (fbm(x / 46, y / 7, 51, 3) - 0.5) * 0.7;
    const inside = clamp01((1 - Math.abs(x - mid) / half + ragged) * 1.8);
    const sand = tone(VALE.roadLit, (fbm(x / 60, y / 8, 52, 3) - 0.5) * 0.24);
    return [
      ...mix(sand, VALE.haze, 0.34),
      255 * 0.72 * inside * clamp01((1 - t) * 1.6),
    ];
  });
}

function far(c: Ctx) {
  skyDome(c);
  wisps(c);
  horizonBank(c);
  farRange(c);
  canyon(c);
  // Echo Canyon's two cliffs, near and tall, leaving a mouth between them.
  mesa(c, W * 0.1, W * 0.53, HY - 330, 12, 0.1);
  mesa(c, W * 0.555, W * 0.96, HY - 300, 17, 0.12);
  farPlain(c);
  wash(c);
}

/** The ring: an oval of packed sand, raked and scuffed. */
function ring(c: Ctx) {
  const cx = W * 0.5,
    cy = H * 0.855,
    rx = W * 0.27,
    ry = H * 0.125;
  const oval = (k = 1) => {
    c.beginPath();
    for (let a = 0; a < Math.PI * 2; a += 0.04) {
      const wob =
        1 + (fbm(Math.cos(a) * 2 + 3, Math.sin(a) * 2 + 3, 6, 2) - 0.5) * 0.12;
      c.lineTo(
        cx + Math.cos(a) * rx * k * wob,
        cy + Math.sin(a) * ry * k * wob,
      );
    }
    c.closePath();
  };
  oval();
  grain(
    c,
    { x: cx - rx * 1.1, y: cy - ry * 1.1, w: rx * 2.2, h: ry * 2.2 },
    1.5,
    (x, y) => {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      let col = mix(VALE.road, VALE.roadLit, clamp01(1.1 - d));
      // Raked in rings, then scuffed by feet.
      col = tone(col, Math.sin(d * 58 + fbm(x / 80, y / 20, 3, 2) * 4) * 0.045);
      col = tone(col, (fbm(x / 50, y / 11, 8, 3) - 0.5) * 0.34);
      col = tone(col, (valueNoise(x / 1.7, y / 1.7, 9) - 0.5) * 0.2);
      col = tone(col, -clamp01(d - 0.86) * 1.6);
      return [...col, 255];
    },
  );
  oval();
  ink(c, 1.6, 0.3);
  const r = rng(44);
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2,
      k = Math.sqrt(r()) * 0.92;
    pebble(
      c,
      cx + Math.cos(a) * rx * k,
      cy + Math.sin(a) * ry * k,
      2 + r() * 3,
      500 + i,
    );
  }
}

function mid(c: Ctx) {
  hillRow(c, HY + 52, hillsOf(6, 24, 34), H, 24, 0.3, 7);
  for (const [k, h, seed] of [
    [0.13, 84, 1],
    [0.165, 70, 2],
    [0.86, 88, 3],
    [0.9, 74, 4],
  ] as const)
    pineTree(c, W * k, HY + 46, h, seed, 0.3);
  plain(c, HY + 66, true);
  // The camp's back row, small and paler.
  tent(c, W * 0.42, HY + 96, 170, 5, VALE.rockMid, 0.2);
  tent(c, W * 0.585, HY + 92, 160, 6, [94, 112, 156], 0.22);
  tufts(c, HY + 70, H * 0.72, 700, 43, 13, 0.06);
  for (const [k, y, s, seed] of [
    [0.4, HY + 104, 16, 81],
    [0.605, HY + 108, 18, 82],
  ] as const)
    bush(c, W * k, y, s, seed, 0.12);
  tufts(c, H * 0.89, H * 0.92, 420, 45, 20);
  ring(c);
  // Its end posts stand clear of the near tents' canvas.
  ropes(c, W * 0.29, W * 0.728, H * 0.765, 92, 9, 90);
  // The near tents, one each side of the ring.
  tent(c, W * 0.215, H * 0.83, 440, 7, VALE.rockMid);
  tent(c, W * 0.795, H * 0.82, 410, 8, [78, 95, 136]);
  swordRack(c, W * 0.752, H * 0.862, 116);
  // By the tent's wall, clear of its door and of its ropes' pegs.
  barrel(c, W * 0.165, H * 0.85, 82, 9);
  barrel(c, W * 0.184, H * 0.868, 74, 10);
  rock(c, W * 0.735, H * 0.9, 24, 65);
  tufts(c, H * 0.965, H + 14, 700, 47, 32);
  verge(c);
}

export const CAMP_SET = {
  id: "camp",
  pictures: {
    "camp-far": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: far },
    "camp-mid": { w: W, h: H, scale: DEN_SCALE, paint: mid },
    "camp-dummy": { ...DUMMY_SIZE, scale: DEN_SCALE, paint: dummy },
    "camp-whistle": { ...WHISTLE_SIZE, scale: DEN_SCALE, paint: whistle },
  },
} satisfies ScenerySet;
