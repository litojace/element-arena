/** The fire in the oven's mouth, alive: the game's molten fire on two logs, in
 *  a vault that glows with it. As big as the oven's face, in cm. */
import type { Fire, Flame } from "../../../props/fire/flames";
import { mouthShape, paintVault, FACE, HOLE } from "./oven";
import type { Pen } from "./materials";
import { painted } from "./surfaces";

const DENSE = 6;
/** Across the mouth, from its back: how wide and how high each burns, as
 *  shares of the mouth. The furthest first. */
const BACK = [
    { at: 0.2, wide: 0.5, tall: 0.6 },
    { at: 0.52, wide: 0.6, tall: 0.78 },
    { at: 0.82, wide: 0.5, tall: 0.56 },
  ],
  FRONT = [
    { at: 0.1, wide: 0.34, tall: 0.34 },
    { at: 0.36, wide: 0.44, tall: 0.52 },
    { at: 0.67, wide: 0.46, tall: 0.46 },
    { at: 0.92, wide: 0.34, tall: 0.36 },
  ];

function log(c: Pen, x: number, y: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  const bark = c.createLinearGradient(0, -5, 0, 5);
  bark.addColorStop(0, "#7a3418");
  bark.addColorStop(0.35, "#43190f");
  bark.addColorStop(1, "#1f0a0a");
  c.fillStyle = bark;
  c.strokeStyle = "#1c0a0a";
  c.lineWidth = 1;
  c.beginPath();
  c.roundRect(-21, -5, 42, 10, 4.5);
  c.fill();
  c.stroke();
  c.fillStyle = "#ff8a34";
  for (let i = -15; i < 18; i += 7.5) c.fillRect(i, -4.4, 3.4, 1.1);
  c.restore();
}
export function createOvenFire({ molten }: Fire) {
  const vault = paintVault();
  return (t: number) =>
    painted(FACE.wide, FACE.tall, DENSE, (c) => {
      const { x, y, w, h } = HOLE,
        foot = y + h,
        burning = (
          list: typeof BACK,
          seed: number,
          up: number,
        ): readonly Flame[] =>
          list.map(({ at, wide, tall }, i) => ({
            ...{ x: x + w * at, y: foot - up, wide: w * wide, tall: h * tall },
            ...{ t, seed: seed + i * 7 },
          }));
      mouthShape(c);
      c.clip();
      c.drawImage(vault, 0, 0, FACE.wide, FACE.tall);
      molten.together(c, burning(BACK, 2, 5));
      log(c, x + w * 0.33, foot - 5, 0.12);
      log(c, x + w * 0.66, foot - 5, -0.15);
      molten.together(c, burning(FRONT, 31, 0));
    });
}
