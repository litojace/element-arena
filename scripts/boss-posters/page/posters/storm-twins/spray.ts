// The wet floor's water where a foot digs in: drops thrown the way it goes,
// ripples round the foot, and thin tongues of spray.
import type { See, Vec } from "../../poster";

export interface Spray {
  /** 1 to the right, -1 to the left. */
  way: 1 | -1;
  strong: number;
  seed: number;
}
const DROPS = 46;
/** Scene units a second a second, and the longest a drop has flown. */
const FALLS = 9,
  FLOWN = 0.42;
/** A repeatable 0 to 1. */
const dice = (n: number) => {
  const v = Math.sin(n * 91.7 + 3.3) * 43758.5453;
  return v - Math.floor(v);
};
export function spray(
  c: CanvasRenderingContext2D,
  see: See,
  foot: Vec,
  thrown: Spray,
) {
  const { way, strong, seed } = thrown,
    water = way < 0 ? ["#fff3cf", "#e9b45c"] : ["#eaf6ff", "#7db8f5"],
    at = (x: number, y: number) =>
      see([foot[0] + x * way, Math.max(0, y), foot[2] - 0.1]);
  c.save();
  c.lineJoin = "round";
  shade(c, at(0, 0), thrown);
  ripples(c, at(0, 0), thrown, water);
  tongues(c, at(0, 0), thrown, water);
  for (let i = 0; i < DROPS; i++) {
    const roll = (k: number) => dice(seed + i * 7 + k),
      up = (1.2 + 3.0 * roll(1)) * strong,
      out = (0.7 + 3.4 * roll(2)) * strong,
      t = FLOWN * (0.25 + 0.75 * roll(3)),
      // Never under the floor.
      y = up * t - (FALLS / 2) * t * t;
    if (y < 0.04) continue;
    const p = at(0.1 + out * t, y),
      // It flies the way it is going now, a little longer than wide.
      turn = Math.atan2(-(up - FALLS * t), out * way),
      r = p.unit * (0.014 + 0.034 * roll(4) ** 3) * strong;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(turn);
    c.beginPath();
    c.moveTo(r * 1.1, 0);
    c.arc(0, 0, r, -1.1, 1.1);
    c.quadraticCurveTo(-r * 0.9, r * 0.9, -r * 4, 0);
    c.quadraticCurveTo(-r * 0.9, -r * 0.9, r * 0.45, -r * 0.89);
    c.closePath();
    c.globalAlpha = 0.65 + 0.35 * roll(5);
    c.fillStyle = water[i % 4 ? 0 : 1];
    c.fill();
    c.restore();
  }
  c.restore();
}
/** How flat a circle on the floor looks from this low. */
const FLAT = 0.13;
/** The foot's own shade where it meets the floor: tight and dark, then gone. */
function shade(
  c: CanvasRenderingContext2D,
  { x, y, unit }: ReturnType<See>,
  { strong }: Spray,
) {
  const wide = 0.85 * strong * unit,
    dark = c.createRadialGradient(0, 0, 0, 0, 0, wide);
  dark.addColorStop(0, "rgb(8 8 28 / 0.9)");
  dark.addColorStop(0.45, "rgb(8 8 28 / 0.6)");
  dark.addColorStop(1, "rgb(8 8 28 / 0)");
  c.save();
  c.translate(x, y - unit * 0.02);
  c.scale(1, FLAT * 1.25);
  c.fillStyle = dark;
  c.fillRect(-wide, -wide, 2 * wide, 2 * wide);
  c.restore();
}
/** Rings of pushed water round the foot: thick ahead of it, thin behind. */
function ripples(
  c: CanvasRenderingContext2D,
  { x, y, unit }: ReturnType<See>,
  { way, strong }: Spray,
  [light]: string[],
) {
  [0.42, 0.68, 1].forEach((r, i) => {
    const wide = r * strong * unit;
    c.save();
    c.translate(x + way * wide * 0.25, y);
    c.scale(way, 1);
    c.beginPath();
    c.ellipse(0, 0, wide, wide * FLAT, 0, 0, 2 * Math.PI);
    c.ellipse(
      -wide * 0.035,
      0,
      wide * 0.95,
      wide * FLAT * 0.8,
      0,
      0,
      2 * Math.PI,
    );
    c.fillStyle = light;
    c.globalAlpha = 0.8 - i * 0.24;
    c.fill("evenodd");
    c.restore();
  });
}
/** Its tongues: where each rises, how far it throws, how high. */
const TONGUES = [
  [0.05, 0.3, 0.34],
  [0.2, 0.42, 0.5],
  [0.36, 0.44, 0.36],
  [0.52, 0.46, 0.2],
];
/** Thin blades of water that lean the way they are thrown, clear at their foot. */
function tongues(
  c: CanvasRenderingContext2D,
  { x, y, unit }: ReturnType<See>,
  { way, strong }: Spray,
  [light, deep]: string[],
) {
  c.save();
  c.translate(x, y);
  c.scale(way * unit * strong, -unit * strong);
  for (const [from, out, up] of TONGUES) {
    const blade = c.createLinearGradient(from, 0, from + out, up);
    blade.addColorStop(0, "rgb(255 255 255 / 0)");
    blade.addColorStop(0.35, deep);
    blade.addColorStop(1, light);
    c.fillStyle = blade;
    c.globalAlpha = 0.85;
    c.beginPath();
    c.moveTo(from - 0.07, 0);
    c.quadraticCurveTo(from + out * 0.3, up * 0.75, from + out, up);
    c.quadraticCurveTo(from + out * 0.5, up * 0.5, from + 0.08, 0);
    c.closePath();
    c.fill();
  }
  c.restore();
}
