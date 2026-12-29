/**
 * How the kitchen looks: the game's own Sweet Kitchen, with mint tiles, pink
 * cupboards and a marble table. The owner chose it on 28 Dec over an old
 * village bakery.
 */
import { fbm } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import {
  boards,
  EDGE,
  grain,
  INK,
  limewash,
  marble,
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
  /** The slab, seen from the side, and the color of the feet it lies on. */
  benchEdge: Paint;
  benchFoot: string;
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

export const SWEET: KitchenLook = {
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
  benchEdge: (c, area) => shelfEdge(c, area, "#efe3d8"),
  benchFoot: "#e58fa8",
  wood: "#dcab70",
  shade: "#7fcbb6",
};
