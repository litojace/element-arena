/**
 * The Spire, a long way off (chapter 1: Coach Cocoa points at "that tower
 * over there"), from the camp's other side: hazy hills, and over them one
 * tapered violet tower on its rock, a stair winding up it, a lit window at
 * each bend, a flag. The world map's landmark (story/world/spire-landmark.ts)
 * in the Vale's own light. One picture, `spire-view`.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hazed,
  hex,
  ink,
  pen,
  rng,
  tone,
  type Ctx,
} from "./brush";
import { ropes } from "./camp-props";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { roundLight } from "./stonework";
import { hillRow, hillsOf, plain, tufts, verge } from "./vale-ground";
import { farPlain, farRange, mesa } from "./vale-land";
import { bush, pebble, pineTree, rock } from "./vale-props";
import { horizonBank, skyDome, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** The Spire's violet: its tokens' (--mode-spire, --mode-spire-deep). */
const VIOLET = hex("#a98bf0"),
  DEEP = hex("#5b3fa0");
const TOWER = { x: W * 0.63, foot: HY - 16, top: HY - 372, r0: 74, r1: 26 };
const AIR = 0.32;

const halfAt = (y: number) =>
  TOWER.r1 +
  ((y - TOWER.top) / (TOWER.foot - TOWER.top)) ** 1.25 * (TOWER.r0 - TOWER.r1);

function tower(c: Ctx) {
  const { x, foot, top } = TOWER;
  bloom(c, x, foot - 190, 260, 300, VIOLET, 0.24);
  // The rock it grew out of.
  c.beginPath();
  c.moveTo(x - 190, foot + 26);
  for (let k = 0; k <= 20; k++) {
    const u = k / 20;
    const up = Math.sin(u * Math.PI) ** 0.8 * 54;
    c.lineTo(x - 180 + u * 360, foot + 12 - up + (hash01(k, 7) - 0.5) * 26);
  }
  c.lineTo(x + 190, foot + 26);
  c.closePath();
  grain(c, { x: x - 200, y: foot - 70, w: 400, h: 110 }, 1.5, (tx, ty) => [
    ...hazed(
      tone(
        DEEP,
        0.12 - (tx - x) / 500 + (fbm(tx / 16, ty / 22, 8, 3) - 0.5) * 0.7,
      ),
      AIR + clamp01((ty - foot + 20) / 50) * 0.4,
      VALE.haze,
    ),
    255,
  ]);
  const body = () => {
    c.beginPath();
    for (let y = foot; y >= top; y -= 6) c.lineTo(x - halfAt(y), y);
    for (let y = top; y <= foot; y += 6) c.lineTo(x + halfAt(y), y);
    c.closePath();
  };
  body();
  grain(c, { x: x - 90, y: top, w: 180, h: foot - top }, 1.3, (tx, ty) => {
    const u = (tx - x) / halfAt(ty);
    let col = tone(VIOLET, roundLight(u) * 0.95 + 0.04);
    const row = Math.floor(ty / 13);
    const seam =
      ((ty % 13) + 13) % 13 < 1.6 ||
      (((tx + (row % 2) * 13) % 26) + 26) % 26 < 1.4;
    if (seam) col = tone(col, -0.16);
    col = tone(col, (hash01(Math.floor(tx / 26), row) - 0.5) * 0.12);
    return [...hazed(col, AIR, VALE.haze), 255];
  });
  body();
  ink(c, 2.2, 0.6);
  stair(c);
  // Its cap and flag.
  c.beginPath();
  c.moveTo(x - 38, top + 4);
  c.lineTo(x, top - 62);
  c.lineTo(x + 38, top + 4);
  c.closePath();
  c.fillStyle = css(hazed(DEEP, AIR * 0.8, VALE.haze));
  c.fill();
  ink(c, 2.2, 0.65);
  c.beginPath();
  c.moveTo(x, top - 60);
  c.lineTo(x, top - 106);
  ink(c, 2, 0.75);
  c.beginPath();
  c.moveTo(x, top - 106);
  c.quadraticCurveTo(x + 22, top - 103, x + 42, top - 92);
  c.quadraticCurveTo(x + 22, top - 88, x, top - 80);
  c.closePath();
  c.fillStyle = css(hazed([255, 214, 91], 0.12, VALE.haze));
  c.fill();
  ink(c, 1.5, 0.6);
}

/** The stair: runs that climb across it and turn, a window at each bend. */
function stair(c: Ctx) {
  const { x, foot, top } = TOWER;
  const bends = 7;
  const at = (i: number): [number, number] => {
    const y = foot - 14 - ((foot - top - 40) * i) / bends;
    return [x + (i % 2 ? 1 : -1) * halfAt(y) * 0.9, y];
  };
  const path = () => {
    c.beginPath();
    for (let i = 0; i <= bends; i++) c.lineTo(...at(i));
  };
  path();
  ink(c, 11, 0.55);
  path();
  c.lineWidth = pen(6.5);
  c.strokeStyle = css(hazed([246, 236, 216], AIR * 0.7, VALE.haze));
  c.stroke();
  for (let i = 1; i < bends; i++) {
    const [, y] = at(i);
    const wx = x - (i % 2 ? 1 : -1) * halfAt(y) * 0.3;
    bloom(c, wx, y - 8, 20, 22, [255, 226, 150], 0.55);
    c.beginPath();
    c.moveTo(wx - 5.5, y);
    c.lineTo(wx - 5.5, y - 11);
    c.arc(wx, y - 11, 5.5, Math.PI, 0);
    c.lineTo(wx + 5.5, y);
    c.closePath();
    c.fillStyle = css([255, 236, 178]);
    c.fill();
    ink(c, 1.4, 0.65);
  }
}

function view(c: Ctx) {
  skyDome(c);
  wisps(c);
  horizonBank(c);
  farRange(c);
  mesa(c, -80, W * 0.3, HY - 150, 23, 0.3);
  mesa(c, W * 0.8, W + 90, HY - 175, 25, 0.3);
  tower(c);
  farPlain(c);
  hillRow(c, HY + 44, hillsOf(7, 52, 44), H, 52, 0.36, 7);
  for (const [i, k] of [0.12, 0.15, 0.2, 0.3, 0.74, 0.79, 0.86].entries())
    pineTree(c, W * k, HY + 46, 50 + (i % 3) * 16, 40 + i, 0.36);
  hillRow(c, HY + 104, hillsOf(5, 57, 36), H, 57, 0.16, 9);
  plain(c, HY + 122, true);
  tufts(c, HY + 124, H * 0.76, 700, 53, 14, 0.06);
  for (const [k, y, s, seed] of [
    [0.24, HY + 150, 26, 61],
    [0.72, HY + 144, 22, 62],
    [0.83, HY + 176, 32, 63],
  ] as const)
    bush(c, W * k, y, s, seed, 0.06);
  // The camp's own rope goes on behind them: it is the same field.
  ropes(c, W * 0.1, W * 0.93, H * 0.775, 92, 16, 90);
  const r = rng(66);
  for (let i = 0; i < 50; i++)
    pebble(
      c,
      W * (0.16 + r() * 0.68),
      H * (0.8 + r() * 0.18),
      2 + r() * 5,
      500 + i,
    );
  rock(c, W * 0.25, H * 0.88, 26, 67);
  rock(c, W * 0.77, H * 0.9, 30, 68);
  tufts(c, H * 0.95, H + 14, 700, 54, 32);
  verge(c);
}

export const SPIRE_VIEW_SET = {
  id: "spire-view",
  pictures: {
    "spire-view": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: view },
  },
} satisfies ScenerySet;
