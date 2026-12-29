/** What comes out of the flour sack: thin jets where its stitches jump, then two
 *  flaps of its cloth and its threads. The flour itself is flour-burst.ts. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

/** Where a stitch gives, from the sack's foot in cm, which way the flour
 *  shoots, in degrees from up, and how late. */
const STITCHES = [
  { x: 47, up: 34, way: 82, late: 0 },
  { x: -50, up: 58, way: -78, late: 0.09 },
  { x: 42, up: 72, way: 58, late: 0.18 },
  { x: -40, up: 26, way: -104, late: 0.24 },
] as const;
const CM = 0.01;
/** `age` seconds since the first of them jumped. */
export function drawStitchJets(c: Pen, lens: Lens, foot: Place, age: number) {
  for (const [i, { x, up, way, late }] of STITCHES.entries()) {
    const own = age - late;
    if (own <= 0) continue;
    const at = lands(lens, {
        ...foot,
        x: foot.x + x * CM,
        up: foot.up + up * CM,
      }),
      long = at.size * 0.42 * ease(own, 0, 0.12),
      luck = rng(500 + i);
    c.save();
    c.translate(at.x, at.y);
    c.rotate((way * Math.PI) / 180);
    for (let n = 0; n < 16; n++) {
      const k = (luck() + own * (3 + luck())) % 1,
        r = at.size * (0.012 + 0.05 * k);
      c.globalAlpha = 0.9 * (1 - k) * ease(own, 0, 0.05);
      c.fillStyle = n % 3 ? "#fffdf8" : "#eadfd4";
      c.beginPath();
      c.arc((luck() - 0.5) * long * 0.5 * k, -long * k, r, 0, 7);
      c.fill();
    }
    // The two ends of the thread that held there.
    c.globalAlpha = 1;
    Object.assign(c, { strokeStyle: "#6b4a26", lineCap: "round" });
    c.lineWidth = Math.max(1.5, at.size * 0.007);
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(side * at.size * 0.022, 0);
      c.quadraticCurveTo(
        ...([side * at.size * 0.05, -at.size * 0.03] as const),
        ...([side * at.size * 0.03, -at.size * 0.07] as const),
      );
      c.stroke();
    }
    c.restore();
  }
}
/** A torn piece of burlap, one unit of it `size` pixels. */
function flap(c: Pen, size: number, lit: boolean) {
  c.beginPath();
  for (const [x, y] of [
    [-0.19, -0.22],
    [-0.05, -0.24],
    [0.1, -0.21],
    [0.2, -0.17],
    [0.18, 0],
    [0.2, 0.15],
    [0.12, 0.13],
    [0.08, 0.21],
    [0.01, 0.16],
    [-0.04, 0.22],
    [-0.11, 0.17],
    [-0.18, 0.2],
    [-0.17, 0],
  ])
    c.lineTo(x * size, y * size);
  c.closePath();
  Object.assign(c, { lineJoin: "round", strokeStyle: "#5a3d20" });
  c.fillStyle = lit ? "#e3c795" : "#b08a58";
  c.fill();
  c.lineWidth = size * 0.014;
  c.stroke();
  c.save();
  c.clip();
  Object.assign(c, { strokeStyle: "#8f6a3e", lineWidth: size * 0.01 });
  c.globalAlpha *= 0.6;
  c.beginPath();
  for (let i = -3; i <= 3; i++) {
    c.moveTo(-0.3 * size, i * 0.08 * size);
    c.lineTo(0.3 * size, (i * 0.08 + 0.03) * size);
    c.moveTo(i * 0.08 * size, -0.3 * size);
    c.lineTo((i * 0.08 - 0.03) * size, 0.3 * size);
  }
  c.stroke();
  c.restore();
}
const FLAPS = [
  { from: -0.22, x: -1.2, y: 1.8, up: 3.4, spins: -7, big: 1 },
  { from: 0.2, x: 2.1, y: 2.4, up: 3.1, spins: 6, big: 0.9 },
  { from: 0.02, x: 0.35, y: 1.2, up: 3.6, spins: 9, big: 0.45 },
] as const;
/** `age` seconds after it burst: they fly out before the white. */
export function drawFlaps(c: Pen, lens: Lens, from: Place, age: number) {
  if (age <= 0.03) return;
  for (const { from: aside, x, y, up, spins, big } of FLAPS) {
    const at = lands(lens, {
        x: from.x + aside + x * age,
        y: from.y + y * age,
        up: from.up + up * age - 2.6 * age ** 2,
      }),
      turned = Math.cos(age * spins * 1.4);
    c.save();
    c.translate(at.x, at.y);
    c.rotate(age * spins);
    // (It tumbles: seen thinner, then from its other side.)
    c.scale(1, 0.35 + 0.65 * Math.abs(turned));
    flap(c, at.size * big, turned > 0);
    c.restore();
  }
}
