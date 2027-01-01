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
    { at: 0.14, wide: 0.3, tall: 0.56 },
    { at: 0.38, wide: 0.34, tall: 0.86 },
    { at: 0.64, wide: 0.34, tall: 0.74 },
    { at: 0.87, wide: 0.3, tall: 0.6 },
  ],
  FRONT = [
    { at: 0.05, wide: 0.22, tall: 0.36 },
    { at: 0.26, wide: 0.26, tall: 0.55 },
    { at: 0.5, wide: 0.28, tall: 0.62 },
    { at: 0.75, wide: 0.26, tall: 0.5 },
    { at: 0.96, wide: 0.22, tall: 0.38 },
  ],
  /** Small ones that lick up between the logs, before them. */
  LICKS = [
    { at: 0.16, wide: 0.13, tall: 0.24 },
    { at: 0.5, wide: 0.15, tall: 0.3 },
    { at: 0.86, wide: 0.13, tall: 0.22 },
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
      molten.together(c, burning(BACK, 2, 8));
      molten.together(c, burning(FRONT, 31, 3));
      log(c, x + w * 0.3, foot - 5, 0.1);
      log(c, x + w * 0.7, foot - 5, -0.13);
      molten.together(c, burning(LICKS, 77, -2));
    });
}
