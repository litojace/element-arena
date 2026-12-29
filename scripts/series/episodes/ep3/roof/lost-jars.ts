/** Coilemur's jars on their shelves: a glint on the glass, a lid of tin or
 *  cork, and in each what the tail brought home. */
import { INK, SEAM, type Pen } from "../../ep2/kitchen/materials";

type Rand = () => number;
/** One small thing in a jar, about (0, 0), some 5 cm wide. */
type Drawn = (c: Pen, r: Rand) => void;
const pick = <T>(r: Rand, from: readonly T[]) =>
  from[Math.floor(r() * from.length)];
const inked = (c: Pen, color: string) => {
  c.fillStyle = color;
  c.fill();
  c.lineWidth = 0.6;
  c.stroke();
};
const round = (c: Pen, radius: number) => {
  c.beginPath();
  c.arc(0, 0, radius, 0, 7);
};
const button: Drawn = (c, r) => {
  round(c, 2.6);
  inked(c, pick(r, ["#ef6f7f", "#5bb7c9", "#f3c14b", "#8f7fd6"]));
  c.fillStyle = INK;
  for (const x of [-0.8, 0.8]) c.fillRect(x - 0.35, -0.35, 0.7, 0.7);
};
const bulb: Drawn = (c) => {
  c.beginPath();
  c.rect(-1.1, 1.6, 2.2, 2);
  inked(c, "#8c93ab");
  round(c, 2.5);
  inked(c, "#ffe79a");
  c.fillStyle = "#fffbe4";
  c.fillRect(-1.4, -1.3, 1, 1.2);
};
const cookie: Drawn = (c, r) => {
  round(c, 3);
  inked(c, "#d99a55");
  c.fillStyle = "#6b3a21";
  for (let i = 0; i < 4; i++)
    c.fillRect(-1.8 + r() * 3, -1.8 + r() * 3, 0.9, 0.9);
};
const nut: Drawn = (c) => {
  c.beginPath();
  for (let i = 0; i < 6; i++)
    c.lineTo(2.6 * Math.cos(i * 1.047), 2.6 * Math.sin(i * 1.047));
  c.closePath();
  inked(c, "#c3cbdc");
  c.fillStyle = INK;
  c.beginPath();
  c.arc(0, 0, 1, 0, 7);
  c.fill();
};
const key: Drawn = (c) => {
  c.beginPath();
  c.arc(-1.6, 0, 1.6, 0, 7);
  c.rect(0, -0.5, 3.4, 1);
  c.rect(2.2, 0.4, 1, 1.4);
  inked(c, "#e6b34a");
};
const FILLS: readonly Drawn[] = [button, bulb, cookie, nut, key];
const LIDS = ["#b9c1d6", "#c98f58", "#d9705f"] as const;

interface Jar {
  x: number;
  /** What it stands on, y down. */
  foot: number;
  wide: number;
  tall: number;
}
function drawJar(c: Pen, { x, foot, wide, tall }: Jar, fill: Drawn, r: Rand) {
  const top = foot - tall,
    glass = new Path2D();
  glass.roundRect(x, top + 3, wide, tall - 3, [5, 5, 3, 3]);
  c.fillStyle = "#6d5a63";
  c.fill(glass);
  c.save();
  c.clip(glass);
  // Heaped from the bottom, each a little out of line, up to where it is full.
  const full = top + tall * (0.32 + r() * 0.2);
  for (let y = foot - 3; y > full; y -= 4)
    for (let at = x + 2.6; at < x + wide; at += 4.8) {
      c.save();
      c.translate(at + r() * 1.6 - 0.8, y + r() * 1.4 - 0.7);
      c.rotate(r() * 6.3);
      fill(c, r);
      c.restore();
    }
  const side = c.createLinearGradient(x, 0, x + wide, 0);
  side.addColorStop(0, "rgba(214, 236, 255, .5)");
  side.addColorStop(0.3, "rgba(214, 236, 255, .1)");
  side.addColorStop(1, "rgba(44, 34, 84, .42)");
  c.fillStyle = side;
  c.fillRect(x, top, wide, tall);
  c.restore();
  c.lineWidth = SEAM;
  c.stroke(glass);
  c.strokeStyle = "rgba(255, 255, 255, .85)";
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(x + 3.2, top + 9);
  c.lineTo(x + 3.2, foot - 9);
  c.stroke();
  c.strokeStyle = INK;
  c.lineWidth = SEAM;
  c.fillStyle = pick(r, LIDS);
  c.beginPath();
  c.roundRect(x + 1, top - 1.5, wide - 2, 5.5, 1.6);
  c.fill();
  c.stroke();
  c.fillStyle = "rgba(255, 255, 255, .5)";
  c.fillRect(x + 3, top, wide * 0.4, 1.1);
}
/** A row of them on a shelf whose top is at `foot`: no two beside each other
 *  hold the same. */
export function drawJars(
  c: Pen,
  foot: number,
  [from, to]: readonly [number, number],
  r: Rand,
) {
  let i = Math.floor(r() * FILLS.length);
  c.save();
  c.strokeStyle = INK;
  c.lineCap = c.lineJoin = "round";
  for (let x = from; x < to; x += 25 + r() * 9) {
    drawJar(
      c,
      { x, foot, wide: 17 + r() * 6, tall: 23 + r() * 13 },
      FILLS[i++ % FILLS.length],
      r,
    );
  }
  c.restore();
}
