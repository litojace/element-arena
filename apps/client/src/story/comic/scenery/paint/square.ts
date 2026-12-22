/**
 * Pillarfoot's square in the morning (chapter 1, panel 15): six stone
 * houses round a paved square, doors open, the Coliseum close behind with
 * its great gate open. `square-far` (sky, mesas, the Coliseum),
 * `square-mid` (the square), `square-pillar` (the Humming Pillar, cracked
 * and mended with amber, on its own so it can shiver when it is bonked)
 * and `square-door` (the doorframe the panel looks out of).
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  coliseum,
  coliseumParts,
} from "../../../world/trail/paint/props/coliseum";
import {
  bloom,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  tone,
  type Ctx,
} from "./brush";
import { barrel, timber } from "./camp-props";
import { house, type House } from "./houses";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { masonryAt, roundLight } from "./stonework";
import { hillRow, hillsOf, plain, tufts, verge } from "./vale-ground";
import { farPlain, farRange, mesa } from "./vale-land";
import { bush, pebble, roundTree, roundTreeShade } from "./vale-props";
import { horizonBank, skyDome, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

function far(c: Ctx) {
  skyDome(c);
  wisps(c);
  horizonBank(c);
  farRange(c);
  mesa(c, -80, W * 0.3, HY - 200, 5, 0.2);
  mesa(c, W * 0.74, W + 60, HY - 220, 9, 0.2);
  farPlain(c);
  coliseum(c, { ...COLISEUM_AT, seed: 1, haze: 0.16, flip: false });
  openGate(c);
}

const COLISEUM_AT = { x: W * 0.565, y: HY + 14, k: 1.35 } as const;

/**
 * The great gate standing open (it is drawn shut everywhere else): its
 * arch full of the sunlit sand inside, a leaf folded back on each jamb.
 */
function openGate(c: Ctx) {
  const { x, y, k } = COLISEUM_AT;
  const g = coliseumParts(x, y, k);
  const [gx, foot] = g.gateFoot;
  const half = g.gateHalf * 0.96,
    high = g.wallH(g.gateT) * 0.85;
  const arch = () => {
    c.beginPath();
    c.moveTo(gx - half, foot);
    c.lineTo(gx - half, foot - high + half);
    c.arc(gx, foot - high + half, half, Math.PI, 0);
    c.lineTo(gx + half, foot);
    c.closePath();
  };
  c.save();
  arch();
  c.clip();
  const inside = c.createLinearGradient(0, foot - high, 0, foot);
  inside.addColorStop(0, css([92, 66, 52]));
  inside.addColorStop(0.55, css(VALE.stoneShade));
  inside.addColorStop(0.62, css(VALE.roadLit));
  inside.addColorStop(1, css(VALE.road));
  c.fillStyle = inside;
  c.fillRect(gx - half, foot - high, half * 2, high);
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(gx + d * half, foot - high);
    c.lineTo(gx + d * half * 0.58, foot - high * 0.9);
    c.lineTo(gx + d * half * 0.58, foot - high * 0.07);
    c.lineTo(gx + d * half, foot);
    c.closePath();
    c.fillStyle = css(d < 0 ? VALE.woodShade : VALE.wood);
    c.fill();
    ink(c, 1.6, 0.8);
  }
  c.restore();
  arch();
  ink(c, 2, 0.85);
}

/** Six houses: three a side, the nearest at the frame's sides. */
const HOUSES: readonly House[] = [
  {
    x: 0.33,
    y: HY + 92,
    w: 250,
    h: 122,
    seed: 3,
    roof: VALE.rockMid,
    paint: [92, 128, 118],
    open: true,
    far: 0.16,
  },
  {
    x: 0.7,
    y: HY + 90,
    w: 240,
    h: 118,
    seed: 4,
    roof: VALE.rockShade,
    paint: [150, 92, 78],
    open: true,
    far: 0.16,
  },
  {
    x: 0.255,
    y: HY + 142,
    w: 330,
    h: 172,
    seed: 5,
    roof: VALE.rockShade,
    paint: [96, 116, 152],
    open: true,
    far: 0.07,
  },
  {
    x: 0.775,
    y: HY + 140,
    w: 330,
    h: 168,
    seed: 6,
    roof: VALE.rockMid,
    paint: [106, 128, 84],
    open: true,
    far: 0.07,
  },
  {
    x: 0.155,
    y: HY + 236,
    w: 470,
    h: 262,
    seed: 7,
    roof: VALE.rockMid,
    paint: [150, 92, 78],
    open: true,
  },
  {
    x: 0.88,
    y: HY + 232,
    w: 460,
    h: 256,
    seed: 8,
    roof: VALE.rockShade,
    paint: [92, 128, 118],
  },
].map((o) => ({ ...o, x: o.x * W })) as House[];

/** Cobbles, laid flat and worn, smaller toward the houses. */
function cobbles(c: Ctx) {
  const y0 = HY + 96;
  const side = (y: number, d: -1 | 1) => {
    const near = (y - y0) / (H - y0);
    return (
      W * 0.505 +
      d * (W * 0.16 + near * W * 0.3) +
      (fbm(y / 18, d, 4, 3) - 0.5) * 70
    );
  };
  c.beginPath();
  for (let y = y0; y <= H; y += 6) c.lineTo(side(y, -1), y);
  for (let y = H; y >= y0; y -= 6) c.lineTo(side(y, 1), y);
  c.closePath();
  grain(c, { x: 0, y: y0, w: W, h: H - y0 }, 1.5, (x, y) => {
    const depth = 90 / (y - HY + 30);
    let col = masonryAt(((x - W / 2) * depth) / 0.42, depth * 1100, {
      course: 26,
      block: 34,
      seed: 17,
      base: mix(VALE.stone, VALE.road, 0.4),
      moss: 0.22,
    });
    const sandy = clamp01((fbm(x / 170, y / 30, 19, 3) - 0.5) * 5);
    col = mix(col, VALE.road, sandy * 0.6 + clamp01(1 - (y - y0) / 40) * 0.5);
    return [...tone(col, 0.05), 255];
  });
}

function mid(c: Ctx) {
  hillRow(c, HY + 40, hillsOf(6, 34, 26), H, 34, 0.32, 7);
  plain(c, HY + 62);
  tufts(c, H * 0.89, H * 0.92, 420, 57, 20);
  cobbles(c);
  tufts(c, HY + 66, HY + 110, 300, 53, 11, 0.12);
  roundTreeShade(c, W * 0.8, HY + 100, 230);
  roundTree(c, W * 0.835, HY + 104, 230, 9);
  for (const o of HOUSES) house(c, o);
  for (const [k, y, s, seed] of [
    [0.215, HY + 240, 30, 71],
    [0.812, HY + 236, 28, 72],
    [0.385, HY + 100, 16, 73],
  ] as const)
    bush(c, W * k, y, s, seed);
  barrel(c, W * 0.232, HY + 258, 62, 9);
  const r = rng(83);
  for (let i = 0; i < 40; i++)
    pebble(
      c,
      W * (0.2 + r() * 0.6),
      H * (0.8 + r() * 0.19),
      2 + r() * 4,
      950 + i,
    );
  tufts(c, H * 0.955, H + 12, 260, 55, 24);
  c.save();
  // Flowers only at the sides: the square's middle is stone.
  c.beginPath();
  c.rect(0, 0, W * 0.16, H);
  c.rect(W * 0.86, 0, W * 0.2, H);
  c.clip();
  verge(c);
  c.restore();
}

const PILLAR = { w: 300, h: 760 } as const;

/** The Humming Pillar: one old round stone, a crack mended with amber. */
function pillar(c: Ctx) {
  const x = PILLAR.w / 2 - 14,
    y = PILLAR.h - 34,
    top = 46;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + 60, y, 108, 20, 0, 0, Math.PI * 2);
    g.fill();
  });
  const half = (ty: number) =>
    76 + ((ty - top) / (y - top)) * 16 + (fbm(ty / 60, 1, 6, 3) - 0.5) * 12;
  const body = () => {
    c.beginPath();
    c.moveTo(x - half(top) * 0.8, top + 10);
    c.quadraticCurveTo(x, top - 26, x + half(top) * 0.82, top + 14);
    for (let ty = top + 26; ty <= y; ty += 8) c.lineTo(x + half(ty), ty);
    c.quadraticCurveTo(x, y + 26, x - half(y), y);
    for (let ty = y; ty >= top + 26; ty -= 8) c.lineTo(x - half(ty), ty);
    c.closePath();
  };
  body();
  grain(c, { x: 0, y: 0, w: PILLAR.w, h: PILLAR.h }, 1.2, (tx, ty) => {
    const u = (tx - x) / half(ty);
    let col = tone(mix(VALE.stone, VALE.pebble, 0.35), roundLight(u) * 1.05);
    col = tone(col, (fbm(tx / 28, ty / 40, 4, 4) - 0.5) * 0.5);
    // Rings carved round it, one for each note.
    for (let k = 0; k < 7; k++) {
      const at = top + 90 + k * 34 + Math.sqrt(Math.max(0, 1 - u * u)) * 12;
      const d = ty - at;
      if (d > 0 && d < 6) col = tone(col, -0.38);
      else if (d >= 6 && d < 10) col = tone(col, 0.2);
    }
    if (ty > y - 90)
      col = mix(
        col,
        VALE.moss,
        clamp01((fbm(tx / 24, ty / 20, 9, 3) - 0.42) * 4) * 0.7,
      );
    return [...col, 255];
  });
  body();
  ink(c, 3, 0.85);
  // The crack, filled with amber.
  const crack: [number, number][] = [
    [x + 34, top + 4],
    [x + 18, top + 92],
    [x + 44, top + 178],
    [x + 12, top + 268],
    [x + 30, top + 352],
    [x + 2, top + 440],
    [x + 14, top + 500],
  ];
  const run = () => {
    c.beginPath();
    crack.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  };
  bloom(c, x + 24, top + 240, 60, 260, VALE.amber, 0.25);
  run();
  ink(c, 13, 0.85);
  run();
  c.lineWidth = pen(8);
  c.strokeStyle = css(VALE.amber);
  c.stroke();
  run();
  c.lineWidth = pen(2.4);
  c.strokeStyle = css([255, 244, 206]);
  c.stroke();
  // Grass at its foot.
  const r = rng(6);
  for (let i = 0; i < 46; i++) {
    const gx = x - 100 + r() * 204,
      len = 16 + r() * 26;
    c.beginPath();
    c.moveTo(gx - 3, y + 16);
    c.quadraticCurveTo(
      gx,
      y + 16 - len * 0.6,
      gx + (r() - 0.4) * 18,
      y + 16 - len,
    );
    c.quadraticCurveTo(gx + 3, y + 16 - len * 0.5, gx + 3, y + 16);
    c.closePath();
    c.fillStyle = css(
      tone(r() < 0.4 ? VALE.grassGreen : VALE.grass, (r() - 0.5) * 0.4),
    );
    c.fill();
  }
}

const DOOR = { w: 520, h: 900 } as const;

/** The doorframe we look out of: its west post and lintel's end, in shade. */
function doorframe(c: Ctx) {
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(DOOR.w - 20, 0);
  c.lineTo(DOOR.w - 34, 74);
  c.quadraticCurveTo(300, 84, 262, 220);
  c.lineTo(250, DOOR.h);
  c.lineTo(0, DOOR.h);
  c.closePath();
  c.save();
  c.clip();
  c.beginPath();
  c.rect(0, 0, DOOR.w, DOOR.h);
  grain(c, { x: 0, y: 0, w: DOOR.w, h: DOOR.h }, 1.5, (x, y) => [
    ...tone(
      masonryAt(x, y, {
        course: 92,
        block: 170,
        seed: 27,
        base: VALE.stoneShade,
      }),
      -0.44 + clamp01((x - 200) / 90) * 0.1,
    ),
    255,
  ]);
  c.restore();
  c.beginPath();
  c.moveTo(DOOR.w - 20, 0);
  c.lineTo(DOOR.w - 34, 74);
  c.quadraticCurveTo(300, 84, 262, 220);
  c.lineTo(250, DOOR.h);
  ink(c, 4, 0.9);
  timber(
    c,
    [
      [176, DOOR.h],
      [182, 150],
      [226, 150],
      [222, DOOR.h],
    ],
    77,
    [0, 1],
  );
}

export const SQUARE_SET = {
  id: "square",
  pictures: {
    "square-far": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: far },
    "square-mid": { w: W, h: H, scale: DEN_SCALE, paint: mid },
    "square-pillar": { ...PILLAR, scale: DEN_SCALE, paint: pillar },
    "square-door": { ...DOOR, scale: DEN_SCALE, paint: doorframe },
  },
} satisfies ScenerySet;
