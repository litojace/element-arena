/**
 * The faces of the Medal Moods stickers (art-medal-moods.ts), drawn on a
 * medal's middle, (0, 0), about 120 units wide. Big and few-lined: they are
 * read at 44 px over a fighter's head.
 */
import { drop, star } from "./marks";

type Ctx = CanvasRenderingContext2D;

const EYE = 27;
const CREAM = "#ffffff";

/** The dark a medal's face is drawn in: its own metal's, near black. */
export type FaceInk = string;

function line(c: Ctx, ink: string, width: number) {
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}

function oval(c: Ctx, x: number, y: number, rx: number, ry: number) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

/** Both sides of a face: -1 its left as we see it, 1 its right. */
const eachSide = (draw: (side: -1 | 1) => void) => {
  draw(-1);
  draw(1);
};

const cheeks = (c: Ctx, colour: string, y = 20) =>
  eachSide((side) => {
    c.save();
    c.globalAlpha = 0.7;
    oval(c, side * 46, y, 11, 7);
    c.fillStyle = colour;
    c.fill();
    c.restore();
  });

/** An open, laughing mouth with its tongue, `w` wide. */
function laugh(c: Ctx, ink: string, y: number, w: number, h: number) {
  const mouth = () => {
    c.beginPath();
    c.moveTo(-w / 2, y);
    c.quadraticCurveTo(0, y + 5, w / 2, y);
    c.bezierCurveTo(w / 2, y + h * 0.8, w * 0.25, y + h, 0, y + h);
    c.bezierCurveTo(-w * 0.25, y + h, -w / 2, y + h * 0.8, -w / 2, y);
    c.closePath();
  };
  mouth();
  c.fillStyle = "#7a1f35";
  c.fill();
  c.save();
  mouth();
  c.clip();
  oval(c, 0, y + h, w * 0.34, h * 0.42);
  c.fillStyle = "#ff8fa0";
  c.fill();
  c.restore();
  mouth();
  line(c, ink, 5);
}

/** Half-lidded, one brow up, a smirk to one side: it knows. */
export function smug(c: Ctx, ink: FaceInk) {
  cheeks(c, "#ff9a5c");
  eachSide((side) => {
    const x = side * EYE;
    c.save();
    // Only the eye's lower half shows under its lid.
    c.beginPath();
    c.rect(x - 20, -9, 40, 40);
    c.clip();
    oval(c, x, -6, 13, 17);
    c.fillStyle = ink;
    c.fill();
    oval(c, x + 4, -3, 4, 4);
    c.fillStyle = CREAM;
    c.fill();
    c.restore();
    c.beginPath();
    c.moveTo(x - 17, -9);
    c.lineTo(x + 17, -9);
    line(c, ink, 7);
    c.beginPath();
    const up = side > 0 ? -33 : -25;
    c.moveTo(x - 14, up + (side > 0 ? 3 : 2));
    c.quadraticCurveTo(x, up - (side > 0 ? 9 : 2), x + 14, up + 2);
    line(c, ink, 6);
  });
  c.beginPath();
  c.moveTo(-17, 27);
  c.quadraticCurveTo(8, 40, 27, 20);
  c.moveTo(22, 15);
  c.quadraticCurveTo(29, 17, 32, 23);
  line(c, ink, 6.5);
}

/** Shut, curved eyes streaming with joy over a wobbling, open smile. */
export function happyTears(c: Ctx, ink: FaceInk) {
  cheeks(c, "#ff8fb4", 24);
  eachSide((side) => {
    const x = side * EYE;
    // The stream first: the shut lid lies over where it starts.
    c.beginPath();
    c.moveTo(x - 8, 0);
    c.bezierCurveTo(x - 7, 16, x - 9 + side * 6, 26, x - 10 + side * 8, 42);
    c.arc(x + side * 8, 42, 10, Math.PI, 0, true);
    c.bezierCurveTo(x + 9 + side * 6, 26, x + 7, 16, x + 8, 0);
    c.closePath();
    c.save();
    c.fillStyle = "#e6f8ff";
    c.fill();
    line(c, "#1f66b0", 3);
    c.restore();
    c.beginPath();
    c.moveTo(x - 17, 2);
    c.quadraticCurveTo(x, -22, x + 17, 2);
    line(c, ink, 7.5);
    c.beginPath();
    c.moveTo(x - side * 13, -32);
    c.lineTo(x + side * 11, -26);
    line(c, ink, 6);
  });
  laugh(c, ink, 16, 34, 27);
}

/** Stars for eyes and a mouth that forgot to close. */
export function starstruck(c: Ctx, ink: FaceInk) {
  cheeks(c, "#ff7fc4", 22);
  eachSide((side) => {
    star(c, side * EYE, -10, 19, side * 0.12);
    oval(c, side * EYE - 5, -16, 3, 3);
    c.fillStyle = CREAM;
    c.fill();
  });
  laugh(c, ink, 17, 36, 31);
}

/** One eye squeezed shut, a crooked grin and a drop of sweat: it tried. */
export function sheepish(c: Ctx, ink: FaceInk) {
  cheeks(c, "#f0705a");
  oval(c, -EYE, -6, 12, 15);
  c.fillStyle = ink;
  c.fill();
  oval(c, -EYE + 4, -12, 4.6, 4.6);
  c.fillStyle = CREAM;
  c.fill();
  oval(c, -EYE - 4, 1, 2.4, 2.4);
  c.fill();
  c.beginPath();
  c.moveTo(EYE + 13, -17);
  c.lineTo(EYE - 11, -6);
  c.lineTo(EYE + 13, 5);
  line(c, ink, 7);
  eachSide((side) => {
    c.beginPath();
    c.moveTo(side * (EYE - 11), -34);
    c.lineTo(side * (EYE + 12), -28);
    line(c, ink, 6);
  });
  // Teeth together, flat, rounded at the ends.
  c.save();
  c.rotate(-0.07);
  c.beginPath();
  c.roundRect(-23, 17, 46, 20, 10);
  c.fillStyle = CREAM;
  c.fill();
  c.beginPath();
  for (const x of [-8, 8]) {
    c.moveTo(x, 18);
    c.lineTo(x, 36);
  }
  c.moveTo(-22, 27);
  c.lineTo(22, 27);
  line(c, ink, 2.6);
  c.beginPath();
  c.roundRect(-23, 17, 46, 20, 10);
  line(c, ink, 5);
  c.restore();
  drop(c, 68, -44, 18, 0.3);
}
