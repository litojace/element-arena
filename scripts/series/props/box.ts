/**
 * The box: wood, tied with rope, a paper label, a smudged red stamp over the
 * label's foot and a number in chalk. It is the same box in every episode:
 * only the number changes, so nothing else here takes an argument.
 *
 * Drawn about its foot's middle (0, 0), in den units.
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { newCanvas, paintProp, put, type Picture } from "../engine/paint";

export const BOX = { half: 50, tall: 58, lid: 12, depth: 9 } as const;
const DENSE = 10;
const TOP = -(BOX.tall + BOX.lid);
/** Where the two ropes go round it. */
const ROPES = [-43, 43] as const;

const planks = [-58, -39, -20];
const bodyArt = () => {
  const { half, tall } = BOX;
  return `<rect x="${-half}" y="${-tall}" width="${half * 2}" height="${tall}" fill="#b27a45" ${K} stroke-width="3.6" stroke-linejoin="round"/>
<path d="M${-half} -39h${half * 2}M${-half} -20h${half * 2}" ${K} stroke-width="2.6" stroke-opacity=".75"/>
<path d="${planks.map((y) => `M${-half + 3} ${y + 3}h${half * 2 - 6}`).join("")}" stroke="#fff" stroke-opacity=".3" stroke-width="1.6"/>
<path d="M-46 -50c16 2 30-2 44 0M10 -47c12 2 22 0 34 1M-44 -30c10-2 22 2 34 0M14 -28c10 2 18-1 30 0M-40 -10c14 2 26-2 42 0M16 -8c8 1 18-1 26 0" fill="none" ${K} stroke-width="1.6" stroke-opacity=".32" stroke-linecap="round"/>
<path d="M-31 -29a3.4 2.4 0 1 0 6.8 0a3.4 2.4 0 1 0-6.8 0M-4 -10a3 2.2 0 1 0 6 0a3 2.2 0 1 0-6 0" fill="none" ${K} stroke-width="1.6" stroke-opacity=".45"/>
<path d="M${-half} -5h${half * 2}v5h${-half * 2}Z" fill="${INK}" opacity=".16"/>${ropes(-tall, 0)}`;
};
/** A length of each rope between two heights: ink, twist, light. */
const ropes = (from: number, to: number) =>
  ROPES.map(
    (x) =>
      `<path d="M${x} ${from}V${to}" fill="none" ${K} stroke-width="8"/><path d="M${x} ${from}V${to}" fill="none" stroke="#dcbb7e" stroke-width="5"/><path d="M${x} ${from}V${to}" fill="none" stroke="#9a6f3a" stroke-width="5" stroke-dasharray="1.5 2.6"/>`,
  ).join("");
const lidArt = () => {
  const { half, lid, depth } = BOX;
  const front = TOP,
    out = half + 3,
    back = half - 5;
  const over = ROPES.map((x) => {
    const d = `M${x} ${front + 1}L${x * 0.9} ${front - depth}`;
    return `<path d="${d}" fill="none" ${K} stroke-width="8"/><path d="${d}" fill="none" stroke="#dcbb7e" stroke-width="5"/><path d="${d}" fill="none" stroke="#9a6f3a" stroke-width="5" stroke-dasharray="1.5 2.6"/>`;
  }).join("");
  return `<path d="M${-out} ${front}L${-back} ${front - depth}H${back}L${out} ${front}Z" fill="#cd985d" ${K} stroke-width="3.2" stroke-linejoin="round"/>
<path d="M${-out + 5} ${front - 4.4}H${out - 5}" ${K} stroke-width="1.8" stroke-opacity=".45"/>${over}
<rect x="${-out}" y="${front}" width="${out * 2}" height="${lid}" rx="1.5" fill="#a56d3a" ${K} stroke-width="3.6"/>
<path d="M${-out + 3} ${front + 3}h${out * 2 - 6}" stroke="#fff" stroke-opacity=".32" stroke-width="1.8"/>
<path d="M-44 ${front + 8}c18 1 34-2 50 0s26 0 40-1" fill="none" ${K} stroke-width="1.5" stroke-opacity=".35" stroke-linecap="round"/>${ropes(front, front + lid)}
<path d="M${-out} ${front + lid + 0.8}h${out * 2}" ${K} stroke-width="2.4" stroke-opacity=".5"/>
${ROPES.map((x) => `<g transform="translate(${x} ${front + 5})"><path d="M0 0c-9-8-13-1-9 3s7 0 9-3c9-8 13-1 9 3s-7 0-9-3Z" fill="#dcbb7e" ${K} stroke-width="2.2" stroke-linejoin="round"/><path d="M0 1l-5 9M0 1l5 8" fill="none" ${K} stroke-width="4.4" stroke-linecap="round"/><path d="M0 1l-5 9M0 1l5 8" fill="none" stroke="#dcbb7e" stroke-width="2.4" stroke-linecap="round"/><circle r="3" fill="#c9a46a" ${K} stroke-width="2"/></g>`).join("")}`;
};
/** The label's paper: a little curled, a bite out of one corner. */
const paperArt = `<path d="M-36.4 -54.6L14.4 -56L15.6 -26.8L10 -23.4L-35.4 -22.6Z" fill="${INK}" opacity=".2" transform="translate(1.2 1.8)"/><path d="M-36.4 -54.6L14.4 -56L15.6 -26.8L10 -23.4L-35.4 -22.6Z" fill="#f4ead5" ${K} stroke-width="2.4" stroke-linejoin="round"/><path d="M15.6 -26.8L10 -23.4L9.4 -27.6Z" fill="#d8c9a6" ${K} stroke-width="1.8" stroke-linejoin="round"/>`;

/** Words painted on the box, each on its own tilt. */
function words(
  c: CanvasRenderingContext2D,
  text: string,
  at: { x: number; y: number; size: number; turn: number; spread?: number },
  color: string,
) {
  c.save();
  c.translate(at.x, at.y);
  c.rotate((at.turn * Math.PI) / 180);
  c.font = `${at.size}px Anton`;
  c.letterSpacing = `${at.spread ?? 0}px`;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.fillStyle = color;
  c.fillText(text, 0, 0);
  c.restore();
}
/** Rubs flecks out of what `c` holds: worn ink, dry chalk. */
function wear(
  c: CanvasRenderingContext2D,
  box: readonly [number, number, number, number],
  share: number,
  seed: number,
) {
  c.save();
  c.globalCompositeOperation = "destination-out";
  const [x, y, w, h] = box;
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < w * h * share; i++) {
    c.globalAlpha = 0.25 + next() * 0.55;
    c.beginPath();
    c.arc(x + next() * w, y + next() * h, 0.12 + next() * 0.34, 0, 7);
    c.fill();
  }
  c.restore();
}
/** One layer in the box's own units, over the same piece of it as `like`. */
function layerLike(like: Picture) {
  const { canvas, c } = newCanvas(like.canvas.width, like.canvas.height);
  c.scale(canvas.width / like.w, canvas.height / like.h);
  c.translate(-like.x, -like.y);
  return { canvas, c, picture: { ...like, canvas } };
}

function stampOn(body: Picture) {
  const { c, picture } = layerLike(body);
  const RED = "#c3202f";
  c.save();
  c.translate(-10.6, -23.4);
  c.rotate((-5 * Math.PI) / 180);
  c.strokeStyle = RED;
  c.lineWidth = 1.3;
  c.strokeRect(-25, -5.6, 50, 11.2);
  c.lineWidth = 0.6;
  c.strokeRect(-23.6, -4.2, 47.2, 8.4);
  c.restore();
  words(
    c,
    "TO THE LAST DOOR",
    { x: -10.4, y: -21.2, size: 5.9, turn: -5, spread: 0.3 },
    RED,
  );
  // Dragged while it was wet: the right end is a smear.
  c.save();
  c.globalAlpha = 0.3;
  c.filter = "blur(8px)";
  c.fillStyle = RED;
  c.beginPath();
  c.ellipse(11, -24.6, 7, 3.6, -0.2, 0, 7);
  c.fill();
  c.restore();
  wear(c, [-38, -32, 56, 18], 0.55, 77);
  return picture;
}
/** The chalk's strokes for each digit, in a box 1 wide and 1 tall. */
const CHALK: Record<string, string> = {
  "0": "M.55 .03C.1 .02 .02 .98 .5 .98C.98 .96 .96 .04 .5 .05",
  "1": "M.2 .24L.55 .02L.52 .99",
  "2": "M.1 .24C.2 -.08 .94 0 .82 .36C.76 .56 .3 .74 .1 .97L.92 .93",
  "3": "M.14 .1C.5 -.08 .92 .08 .76 .34C.66 .48 .5 .47 .4 .47C.8 .46 1 .7 .76 .9C.52 1.06 .2 .96 .08 .82",
  "4": "M.66 .98L.7 .02L.08 .68L.96 .64",
  "5": "M.86 .04L.26 .06L.2 .46C.6 .3 .98 .5 .84 .8C.7 1.04 .26 1.02 .1 .84",
  "6": "M.8 .06C.3 .14 .04 .56 .16 .82C.34 1.08 .88 1 .86 .7C.8 .44 .3 .46 .16 .74",
  "7": "M.08 .07L.92 .04C.66 .34 .48 .64 .42 .98",
  "8": "M.8 .16C.6 -.08 .12 .04 .2 .3C.32 .54 .9 .56 .84 .82C.7 1.08 .12 1.02 .16 .76C.24 .52 .82 .46 .8 .16",
  "9": "M.84 .3C.8 -.06 .16 -.04 .16 .28C.2 .58 .78 .54 .84 .22C.86 .5 .8 .8 .66 .99",
};
function chalkOn(body: Picture, number: number) {
  const { c, picture } = layerLike(body);
  const digits = String(number).split("");
  const tall = 25,
    wide = digits.length > 1 ? 9 : 12;
  const span = digits.length * wide + (digits.length - 1) * 2;
  digits.forEach((digit, i) => {
    c.save();
    // Between the label and the right rope.
    c.translate(27.5 - span / 2 + i * (wide + 2), -33 + i * -0.8);
    c.scale(wide, tall);
    const stroke = new Path2D(CHALK[digit]);
    c.lineCap = c.lineJoin = "round";
    c.strokeStyle = "#fbf7ea";
    for (const [width, alpha] of [
      [0.3, 0.35],
      [0.22, 0.95],
    ]) {
      c.lineWidth = width;
      c.globalAlpha = alpha;
      c.stroke(stroke);
    }
    c.restore();
  });
  wear(c, [14, -36, 28, 32], 0.9, 41);
  return picture;
}

/** The box with its number: the body, and the lid apart, so it can rattle. */
export async function paintBox(number: number) {
  const body = await paintProp("box", thinInk(bodyArt()), DENSE);
  const lid = await paintProp("box lid", thinInk(lidArt()), DENSE);
  const paper = await paintProp("box label", thinInk(paperArt), DENSE);
  const { c, picture } = layerLike(body);
  put(c, body);
  put(c, chalkOn(body, number));
  put(c, paper);
  words(
    c,
    "DO NOT",
    { x: -10.8, y: -44, size: 9.6, turn: -1.6, spread: 0.9 },
    "#1b1512",
  );
  words(
    c,
    "OPEN",
    { x: -10.4, y: -32.6, size: 9.6, turn: -1.6, spread: 2.2 },
    "#1b1512",
  );
  put(c, stampOn(body));
  return { body: picture, lid };
}
export type Box = Awaited<ReturnType<typeof paintBox>>;
