/** Coilemur's room seen from its back, over a shelf of jars: its wall with the
 *  open iron door in it, its floor, and what flies through it. In pixels of
 *  the frame, drawn over the roof, which shows through the door. */
import { FRAME } from "../../../engine/camera";
import { newCanvas, put, type Picture } from "../../../engine/paint";
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { CM } from "../../ep2/kitchen/surfaces";
import { HOUSE_DOOR } from "../roof-map";
import { THICK } from "./iron-door";
import { drawJars } from "./lost-jars";
import { paintRoom, paintRoomFloor } from "./walls";

/** The way out: as wide to its height as from the front. */
export const DOORWAY = { x0: 180, x1: 900, top: 158, foot: 1304 } as const;
const INK = "#2a1420",
  SHELF = 1500,
  /** How much larger a jar is on the shelf before us than its drawing. */
  JAR_SIZE = 9.4,
  /** In here it is dim: the light comes in from the roof. */
  DIM = "rgba(24, 14, 52, .56)";

export interface Flying {
  art: Picture;
  x: number;
  y: number;
  /** Pixels a cm, and degrees clockwise. */
  size: number;
  turn: number;
  /** How much of the night's light is on it, 0 to 1: all of it outside. */
  night?: number;
  /** Where it comes from, against its way: short streaks. None at rest. */
  from?: readonly [number, number];
}

/** The iron of the frame goes on through the wall, away from us: its two sides
 *  and its head, each getting narrower to the roof's end. */
const DEEP = 40;
const upright = (
  c: CanvasRenderingContext2D,
  [near, nearTop, nearFoot]: readonly [number, number, number],
  [far, farTop, farFoot]: readonly [number, number, number],
) => {
  c.beginPath();
  c.moveTo(near, nearTop);
  c.lineTo(far, farTop);
  c.lineTo(far, farFoot);
  c.lineTo(near, nearFoot);
  c.closePath();
  c.fill();
  c.stroke();
};
function paintFrameDepth(c: CanvasRenderingContext2D) {
  const { x0, x1, top } = DOORWAY,
    foot = DOORWAY.foot - 16;
  c.strokeStyle = INK;
  c.lineWidth = 5;
  c.fillStyle = "#33325a";
  c.beginPath();
  c.moveTo(x0, top);
  c.lineTo(x1, top);
  c.lineTo(x1 - DEEP, top + DEEP);
  c.lineTo(x0 + DEEP, top + DEEP);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = "#3d3c66";
  upright(c, [x0, top, foot], [x0 + DEEP, top + DEEP, foot - DEEP * 0.6]);
  c.fillStyle = "#585785";
  upright(c, [x1, top, foot], [x1 - DEEP, top + DEEP, foot - DEEP * 0.6]);
}
/** The door stands wide open outside, a little more than square to the wall:
 *  from in here we see the edge it hangs by, as thick as the door is
 *  (iron-door.ts), and its two hinges. */
function paintLeafEdge(c: CanvasRenderingContext2D) {
  const { x0, x1, top, foot } = DOORWAY,
    cm = (x1 - x0) / ((HOUSE_DOOR.x1 - HOUSE_DOOR.x0) * CM),
    from = x0 + DEEP,
    until = from + THICK * CM * cm,
    [head, sole] = [top + DEEP, foot - 16 - DEEP * 0.6];
  const steel = c.createLinearGradient(from, 0, until, 0);
  steel.addColorStop(0, "#4a4970");
  steel.addColorStop(0.75, "#6f6e98");
  steel.addColorStop(1, "#8d8cb8");
  c.fillStyle = steel;
  c.strokeStyle = INK;
  c.lineWidth = 5;
  upright(c, [from, head, sole], [until, head + 8, sole - 5]);
  c.fillStyle = "#c9a24d";
  c.lineWidth = 4;
  for (const k of [0.14, 0.76]) {
    c.beginPath();
    c.roundRect(from - 9, head + (sole - head) * k, 22, 92, 7);
    c.fill();
    c.stroke();
  }
}

function paintWalls() {
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
    { x0, x1, top, foot } = DOORWAY;
  const boards = paintRoomFloor(300, 330);
  c.save();
  c.filter = "brightness(1.18)";
  c.drawImage(boards, 0, 0, FRAME.width, foot);
  c.filter = "none";
  c.restore();
  // The floor comes toward us: its boards spread.
  const floor = paintRoomFloor(300, 200);
  for (let y = foot; y < FRAME.height; y += 2) {
    const down = (y - foot) / (FRAME.height - foot),
      wide = 1 / (1 + down * 0.9);
    c.drawImage(
      ...([floor, (floor.width * (1 - wide)) / 2] as const),
      ...([down * (floor.height - 3), floor.width * wide, 2] as const),
      ...([0, y, FRAME.width, 2.5] as const),
    );
  }
  c.fillStyle = DIM;
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  // The light of the signs lies on the boards before the door.
  const spill = c.createLinearGradient(0, foot, 0, foot + 420);
  spill.addColorStop(0, "rgba(255, 170, 214, .5)");
  spill.addColorStop(1, "rgba(255, 170, 214, 0)");
  c.fillStyle = spill;
  c.beginPath();
  c.moveTo(x0, foot);
  c.lineTo(x1, foot);
  c.lineTo(x1 + 130, foot + 420);
  c.lineTo(x0 - 130, foot + 420);
  c.fill();
  // The iron frame, lit along its inner edge.
  c.lineJoin = "miter";
  c.fillStyle = "#4b4a6b";
  c.strokeStyle = INK;
  c.lineWidth = 6;
  c.beginPath();
  c.rect(x0 - 40, top - 42, x1 - x0 + 80, foot - top + 42);
  c.fill();
  c.stroke();
  c.fillStyle = "#6b6a90";
  c.fillRect(x0 - 40, foot - 16, x1 - x0 + 80, 26);
  c.strokeRect(x0 - 40, foot - 16, x1 - x0 + 80, 26);
  c.clearRect(x0, top, x1 - x0, foot - 16 - top);
  c.strokeRect(x0, top, x1 - x0, foot - 16 - top);
  c.strokeStyle = "rgba(255, 186, 222, .75)";
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(x0 - 7, foot - 20);
  c.lineTo(x0 - 7, top - 7);
  c.lineTo(x1 + 7, top - 7);
  c.lineTo(x1 + 7, foot - 20);
  c.stroke();
  paintFrameDepth(c);
  paintLeafEdge(c);
  return canvas;
}

/** Right before our eyes, so a little out of focus: the shelf's back edge and
 *  the jars at both ends. */
function paintShelf() {
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
    jars = newCanvas(FRAME.width, FRAME.height);
  for (const [from, to, seed] of [
    [-6, 14, 4],
    [90, 112, 11],
  ] as const) {
    jars.c.save();
    jars.c.scale(JAR_SIZE, JAR_SIZE);
    drawJars(jars.c, SHELF / JAR_SIZE, [from, to], rng(seed));
    jars.c.restore();
  }
  jars.c.globalCompositeOperation = "source-atop";
  jars.c.fillStyle = "rgba(22, 12, 48, .5)";
  jars.c.fillRect(0, 0, FRAME.width, FRAME.height);
  const wood = paintRoom();
  c.filter = "blur(3px)";
  c.drawImage(jars.canvas, 0, 0);
  c.drawImage(
    ...([wood, 0, 0, wood.width, 60] as const),
    ...([-20, SHELF, FRAME.width + 40, 90] as const),
  );
  c.fillStyle = "rgba(22, 12, 48, .45)";
  c.fillRect(-20, SHELF, FRAME.width + 40, 90);
  c.fillStyle = "rgba(255, 190, 224, .7)";
  c.fillRect(-20, SHELF, FRAME.width + 40, 7);
  c.fillStyle = "rgba(14, 8, 34, .9)";
  c.fillRect(-20, SHELF + 90, FRAME.width + 40, FRAME.height);
  c.filter = "none";
  return canvas;
}

/** Behind it in the air. */
function drawStreaks(
  c: CanvasRenderingContext2D,
  { x, y }: Flying,
  [dx, dy]: NonNullable<Flying["from"]>,
) {
  const long = Math.hypot(dx, dy),
    side = [-dy / long, dx / long] as const;
  c.save();
  c.lineCap = "round";
  for (const [off, start, share] of [
    [-46, 0.5, 1],
    [0, 0.62, 1.2],
    [44, 0.5, 0.9],
  ] as const) {
    const at = (k: number) =>
        [x + dx * k + side[0] * off, y + dy * k + side[1] * off] as const,
      g = c.createLinearGradient(...at(start), ...at(start + share * 0.7));
    g.addColorStop(0, "rgba(235, 240, 255, .75)");
    g.addColorStop(1, "rgba(235, 240, 255, 0)");
    c.strokeStyle = g;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(...at(start));
    c.lineTo(...at(start + share * 0.7));
    c.stroke();
  }
  c.restore();
}
/** What the roof's light leaves of a color by the door (night.ts). */
const NIGHT_LIGHT = "rgb(196, 178, 214)";
/** The same drawing with so much of that light on it. */
function inNightLight(art: Picture, much: number): Picture {
  const { width, height } = art.canvas,
    { canvas, c } = newCanvas(width, height);
  c.drawImage(art.canvas, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.globalAlpha = much;
  c.filter = "none";
  const lit = newCanvas(width, height);
  lit.c.drawImage(art.canvas, 0, 0);
  lit.c.globalCompositeOperation = "multiply";
  lit.c.fillStyle = NIGHT_LIGHT;
  lit.c.fillRect(0, 0, width, height);
  c.drawImage(lit.canvas, 0, 0);
  return { ...art, canvas };
}
function drawFlying(c: CanvasRenderingContext2D, it: Flying) {
  if (it.from) drawStreaks(c, it, it.from);
  c.save();
  c.translate(it.x, it.y);
  c.rotate((it.turn * Math.PI) / 180);
  c.scale(it.size, it.size);
  put(c, it.night ? inNightLight(it.art, it.night) : it.art);
  c.restore();
}

let painted: { walls: HTMLCanvasElement; shelf: HTMLCanvasElement } | undefined;
/** The furthest of the flying things first. */
export const fromInside =
  (flying: readonly Flying[]) => (c: CanvasRenderingContext2D) => {
    painted ??= { walls: paintWalls(), shelf: paintShelf() };
    c.drawImage(painted.walls, 0, 0);
    for (const it of flying) drawFlying(c, it);
    c.drawImage(painted.shelf, 0, 0);
  };
