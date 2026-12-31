/** What closes a raincoat of the film, drawn round (0, 0) in the body's own art
 *  units, as the game has it (rainy-day/props/closures.ts). */
import type { Cloth } from "../../../props/sleeve";
import { mix } from "../../../engine/time";
import type { CoatCloth } from "./coat-cloth";

/** Pyranda's: round and thick. */
function drawToggle(c: CanvasRenderingContext2D, { base, light, deep }: Cloth) {
  c.save();
  c.beginPath();
  c.ellipse(0, 0, 4, 2.2, 0, 0, Math.PI * 2);
  c.fillStyle = base;
  c.strokeStyle = deep;
  c.lineWidth = 2;
  c.stroke();
  c.fill();
  c.beginPath();
  c.ellipse(-0.8, -0.7, 1.8, 0.6, 0, 0, Math.PI * 2);
  c.fillStyle = light;
  c.fill();
  c.restore();
}
/** A horn toggle through a loop of cord. */
function drawOnCord(
  c: CanvasRenderingContext2D,
  { base, light, deep }: Cloth,
  cord: string,
) {
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = cord;
  c.lineWidth = 1.7;
  c.stroke(new Path2D("M-8 0Q-3 -2.6 0 0Q3 2.6 8 0"));
  c.rotate(-0.07);
  const horn = new Path2D(
    "M-4.6 -2Q0 -3.2 4.6 -2Q6 0 4.6 2Q0 3.2 -4.6 2Q-6 0 -4.6 -2Z",
  );
  c.fillStyle = base;
  c.fill(horn);
  c.strokeStyle = deep;
  c.lineWidth = 1.2;
  c.stroke(horn);
  c.strokeStyle = light;
  c.lineWidth = 1;
  c.stroke(new Path2D("M-3.4 -1.1Q0 -2 3 -1.2"));
  c.restore();
}
export function drawButton(
  c: CanvasRenderingContext2D,
  { base, light, deep }: Cloth,
) {
  const dot = (x: number, y: number, wide: number, color: string) => {
    c.beginPath();
    c.ellipse(x, y, wide, wide * 0.96, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  c.save();
  c.lineCap = "round";
  dot(0.3, 0.9, 4.3, deep);
  dot(0, 0, 4.1, base);
  c.strokeStyle = `${deep}8c`;
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(0, 0, 2.7, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = light;
  c.lineWidth = 1.2;
  c.stroke(new Path2D("M-2.9 -1.5Q-1.7 -3.1 .6 -3.1"));
  for (const x of [-1, 1]) dot(x, 0.2, 0.62, deep);
  c.restore();
}
export function drawClosure(
  c: CanvasRenderingContext2D,
  { by, cloth, cord = cloth.deep }: CoatCloth["closed"],
) {
  if (by === "button") drawButton(c, cloth);
  else if (by === "horn") drawOnCord(c, cloth, cord);
  else drawToggle(c, cloth);
}
/** How far down each is as its wearer sits down. */
export const closuresAt = (
  stands: readonly number[],
  seated: readonly number[],
  sits: number,
): number[] => stands.map((v, i) => mix(v, seated[i], sits));
