/** A big iron pot that hangs from the ceiling right before the lens, out of
 *  focus: it hides whatever is behind it. In the picture's own pixels. */
import type { Pen } from "./materials";

interface Pot {
  left: number;
  top: number;
  wide: number;
  tall: number;
}
/** How far out of focus it is. */
const SOFT = 8;

export function drawNearPot(c: Pen, { left, top, wide, tall }: Pot) {
  const iron = c.createLinearGradient(left, 0, left + wide, 0),
    rim = tall * 0.13;
  iron.addColorStop(0, "#8a5a4c");
  iron.addColorStop(0.05, "#5d434a");
  iron.addColorStop(0.2, "#4a3844");
  iron.addColorStop(0.6, "#33262f");
  iron.addColorStop(1, "#1f1822");
  c.save();
  c.filter = `blur(${SOFT}px)`;
  // Its bail, up to the hook over the picture.
  Object.assign(c, { strokeStyle: "#2c212b", lineWidth: wide * 0.035 });
  c.beginPath();
  c.moveTo(left + wide * 0.06, top + rim * 0.5);
  c.quadraticCurveTo(
    ...([left + wide * 0.12, top - tall * 0.75] as const),
    ...([left + wide * 0.5, top - tall] as const),
  );
  c.stroke();
  c.fillStyle = iron;
  c.beginPath();
  c.roundRect(left + wide * 0.02, top, wide, tall, [0, 0, 60, 44]);
  c.fill();
  // The light of the lamps on its shoulder, its own shade under the rim.
  c.fillStyle = "rgba(255, 214, 180, .13)";
  c.fillRect(left + wide * 0.09, top + rim, wide * 0.07, tall - rim * 1.8);
  c.fillStyle = "rgba(12, 8, 16, .4)";
  c.fillRect(left + wide * 0.02, top + rim, wide, rim * 0.5);
  c.fillStyle = iron;
  c.beginPath();
  c.roundRect(left, top, wide * 1.04, rim, rim * 0.45);
  c.fill();
  c.fillStyle = "rgba(255, 226, 196, .22)";
  c.fillRect(left + 10, top + rim * 0.14, wide, rim * 0.16);
  c.restore();
}
