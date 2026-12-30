/**
 * The box: wood, tied with rope, a paper label, a smudged red stamp over the
 * label's foot, the address on a tag and a number in chalk. It is the same
 * box in every episode: only the number changes, so nothing else here takes
 * an argument.
 *
 * Here is what is on its front, drawn flat about its foot's middle (0, 0), in
 * den units. Its bare wood is in box-wood.ts; box-in-view.ts puts it all
 * together as it is seen.
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { newCanvas, paintProp, put, type Picture } from "../engine/paint";
import { frontWood, paintBow, paintWood } from "./box-wood";

const DENSE = 10;
/** The label's paper: a little curled, a bite out of one corner. */
const paperArt = `<path d="M-36.4 -57L14.4 -57.6L15.6 -25.6L10 -22L-35.4 -21.2Z" fill="${INK}" opacity=".2" transform="translate(1.2 1.8)"/><path d="M-36.4 -57L14.4 -57.6L15.6 -25.6L10 -22L-35.4 -21.2Z" fill="#f4ead5" ${K} stroke-width="2.4" stroke-linejoin="round"/><path d="M15.6 -25.6L10 -22L9.4 -26.2Z" fill="#d8c9a6" ${K} stroke-width="1.8" stroke-linejoin="round"/>`;
/** The address: a small tag, its string tied to the left rope. */
const TAG = { x: -13, y: -10.4, turn: 2.5 } as const;
const tagArt = `<path d="M-43 -17c3 6 6 7 11 6" fill="none" ${K} stroke-width="2.6" stroke-linecap="round"/><path d="M-43 -17c3 6 6 7 11 6" fill="none" stroke="#dcbb7e" stroke-width="1.3" stroke-linecap="round"/>
<g transform="translate(${TAG.x} ${TAG.y}) rotate(${TAG.turn})"><path d="M-22 0L-17 -7.8H18V7.8H-17Z" fill="${INK}" opacity=".2" transform="translate(1 1.4)"/><path d="M-22 0L-17 -7.8H18V7.8H-17Z" fill="#e9c98f" ${K} stroke-width="2.2" stroke-linejoin="round"/><circle cx="-17.4" r="1.5" fill="#7d5231" ${K} stroke-width="1.4"/></g>`;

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
/** The same luck in every take. */
const luck = (seed: number) => () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647;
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
  const next = luck(seed);
  for (let i = 0; i < w * h * share; i++) {
    c.globalAlpha = 0.25 + next() * 0.55;
    c.beginPath();
    c.arc(x + next() * w, y + next() * h, 0.12 + next() * 0.34, 0, 7);
    c.fill();
  }
  c.restore();
}
/** One layer in the box's own units, over the same piece of it as `like`. */
export function layerLike(like: Picture) {
  const { canvas, c } = newCanvas(like.canvas.width, like.canvas.height);
  c.scale(canvas.width / like.w, canvas.height / like.h);
  c.translate(-like.x, -like.y);
  return { canvas, c, picture: { ...like, canvas } };
}

/** Print at the label's foot, as pen strokes in boxes half as wide as tall. */
const LAST_LINE = [
  "M.03 1L.2 .06H.3L.47 1M.1 .7H.4",
  "M.1 0V.91H.44",
  "M.1 .24Q.1 .08 .25 .08Q.4 .08 .4 .24V.76Q.4 .92 .25 .92Q.1 .92 .1 .76Z",
  "M.09 1V.04L.41 .96V0",
  "M.44 .09H.1V.91H.44M.1 .5H.37",
];
function lastLineOn(c: CanvasRenderingContext2D) {
  const tall = 7,
    step = 4.9;
  c.save();
  c.translate(-10.4, -28.4);
  c.rotate((-1.6 * Math.PI) / 180);
  c.translate((-step * LAST_LINE.length) / 2, -tall);
  c.strokeStyle = "#1b1512";
  c.lineWidth = 0.19;
  // (A sharp corner would reach out from under the stamp.)
  c.lineJoin = "round";
  LAST_LINE.forEach((letter, i) => {
    c.save();
    c.translate(i * step, 0);
    c.scale(tall, tall);
    c.stroke(new Path2D(letter));
    c.restore();
  });
  c.restore();
}
/** The lost-property office's stamp: a slab of wet red, its words left bare,
 *  dragged to the right before it dried. Nothing shows through it. */
const STAMP = { x: -10.4, y: -31.8, wide: 47, tall: 11.6, turn: -4 } as const;
function stampOn(body: Picture) {
  const { c, picture } = layerLike(body);
  const { x, y, wide, tall, turn } = STAMP;
  const RED = "#c3202f",
    BARE = "#f0cfc0";
  c.save();
  c.translate(x, y);
  c.rotate((turn * Math.PI) / 180);
  // The smear it was dragged into.
  c.save();
  c.filter = "blur(7px)";
  c.fillStyle = RED;
  c.globalAlpha = 0.45;
  c.fillRect(wide / 2 - 3, -tall / 2 + 1, 6, tall - 2.4);
  c.restore();
  c.fillStyle = RED;
  c.beginPath();
  c.roundRect(-wide / 2, -tall / 2, wide, tall, 1);
  c.fill();
  c.strokeStyle = BARE;
  c.globalAlpha = 0.75;
  c.lineWidth = 0.5;
  c.strokeRect(-wide / 2 + 1.2, -tall / 2 + 1.2, wide - 2.4, tall - 2.4);
  c.restore();
  // Its words, struck twice and wiped while wet: a stamp was here, and nobody
  // can say what it said, not even with the picture held still.
  c.save();
  c.translate(x, y);
  c.rotate((turn * Math.PI) / 180);
  c.font = "6.6px Anton";
  c.letterSpacing = "0px";
  c.textAlign = "left";
  c.fillStyle = BARE;
  const SPREAD = 0.45,
    COPIES = 24,
    /** How far a letter is wiped along, and up or down with it. */
    WIPED = 2.5,
    STRIKES = [
      { along: 0, down: 0 },
      { along: 1.5, down: -0.9 },
    ];
  const letters = [..."LOST PROPERTY"].map((letter) => ({
    letter,
    wide: c.measureText(letter).width + SPREAD,
  }));
  let at = -letters.reduce((sum, l) => sum + l.wide, 0) / 2;
  letters.forEach(({ letter, wide }, i) => {
    const drag = WIPED + i * 0.12,
      sinks = i % 2 ? 1 : -0.8;
    for (const { along, down } of STRIKES)
      for (let n = 0; n < COPIES; n++) {
        const k = n / COPIES;
        c.globalAlpha = 0.07 * (1 - 0.6 * k);
        c.fillText(
          letter,
          at + along + drag * (k - 0.4),
          2.8 + down + sinks * k,
        );
      }
    c.globalAlpha = 1;
    at += wide;
  });
  c.restore();
  // Uneven ink: darker and paler flecks laid on, never holes.
  c.save();
  c.globalCompositeOperation = "source-atop";
  const next = luck(77);
  for (let i = 0; i < 420; i++) {
    c.globalAlpha = 0.12 + next() * 0.3;
    c.fillStyle = next() < 0.5 ? "#a5172a" : "#e2685f";
    c.beginPath();
    c.arc(-36 + next() * 52, -40 + next() * 17, 0.12 + next() * 0.4, 0, 7);
    c.fill();
  }
  c.restore();
  return picture;
}
/** The address, by hand: each letter a little off the line. */
function addressOn(c: CanvasRenderingContext2D) {
  const next = luck(19);
  const write = (text: string, x: number, y: number) => {
    let at = x;
    c.font = "600 7.6px Archivo";
    c.letterSpacing = "0px";
    for (const letter of text) {
      c.save();
      c.translate(at, y + (next() - 0.5) * 0.7);
      c.rotate((next() - 0.5) * 0.16);
      c.transform(1, 0, -0.16, 1, 0, 0);
      c.fillText(letter, 0, 0);
      c.restore();
      at += c.measureText(letter).width * 0.94;
    }
  };
  c.save();
  c.translate(TAG.x, TAG.y);
  c.rotate((TAG.turn * Math.PI) / 180);
  c.fillStyle = "#33231c";
  c.textAlign = "left";
  write("to the", -11.5, -0.9);
  write("last door", -14, 6);
  c.restore();
}
/** The chalk's strokes for each digit, in a box 1 wide and 1 tall. */
export const CHALK: Record<string, string> = {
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
/** Where each digit of that number stands, between the label and the right
 *  rope: the corner of its box and how large that is. */
export function digitsOf(number: number) {
  const digits = String(number).split(""),
    tall = 25,
    wide = digits.length > 1 ? 9 : 12,
    span = digits.length * wide + (digits.length - 1) * 2;
  return digits.map((digit, i) => ({
    ...{ digit, wide, tall },
    x: 26.6 - span / 2 + i * (wide + 2),
    y: -33 + i * -0.8,
  }));
}
/** The number alone, on a sheet like the front's. */
export function chalkOn(body: Picture, number: number) {
  const { c, picture } = layerLike(body);
  digitsOf(number).forEach(({ digit, x, y, wide, tall }) => {
    c.save();
    c.translate(x, y);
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

/** Everything on its front, on its planks. */
async function paintFront(number?: number): Promise<Picture> {
  const wood = await frontWood();
  const paper = await paintProp("box label", thinInk(paperArt), DENSE);
  const tag = await paintProp("box tag", thinInk(tagArt), DENSE);
  const { c, picture } = layerLike(wood);
  put(c, wood);
  if (number !== undefined) put(c, chalkOn(wood, number));
  put(c, tag);
  addressOn(c);
  put(c, paper);
  words(
    c,
    "DO NOT",
    { x: -10.8, y: -47.8, size: 9.2, turn: -1.6, spread: 0.9 },
    "#1b1512",
  );
  words(
    c,
    "OPEN",
    { x: -10.4, y: -38.4, size: 9.2, turn: -1.6, spread: 2.2 },
    "#1b1512",
  );
  lastLineOn(c);
  put(c, stampOn(wood));
  return picture;
}
/** The box with its number, or with none yet: each of its sides flat, and one
 *  bow. */
export async function paintBox(number?: number) {
  return {
    sides: { ...(await paintWood()), front: await paintFront(number) },
    bow: await paintBow(),
  };
}
export type Box = Awaited<ReturnType<typeof paintBox>>;
