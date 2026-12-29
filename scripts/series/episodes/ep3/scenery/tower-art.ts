/** The tower's street side, flat and in cm: forty floors of wet brick, its
 *  stairwell a paler strip with one small window a floor. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Pen } from "../../ep2/kitchen/materials";
import { painted } from "../../ep2/kitchen/surfaces";
import { wetBricks } from "../roof/walls";
import { FLOORS } from "../plan/moments";

export const FLOOR = 300;
export const TOWER = { wide: 1840, high: FLOORS * FLOOR + 110 } as const;
/** The stairwell, across the wall, and its windows above each floor. */
const STAIRWELL = { x: 1010, wide: 300 } as const;
export const STAIR_WINDOW = { wide: 124, tall: 176, foot: 76 } as const;
export const STAIR_WINDOW_X =
  STAIRWELL.x + (STAIRWELL.wide - STAIR_WINDOW.wide) / 2;
/** Homes' windows, across the wall. */
const HOMES = [110, 400, 690, 1440],
  HOME = { wide: 196, tall: 164, foot: 86 } as const;
const DENSE = 0.62;
/** So many floors stand between two bands of stone. */
const FLOORS_A_BAND = 5;

const INK = "#1a1026";
/** From the wall's top, where a floor's foot is. */
const footOf = (floor: number) => TOWER.high - floor * FLOOR;

function glass(c: Pen, x: number, y: number, w: number, h: number) {
  const g = c.createLinearGradient(x, y, x + w * 0.5, y + h);
  g.addColorStop(0, "#3b3f6c");
  g.addColorStop(0.5, "#1d1e3e");
  g.addColorStop(1, "#15142c");
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
function sill(c: Pen, x: number, y: number, w: number) {
  c.fillStyle = "rgba(14,8,26,.5)";
  c.fillRect(x - 6, y + 14, w + 12, 16);
  c.fillStyle = "#8d86a8";
  c.fillRect(x - 10, y, w + 20, 14);
  c.fillStyle = "#c3bdd8";
  c.fillRect(x - 10, y, w + 20, 4);
}
function framed(c: Pen, x: number, y: number, w: number, h: number) {
  c.strokeStyle = INK;
  c.lineWidth = 16;
  c.strokeRect(x, y, w, h);
  c.strokeStyle = "#6f6a8c";
  c.lineWidth = 9;
  c.strokeRect(x, y, w, h);
}
type Rng = () => number;
function home(c: Pen, x: number, floor: number, r: Rng) {
  const { wide, tall, foot } = HOME,
    y = footOf(floor) - foot - tall,
    lit = r() < 0.13;
  c.fillStyle = "rgba(14,8,26,.45)";
  c.fillRect(x - 14, y - 14, wide + 28, 20);
  glass(c, x, y, wide, tall);
  if (lit) {
    c.fillStyle = r() < 0.6 ? "rgba(214,146,92,.5)" : "rgba(110,132,206,.5)";
    c.fillRect(x, y, wide, tall);
  }
  // Curtains, drawn or half drawn, or a blind.
  const cloth = ["#6d5a86", "#81607c", "#565b88"][Math.floor(r() * 3)],
    drawn = 0.14 + r() * 0.3;
  c.globalAlpha = lit ? 0.75 : 0.55;
  c.fillStyle = cloth;
  if (r() < 0.3) c.fillRect(x, y, wide, tall * (0.3 + r() * 0.5));
  else
    for (const side of [0, 1])
      c.fillRect(x + side * wide * (1 - drawn), y, wide * drawn, tall);
  c.globalAlpha = 1;
  framed(c, x, y, wide, tall);
  c.fillStyle = "#6f6a8c";
  c.fillRect(x + wide / 2 - 4, y, 8, tall);
  sill(c, x, y + tall, wide);
  if (r() < 0.24) airBox(c, x + 26, y + tall - 74);
}
/** An air conditioner in a window's foot. */
function airBox(c: Pen, x: number, y: number) {
  c.fillStyle = INK;
  c.fillRect(x - 5, y - 5, 130, 90);
  c.fillStyle = "#9a94b2";
  c.fillRect(x, y, 120, 80);
  c.fillStyle = "#c6c1d8";
  c.fillRect(x, y, 120, 8);
  c.fillStyle = "#4a4664";
  for (let i = 0; i < 5; i++) c.fillRect(x + 12, y + 20 + i * 11, 96, 5);
}
function stairwell(c: Pen) {
  const { x, wide } = STAIRWELL;
  // It stands out a little: a shade falls beside it.
  c.fillStyle = "rgba(12,6,24,.42)";
  c.fillRect(x + wide, 0, 34, TOWER.high);
  const g = c.createLinearGradient(x, 0, x + wide, 0);
  g.addColorStop(0, "#8a7799");
  g.addColorStop(0.12, "#74658a");
  g.addColorStop(1, "#5b5078");
  c.fillStyle = g;
  c.fillRect(x, 0, wide, TOWER.high);
  c.fillStyle = INK;
  for (const at of [x - 4, x + wide - 4]) c.fillRect(at, 0, 8, TOWER.high);
  const { wide: w, tall, foot } = STAIR_WINDOW;
  for (let floor = 1; floor < FLOORS; floor++) {
    const y = footOf(floor) - foot - tall;
    c.fillStyle = "rgba(26,16,44,.5)";
    c.fillRect(x + 6, footOf(floor) - 3, wide - 12, 5);
    glass(c, STAIR_WINDOW_X, y, w, tall);
    framed(c, STAIR_WINDOW_X, y, w, tall);
    sill(c, STAIR_WINDOW_X, y + tall, w);
    // Rain has run down from each sill.
    const run = c.createLinearGradient(0, y + tall + 14, 0, y + tall + 90);
    run.addColorStop(0, "rgba(26,16,44,.4)");
    run.addColorStop(1, "rgba(26,16,44,0)");
    c.fillStyle = run;
    for (const at of [0, w - 12])
      c.fillRect(STAIR_WINDOW_X + at, y + tall + 14, 12, 76);
  }
}
function drainPipe(c: Pen, x: number) {
  c.fillStyle = "rgba(12,6,24,.4)";
  c.fillRect(x + 14, 0, 22, TOWER.high);
  const g = c.createLinearGradient(x, 0, x + 24, 0);
  g.addColorStop(0, "#a8a2c0");
  g.addColorStop(0.4, "#6f698a");
  g.addColorStop(1, "#3f3a58");
  c.fillStyle = g;
  c.fillRect(x, 0, 24, TOWER.high);
  c.fillStyle = "#4a4566";
  for (let y = FLOOR / 2; y < TOWER.high; y += FLOOR)
    c.fillRect(x - 6, y, 36, 14);
}
/** The way in, under the stairwell: two steps, a lit door, a small roof. */
function wayIn(c: Pen) {
  const x = STAIRWELL.x + 40,
    w = STAIRWELL.wide - 80,
    y = TOWER.high;
  c.fillStyle = INK;
  c.fillRect(x - 12, y - 258, w + 24, 258);
  const g = c.createLinearGradient(0, y - 246, 0, y);
  g.addColorStop(0, "#d99a62");
  g.addColorStop(1, "#7c4a4e");
  c.fillStyle = g;
  c.fillRect(x, y - 246, w, 216);
  c.fillStyle = "#3a2c44";
  c.fillRect(x + w / 2 - 5, y - 246, 10, 216);
  for (const at of [x, x + w - 14]) c.fillRect(at, y - 246, 14, 216);
  c.fillRect(x, y - 150, w, 10);
  for (const [k, tone] of ["#6b6484", "#857e9e"].entries()) {
    c.fillStyle = tone;
    c.fillRect(x - 30 + k * 12, y - 16 * (k + 1), w + 60 - k * 24, 16);
  }
  c.fillStyle = INK;
  c.fillRect(x - 60, y - 296, w + 120, 40);
  c.fillStyle = "#7d4a68";
  c.fillRect(x - 54, y - 290, w + 108, 26);
  c.fillStyle = "#b07a98";
  c.fillRect(x - 54, y - 290, w + 108, 6);
}

export const paintTower = () =>
  painted(TOWER.wide, TOWER.high, DENSE, (c) => {
    const r = rng(4107),
      band = FLOOR * FLOORS_A_BAND;
    // Two pieces of wall by turns: a band of stone lies on every seam.
    const pieces = [51, 52].map((seed) =>
      painted(TOWER.wide, band, DENSE, (p) =>
        wetBricks(p, { x: 0, y: 0, w: TOWER.wide, h: band }, seed),
      ),
    );
    for (let i = 0; i * band < TOWER.high; i++)
      c.drawImage(
        pieces[i % 2],
        ...([0, TOWER.high - (i + 1) * band, TOWER.wide, band] as const),
      );
    for (let floor = 1; floor < FLOORS; floor++)
      for (const x of HOMES) home(c, x, floor, r);
    for (let up = band; up < TOWER.high; up += band) {
      const y = TOWER.high - up;
      c.fillStyle = "rgba(12,6,24,.45)";
      c.fillRect(0, y + 14, TOWER.wide, 20);
      c.fillStyle = "#7a7296";
      c.fillRect(0, y - 14, TOWER.wide, 28);
      c.fillStyle = "#b4adcc";
      c.fillRect(0, y - 14, TOWER.wide, 6);
    }
    drainPipe(c, 940);
    stairwell(c);
    wayIn(c);
    // The parapet's cap.
    c.fillStyle = "#8d88a6";
    c.fillRect(0, 0, TOWER.wide, 34);
  });
