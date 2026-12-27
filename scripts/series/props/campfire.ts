/** A small campfire: three logs, a ring of stones and flames that lick and
 *  lean, never flash. Drawn about its middle, on the ground. */
import { K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { paintProp, put } from "../engine/paint";

const stone = (x: number, y: number, s: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${9 * s}" ry="${6 * s}" fill="#8f877c" ${K} stroke-width="3"/><path d="M${x - 5 * s} ${y - 2 * s}c2 -2 5 -3 8 -2" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>`;
const log = (x: number, y: number, turn: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-30" y="-6" width="60" height="12" rx="5" fill="#74492c" ${K} stroke-width="3.4"/><ellipse cx="28" cy="0" rx="4.6" ry="6" fill="#d3a06a" ${K} stroke-width="3"/><path d="M-22 -1h38" ${K} stroke-width="1.8" stroke-opacity=".5"/></g>`;
const BACK = [
  [-30, -9, 0.8],
  [-10, -14, 0.8],
  [13, -14, 0.85],
  [33, -8, 0.8],
];
const FRONT = [
  [-39, 1, 1],
  [-24, 9, 1.05],
  [-2, 12, 1.1],
  [21, 10, 1],
  [39, 2, 1],
];
/** One tongue of flame: a leaning drop, `tall` high. */
function tongue(
  c: CanvasRenderingContext2D,
  x: number,
  wide: number,
  tall: number,
  lean: number,
  color: string,
) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - wide, -4);
  c.bezierCurveTo(
    x - wide * 1.3,
    -tall * 0.42,
    x - wide * 0.1 + lean * 0.5,
    -tall * 0.6,
    x + lean,
    -tall,
  );
  c.bezierCurveTo(
    x + wide * 0.5 + lean * 0.6,
    -tall * 0.6,
    x + wide * 1.35,
    -tall * 0.4,
    x + wide,
    -4,
  );
  c.quadraticCurveTo(x, 6, x - wide, -4);
  c.fill();
}
export async function paintCampfire() {
  const back = await paintProp(
    "fire back",
    thinInk(BACK.map(([x, y, s]) => stone(x, y, s)).join("")),
    6,
  );
  const front = await paintProp(
    "fire front",
    thinInk(
      log(-6, -4, -14) +
        log(7, -3, 16) +
        FRONT.map(([x, y, s]) => stone(x, y, s)).join(""),
    ),
    6,
  );
  return (
    c: CanvasRenderingContext2D,
    t: number,
    x: number,
    y: number,
    power: number,
  ) => {
    c.save();
    c.translate(x, y);
    put(c, back);
    if (power > 0) {
      c.save();
      c.scale(0.6 + 0.4 * power, power);
      for (const [color, k] of [
        ["#e4572e", 1],
        ["#f79a34", 0.76],
        ["#ffe08a", 0.46],
      ] as const)
        [-13, 12, 0].forEach((at, i) => {
          const lick = Math.sin(t * (4.1 + i) + i * 2) * 0.5 + 0.5;
          tongue(
            c,
            at * k,
            13 * k,
            (i === 2 ? 74 : 46) * k * (0.86 + 0.18 * lick),
            Math.sin(t * 2.6 + i * 1.8) * 7 * k,
            color,
          );
        });
      c.restore();
    }
    put(c, front);
    c.restore();
  };
}
