/** Coilemur's room seen from its back, over a shelf of jars: its wall with the
 *  open iron door in it, its floor, and what flies through it. In pixels of
 *  the frame, drawn over the roof, which shows through the door. */
import { FRAME } from "../../../engine/camera";
import { newCanvas, put, type Picture } from "../../../engine/paint";
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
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
  /** Where it comes from, against its way: short streaks. */
  from: readonly [number, number];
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
  // The door itself, swung out: from here only its edge and a little more.
  const leaf = c.createLinearGradient(x0, 0, x0 + 46, 0);
  leaf.addColorStop(0, "#34345a");
  leaf.addColorStop(1, "#55557e");
  c.fillStyle = leaf;
  c.strokeStyle = INK;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(x0 + 3, top + 3);
  c.lineTo(x0 + 46, top + 74);
  c.lineTo(x0 + 46, foot - 116);
  c.lineTo(x0 + 3, foot - 18);
  c.closePath();
  c.fill();
  c.stroke();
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

function drawFlying(c: CanvasRenderingContext2D, it: Flying) {
  const [dx, dy] = it.from,
    long = Math.hypot(dx, dy),
    side = [-dy / long, dx / long] as const;
  c.save();
  c.lineCap = "round";
  for (const [off, start, share] of [
    [-46, 0.5, 1],
    [0, 0.62, 1.2],
    [44, 0.5, 0.9],
  ] as const) {
    const at = (k: number) =>
        [it.x + dx * k + side[0] * off, it.y + dy * k + side[1] * off] as const,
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
  c.translate(it.x, it.y);
  c.rotate((it.turn * Math.PI) / 180);
  c.scale(it.size, it.size);
  put(c, it.art);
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
