/** The whole tower from across the street, flat and in cm: forty floors, its
 *  stairwell lit from top to bottom, and what stands on its roof. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { newCanvas } from "../../../engine/paint";
import type { Pen } from "../../ep2/kitchen/materials";
import { painted } from "../../ep2/kitchen/surfaces";
import { paintSign, paintTruss, SPILL } from "../roof/neon";
import { paintHouseFront, paintStairsFront } from "../roof/walls";
import { HOUSE, HOUSE_DOOR, SIGNS, STAIRS, STAIRS_DOOR } from "../roof-map";
import {
  FLOOR,
  HOME,
  HOMES,
  paintTower,
  STAIR_WINDOW,
  STAIR_WINDOW_X,
  TOWER,
} from "./tower-art";

const FLOORS = 40;
export const WHOLE = {
  wide: TOWER.wide,
  high: FLOORS * FLOOR,
  /** Room over its roof's edge and beside it, for what stands there. */
  over: 1150,
  beside: 160,
} as const;
/** Pixels a cm: as fine as the nearest picture of it needs. */
export const DENSE = 0.36;
/** What stands on the roof is so much larger than it is, to be known from
 *  across the street. */
const LARGER = 1.7;
const INK = "#1a1026";

/** The roof's things in their order on the map, from its left edge, in cm;
 *  their feet on it. The stairs' house is over the stairwell. */
const STAIRWELL_X = WHOLE.wide - STAIR_WINDOW_X - STAIR_WINDOW.wide,
  HUT_X = STAIRWELL_X + STAIR_WINDOW.wide / 2 - 90 * LARGER,
  RAMEN = { x: 565, up: 480 } as const,
  CAT = { x: 985, up: 400 } as const,
  OPEN = { x: 1440, up: 560 } as const,
  TANK = { x: 1190, wide: 240, legs: 110, tall: 250, top: 95 } as const,
  /** Coilemur's: the end of it with the door, so many cm of it. */
  LAST_HOUSE = { x: 1365, shows: 200 } as const;

type Rng = () => number;
/** Five floors of the near tower, over and over; a band of stone hides where
 *  one ends. */
function walls(c: Pen) {
  const near = paintTower(),
    five = FLOOR * 5,
    dense = near.width / TOWER.wide,
    // (Made smaller first, or its lines would flicker.)
    { canvas: small, c: s } = newCanvas(TOWER.wide * 0.72, five * 0.72);
  s.imageSmoothingQuality = "high";
  s.drawImage(
    near,
    ...([0, (TOWER.high - five) * dense, near.width, five * dense] as const),
    ...([0, 0, small.width, small.height] as const),
  );
  // (The other way round: the stairwell is under the stairs' house.)
  c.save();
  c.translate(WHOLE.wide, 0);
  c.scale(-1, 1);
  for (let y = 0; y < WHOLE.high; y += five)
    c.drawImage(small, 0, y, WHOLE.wide, five + 2);
  c.restore();
}
const WARM = ["#ffcf8a", "#ffdca6", "#cfe2ff", "#ff9ad0"];
function homesLit(c: Pen, r: Rng) {
  const { wide, tall, foot } = HOME;
  for (let floor = 0; floor < FLOORS; floor++)
    for (const x of HOMES) {
      if (r() > 0.3) continue;
      c.globalAlpha = 0.5 + 0.35 * r();
      c.fillStyle = WARM[Math.floor(r() * WARM.length)];
      c.fillRect(
        ...([
          WHOLE.wide - x - wide,
          floor * FLOOR + FLOOR - foot - tall,
        ] as const),
        ...([wide, tall] as const),
      );
    }
  c.globalAlpha = 1;
}
/** The way it has come: a lamp on every landing. */
function landingsLit(c: Pen) {
  const { wide, tall, foot } = STAIR_WINDOW;
  for (let floor = 0; floor < FLOORS; floor++) {
    const y = floor * FLOOR + FLOOR - foot - tall,
      g = c.createLinearGradient(0, y, 0, y + tall);
    g.addColorStop(0, "#fff0c2");
    g.addColorStop(1, "#f0a552");
    c.fillStyle = g;
    c.fillRect(STAIRWELL_X, y, wide, tall);
    // A flight of stairs across it.
    c.strokeStyle = "rgba(94,48,40,.75)";
    c.lineWidth = 22;
    c.beginPath();
    const [low, high] = floor % 2 ? [0, wide] : [wide, 0];
    c.moveTo(STAIRWELL_X + low, y + tall - 8);
    c.lineTo(STAIRWELL_X + high, y + 50);
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 10;
    c.strokeRect(STAIRWELL_X, y, wide, tall);
  }
}
/** Night: deeper on the side away from the signs, and its edges. */
function shaded(c: Pen) {
  const g = c.createLinearGradient(0, 0, WHOLE.wide, 0);
  g.addColorStop(0, "rgba(38,18,78,.2)");
  g.addColorStop(0.75, "rgba(24,12,58,.34)");
  g.addColorStop(1, "rgba(12,6,34,.7)");
  c.fillStyle = g;
  c.fillRect(0, 0, WHOLE.wide, WHOLE.high);
  // The signs' pink on its topmost floors.
  const pink = c.createLinearGradient(0, 0, 0, 1900);
  pink.addColorStop(0, "rgba(255,96,190,.34)");
  pink.addColorStop(1, "rgba(255,96,190,0)");
  c.fillStyle = pink;
  c.fillRect(0, 0, WHOLE.wide, 1900);
  c.strokeStyle = INK;
  c.lineWidth = 12;
  c.strokeRect(0, 0, WHOLE.wide, WHOLE.high);
}
/** Over the topmost windows; what stands on the roof stands on it. */
const EDGE = { top: 52, tall: 70 } as const;
function roofEdge(c: Pen) {
  c.fillStyle = "#6d6488";
  c.fillRect(-34, -EDGE.top, WHOLE.wide + 68, EDGE.tall);
  c.fillStyle = "#b4adcc";
  c.fillRect(-34, -EDGE.top, WHOLE.wide + 68, 16);
  c.strokeStyle = INK;
  c.lineWidth = 9;
  c.strokeRect(-34, -EDGE.top, WHOLE.wide + 68, EDGE.tall);
}
/** The stairs' small house: its door open on the dark, its lamp on. */
function hut(c: Pen) {
  const wide = (STAIRS.x1 - STAIRS.x0) * 100 * LARGER,
    high = STAIRS.tall * 100 * LARGER,
    door = {
      x: HUT_X + (STAIRS_DOOR.x0 - STAIRS.x0) * 100 * LARGER,
      w: (STAIRS_DOOR.x1 - STAIRS_DOOR.x0) * 100 * LARGER,
      h: STAIRS_DOOR.tall * 100 * LARGER,
    };
  c.fillStyle = "#08060f";
  c.fillRect(door.x, -door.h, door.w, door.h);
  c.drawImage(paintStairsFront(), HUT_X, -high, wide, high);
  const lamp = { x: door.x + door.w / 2, y: -door.h - 90 },
    light = c.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, 300);
  light.addColorStop(0, "rgba(255,240,190,1)");
  light.addColorStop(0.12, "rgba(255,214,130,.85)");
  light.addColorStop(1, "rgba(255,190,110,0)");
  c.globalCompositeOperation = "screen";
  c.fillStyle = light;
  c.fillRect(lamp.x - 300, lamp.y - 300, 600, 600);
  c.globalCompositeOperation = "source-over";
}
/** A neon sign on its two legs, its foot so high over the roof. */
function sign(
  c: Pen,
  name: keyof typeof SIGNS,
  { x, up }: { x: number; up: number },
) {
  const { off, light } = paintSign(name),
    wide = SIGNS[name].wide * 100 * LARGER,
    tall = SIGNS[name].tall * 100 * LARGER,
    spills = SPILL * 100 * LARGER,
    [left, top] = [x - wide / 2, -up - tall],
    legs = paintTruss(200);
  for (const side of [-1, 1])
    c.drawImage(
      legs,
      ...([x + side * wide * 0.3 - 14, top + tall * 0.9] as const),
      ...([28, up + tall * 0.1] as const),
    );
  c.drawImage(off, left, top, wide, tall);
  c.globalCompositeOperation = "lighter";
  c.drawImage(
    light,
    ...([left - spills, top - spills] as const),
    ...([wide + 2 * spills, tall + 2 * spills] as const),
  );
  c.globalCompositeOperation = "source-over";
}
/** The last door in the building. */
function lastHouse(c: Pen) {
  const art = paintHouseFront(),
    dense = art.height / (HOUSE.tall * 100),
    { x, shows } = LAST_HOUSE,
    [wide, high] = [shows * LARGER, HOUSE.tall * 100 * LARGER],
    door = {
      x: x + wide - (HOUSE.x1 - HOUSE_DOOR.x0) * 100 * LARGER,
      w: (HOUSE_DOOR.x1 - HOUSE_DOOR.x0) * 100 * LARGER,
      h: HOUSE_DOOR.tall * 100 * LARGER,
    };
  c.fillStyle = "#4b5270";
  c.fillRect(door.x, -door.h, door.w, door.h);
  c.drawImage(
    art,
    ...([art.width - shows * dense, 0, shows * dense, art.height] as const),
    ...([x, -high, wide, high] as const),
  );
  c.strokeStyle = INK;
  c.lineWidth = 9;
  c.strokeRect(x, -high, wide, high);
}
function tank(c: Pen) {
  const { x, wide, legs, tall, top } = TANK;
  c.strokeStyle = INK;
  c.lineWidth = 20;
  c.beginPath();
  for (const k of [0.1, 0.5, 0.9]) {
    c.moveTo(x - wide / 2 + wide * k, -legs);
    c.lineTo(x - wide / 2 + wide * k, 0);
  }
  c.stroke();
  const g = c.createLinearGradient(x - wide / 2, 0, x + wide / 2, 0);
  g.addColorStop(0, "#9a5862");
  g.addColorStop(0.35, "#7c4152");
  g.addColorStop(1, "#40213a");
  c.fillStyle = g;
  c.lineWidth = 9;
  c.fillRect(x - wide / 2, -legs - tall, wide, tall);
  c.strokeRect(x - wide / 2, -legs - tall, wide, tall);
  c.fillStyle = "#6c4f96";
  c.beginPath();
  c.moveTo(x - wide * 0.58, -legs - tall);
  c.lineTo(x, -legs - tall - top);
  c.lineTo(x + wide * 0.58, -legs - tall);
  c.closePath();
  c.fill();
  c.stroke();
}
/** Its picture: the roof's left edge is `beside` from the left, `over` down. */
export const paintWholeTower = () =>
  painted(
    WHOLE.wide + 2 * WHOLE.beside,
    WHOLE.high + WHOLE.over,
    DENSE,
    (c) => {
      c.imageSmoothingQuality = "high";
      c.translate(WHOLE.beside, WHOLE.over);
      walls(c);
      homesLit(c, rng(40));
      shaded(c);
      landingsLit(c);
      roofEdge(c);
      c.translate(0, -EDGE.top + 6);
      sign(c, "ramen", RAMEN);
      sign(c, "cat", CAT);
      sign(c, "open", OPEN);
      lastHouse(c);
      tank(c);
      hut(c);
    },
  );
