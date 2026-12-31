/**
 * The fight's gauge, over the Leave button: the line's tension against its
 * green band, the red above it, and beside it how close the fish is.
 */
import type { FightView } from "../plaza-fishing";
import { fishPath } from "./fish";

/** Where the gauge stands (CSS px in the scene): over the Leave button. */
export interface FightRoom {
  /** The gauge's middle (x) and its top and bottom (y). */
  gx: number;
  gy0: number;
  gy1: number;
}

export function drawGauge(
  g: CanvasRenderingContext2D,
  v: FightView,
  room: FightRoom,
  time: number,
  /** Its rarity's colour, as a signal (fish-tier-color.ts). */
  tier: string,
) {
  const { gx, gy0, gy1 } = room,
    gw = 18,
    yAt = (u: number) => gy1 - (gy1 - gy0) * u;
  g.fillStyle = "rgba(11,16,32,.78)";
  g.beginPath();
  g.roundRect(gx - gw / 2 - 4, gy0 - 4, gw + 8, gy1 - gy0 + 8, 12);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.12)";
  g.beginPath();
  g.roundRect(gx - gw / 2, gy0, gw, gy1 - gy0, 9);
  g.fill();
  // Everything in the gauge stays inside its rounded ends (the red top
  // was a square poking out of the curve).
  g.save();
  g.clip();
  const band = g.createLinearGradient(0, yAt(v.hi), 0, yAt(v.lo));
  band.addColorStop(0, "#5fe08a");
  band.addColorStop(1, "#2fae5c");
  g.fillStyle = band;
  g.fillRect(gx - gw / 2, yAt(v.hi), gw, yAt(v.lo) - yAt(v.hi));
  g.fillStyle = v.strain > 0 && Math.sin(time * 30) > 0 ? "#ff5a5a" : "#c8343e";
  g.fillRect(gx - gw / 2, gy0, gw, yAt(0.93) - gy0);
  g.fillStyle = "rgba(255,255,255,.25)";
  for (let i = 1; i < 10; i++) g.fillRect(gx + gw / 2 - 5, yAt(i / 10), 5, 1);
  const ny = yAt(v.tension);
  g.fillStyle = "#fff";
  g.fillRect(gx - gw / 2, ny - 1.5, gw, 3);
  g.restore();
  // The needle's pointer, outside the gauge on its left.
  g.fillStyle = "#fff";
  g.strokeStyle = "#0b1020";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(gx - gw / 2 - 10, ny - 7);
  g.lineTo(gx - gw / 2 + 2, ny);
  g.lineTo(gx - gw / 2 - 10, ny + 7);
  g.closePath();
  g.fill();
  g.stroke();
  // How close the fish is: a thin bar beside the gauge, filling up in
  // its rarity's colour, a little fish riding its top.
  const px = gx + gw / 2 + 10;
  g.fillStyle = "rgba(11,16,32,.78)";
  g.beginPath();
  g.roundRect(px - 2, gy0 - 4, 12, gy1 - gy0 + 8, 6);
  g.fill();
  g.fillStyle = tier;
  const ph = (gy1 - gy0) * v.progress;
  g.beginPath();
  g.roundRect(px, gy1 - ph, 8, ph, 4);
  g.fill();
  g.save();
  g.translate(px + 4, gy1 - ph);
  g.scale(0.16, 0.16);
  g.rotate(-Math.PI / 2);
  g.fillStyle = "#fff";
  fishPath(g, Math.sin(time * 10) * 0.3);
  g.fill();
  g.restore();
}
