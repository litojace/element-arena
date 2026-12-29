/**
 * Two ways the kitchen can look, for the lead to choose from. The room, its
 * sizes and what stands in it are the same in both.
 *   sweet: the game's own Sweet Kitchen (mint tiles, pink cupboards, marble)
 *   hearth: an old village bakery (limewash, oak, a brick oven, copper)
 */
import { fbm, rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import {
  boards,
  EDGE,
  grain,
  INK,
  limewash,
  marble,
  rivet,
  tiles,
  type Area,
  type Pen,
} from "./materials";

type Paint = (c: Pen, area: Area) => void;
export interface KitchenLook {
  floor: Paint;
  wall: Paint;
  ceiling: Paint;
  beam: Paint;
  /** One cupboard door, and the shelf's edge on top of the row. */
  cupboard: Paint;
  shelf: Paint;
  benchTop: Paint;
  benchSide: Paint;
  brickOven: boolean;
  wood: string;
  shade: string;
}

const outline = (c: Pen, { x, y, w, h }: Area, round = 0, wide = EDGE) => {
  c.strokeStyle = INK;
  c.lineWidth = wide;
  c.beginPath();
  c.roundRect(x, y, w, h, round);
  c.stroke();
};
/** Upright planks of one wood. */
function planks(
  c: Pen,
  area: Area,
  colors: readonly string[],
  wide: number,
  seed: number,
) {
  c.save();
  c.translate(area.x + area.w, area.y);
  c.rotate(Math.PI / 2);
  boards(
    c,
    { x: 0, y: 0, w: area.h, h: area.w },
    { colors, wide, long: 900, seed, worn: 0.25 },
  );
  c.restore();
}

/** Its top 6 cm are the slab's edge, then drawers. */
function drawers(
  c: Pen,
  area: Area,
  color: string,
  slab: string,
  seed: number,
) {
  const { x, y, w, h } = area,
    r = rng(seed);
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
  grain(c, area, 0.1, (px, py) => fbm(px / 40, py / 9, seed, 3));
  for (let dx = x + 4; dx < x + w - 20; dx += 55) {
    const at = { x: dx, y: y + 9, w: Math.min(51, x + w - dx - 4), h: h - 13 };
    c.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.12})`;
    c.fillRect(at.x, at.y, at.w, at.h);
    c.fillStyle = "rgba(255,255,255,.4)";
    c.fillRect(at.x, at.y, at.w, 1);
    c.fillStyle = "rgba(90,30,34,.24)";
    c.fillRect(at.x, at.y + at.h - 1.4, at.w, 1.4);
    outline(c, at, 1);
    knob(c, at.x + at.w / 2, at.y + at.h / 2, 2);
  }
  c.fillStyle = slab;
  c.fillRect(x, y, w, 6);
  c.fillStyle = "rgba(255,255,255,.6)";
  c.fillRect(x, y, w, 1.4);
  c.fillStyle = "rgba(60,24,20,.35)";
  c.fillRect(x, y + 6, w, 2.4);
  c.fillStyle = "rgba(40,16,14,.5)";
  c.fillRect(x, y + h - 2.6, w, 2.6);
  outline(c, { x, y, w, h: 6 });
}
function knob(c: Pen, x: number, y: number, r: number) {
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, 0, x, y, r);
  g.addColorStop(0, "#fff3c0");
  g.addColorStop(0.5, "#d6a548");
  g.addColorStop(1, "#8a5f24");
  c.fillStyle = "rgba(60,20,20,.35)";
  c.beginPath();
  c.arc(x + 0.8, y + 1.4, r * 1.1, 0, 7);
  c.fill();
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = EDGE * 0.6;
  c.stroke();
}
function shelfEdge(c: Pen, { x, y, w, h }: Area, color: string) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
  c.fillStyle = "rgba(255,246,220,.5)";
  c.fillRect(x, y, w, 1.4);
  c.fillStyle = "rgba(60,24,14,.3)";
  c.fillRect(x, y + h - 1.6, w, 1.6);
  outline(c, { x, y, w, h });
}

const sweet: KitchenLook = {
  floor: (c, area) =>
    boards(c, area, {
      ...{ colors: ["#d9ac79", "#cf9f6c", "#e0b684", "#d4a672"], wide: 24 },
      ...{ long: 240, seed: 31, worn: 0.35 },
    }),
  wall(c, area) {
    const { x, y, w, h } = area,
      ledge = y + h - 270;
    limewash(c, { x, y, w, h: ledge - y }, "#f6e3d3", 12);
    tiles(
      c,
      { x, y: ledge, w, h: 270 },
      {
        ...{
          colors: ["#bfe6da", "#b6e1d4", "#c7ebe0", "#b0dccf"],
          grout: "#eef6f1",
        },
        ...{ w: 30, h: 15, seed: 8 },
      },
    );
    c.fillStyle = "rgba(50,40,36,.22)";
    c.fillRect(x, ledge + 9, w, 5);
    shelfEdge(c, { x, y: ledge, w, h: 9 }, "#e9c08a");
  },
  ceiling: (c, area) => limewash(c, area, "#ecd8cb", 40),
  beam(c, area) {
    planks(c, area, ["#e6bd88"], 900, 6);
    outline(c, area);
  },
  cupboard(c, at) {
    const { x, y, w, h } = at;
    c.fillStyle = "#eeb0c1";
    c.fillRect(x, y, w, h);
    const leaf = { x: x + 4, y: y + 7, w: w - 8, h: h - 17 };
    c.fillStyle = "#f8c9d5";
    c.fillRect(leaf.x, leaf.y, leaf.w, leaf.h);
    grain(c, leaf, 0.12, (px, py) => fbm(px / 5, py / 50, 3, 3));
    c.fillStyle = "rgba(255,255,255,.6)";
    c.fillRect(leaf.x, leaf.y, leaf.w, 1.4);
    c.fillRect(leaf.x, leaf.y, 1.4, leaf.h);
    c.fillStyle = "rgba(150,60,86,.35)";
    c.fillRect(leaf.x, leaf.y + leaf.h - 1.6, leaf.w, 1.6);
    c.fillRect(leaf.x + leaf.w - 1.6, leaf.y, 1.6, leaf.h);
    outline(c, leaf, 1.5);
    const field = {
      x: leaf.x + 12,
      y: leaf.y + 13,
      w: leaf.w - 24,
      h: leaf.h - 26,
    };
    c.fillStyle = "#f2b8c8";
    c.fillRect(field.x, field.y, field.w, field.h);
    c.fillStyle = "rgba(150,60,86,.34)";
    c.fillRect(field.x, field.y, field.w, 2.4);
    c.fillRect(field.x, field.y, 2.4, field.h);
    c.fillStyle = "rgba(255,255,255,.6)";
    c.fillRect(field.x, field.y + field.h - 1.6, field.w, 1.6);
    c.fillRect(field.x + field.w - 1.6, field.y, 1.6, field.h);
    outline(c, field, 1, EDGE * 0.7);
    knob(c, leaf.x + leaf.w - 6, leaf.y + leaf.h * 0.42, 3.2);
    c.fillStyle = "#a8687b";
    c.fillRect(x, y + h - 8, w, 8);
  },
  shelf: (c, area) => shelfEdge(c, area, "#e9c08a"),
  benchTop: (c, area) => marble(c, area, 17),
  benchSide: (c, area) => drawers(c, area, "#e89fb4", "#f5ece2", 9),
  brickOven: false,
  wood: "#dcab70",
  shade: "#7fcbb6",
};

const OAK = ["#8a5a35", "#7e5130", "#94633c", "#865634"] as const;
const hearth: KitchenLook = {
  floor: (c, area) =>
    boards(c, area, {
      ...{ colors: ["#a4754a", "#976a42", "#ae7e52", "#9d6f46"], wide: 30 },
      ...{ long: 300, seed: 57, worn: 0.7 },
    }),
  wall(c, area) {
    const { x, y, w, h } = area;
    limewash(c, area, "#f0dfc2", 23);
    // The house's own timbers: one along, some upright.
    const timber = (at: Area, seed: number) => {
      c.fillStyle = "rgba(60,30,14,.25)";
      c.fillRect(at.x + 3, at.y + 4, at.w, at.h);
      if (at.w > at.h)
        boards(c, at, { colors: OAK, wide: at.h, long: 700, seed, worn: 0.3 });
      else planks(c, at, OAK, at.w, seed);
      outline(c, at);
    };
    for (let px = x + 210; px < x + w - 60; px += 390)
      timber({ x: px, y, w: 20, h }, px);
    timber({ x, y: y + 78, w, h: 19 }, 3);
  },
  ceiling: (c, area) =>
    planks(c, area, ["#7d5233", "#86593a", "#754b2e"], 34, 44),
  beam(c, area) {
    planks(c, area, ["#6b4327"], 900, 6);
    outline(c, area);
  },
  cupboard(c, at) {
    const { x, y, w, h } = at;
    c.fillStyle = "#6a4327";
    c.fillRect(x, y, w, h);
    const leaf = { x: x + 5, y: y + 8, w: w - 10, h: h - 20 };
    planks(c, leaf, OAK, 16, Math.round(x) + 5);
    outline(c, leaf);
    for (const hy of [leaf.y + 16, leaf.y + leaf.h - 24]) {
      c.fillStyle = "rgba(20,8,6,.4)";
      c.fillRect(leaf.x, hy + 6, 46, 2);
      c.fillStyle = "#37333b";
      c.beginPath();
      c.moveTo(leaf.x, hy);
      c.lineTo(leaf.x + 42, hy + 1);
      c.quadraticCurveTo(leaf.x + 52, hy + 3.2, leaf.x + 42, hy + 5.6);
      c.lineTo(leaf.x, hy + 6.6);
      c.fill();
      for (const k of [5, 20, 36]) rivet(c, leaf.x + k, hy + 3.2, 1.3);
    }
    c.strokeStyle = "#2f2b33";
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(leaf.x + leaf.w - 9, leaf.y + leaf.h * 0.45, 5, 0, 7);
    c.stroke();
    rivet(c, leaf.x + leaf.w - 9, leaf.y + leaf.h * 0.45 - 5, 2);
  },
  shelf: (c, area) => shelfEdge(c, area, "#9d6b40"),
  benchTop: (c, area) =>
    boards(c, area, {
      ...{ colors: ["#e0b884", "#d8ad77", "#e6c292", "#dcb27d"], wide: 15 },
      ...{ long: 420, seed: 71, worn: 0.22 },
    }),
  benchSide: (c, area) => drawers(c, area, "#9a673c", "#e2ba86", 9),
  brickOven: true,
  wood: "#8f5f38",
  shade: "#c2543f",
};
export const LOOKS = { sweet, hearth } as const;
export type LookName = keyof typeof LOOKS;
