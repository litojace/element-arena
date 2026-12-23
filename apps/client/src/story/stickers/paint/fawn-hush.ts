/**
 * Fawnfare's "hic", drawn over a figure without its mouth, cheeks and near
 * foreleg (fawn-figure.ts `without`): one hoof clapped over the mouth, the
 * cheeks full of air. One, not two: a pair side by side under the nose
 * reads as a moustache at a chat bubble's size, and the rig's own hush, its
 * forelegs crossed, as praying hands.
 */
import { mixHex as mix } from "../../../champion-markings";
import { chime } from "../../fawnfare/dress";

type Ctx = CanvasRenderingContext2D;

const EDGE = chime.palette.dark;
const LINE = 3;
/** A foreleg's width at the wrist; the rest is measured by it. */
const LEG = 24;

/** Its hushed mouth, middle at (x, y), in the sticker's units. */
export function hush(c: Ctx, x: number, y: number) {
  for (const side of [-1, 1]) puffedCheek(c, x + side * 40, y - 3, 18);
  foreleg(c, [x + 48, y + 54], [x + 5, y + 14], -0.5);
}

function puffedCheek(c: Ctx, x: number, y: number, r: number) {
  const { light, mid } = chime.palette;
  const round = c.createRadialGradient(
    x - r * 0.3,
    y - r * 0.4,
    r * 0.1,
    x,
    y,
    r * 1.2,
  );
  round.addColorStop(0, light);
  round.addColorStop(1, mid);
  c.beginPath();
  c.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2);
  fillAndEdge(c, round);
  c.beginPath();
  c.ellipse(x, y + r * 0.12, r * 0.55, r * 0.38, 0, 0, Math.PI * 2);
  c.fillStyle = "rgba(255, 120, 130, 0.5)";
  c.fill();
}

type Pt = readonly [number, number];

/** From the shoulder up to the hoof, turned `turn`: full there, slim at the
 * wrist. */
function foreleg(c: Ctx, shoulder: Pt, wrist: Pt, turn: number) {
  const [x0, y0] = shoulder,
    [x1, y1] = wrist;
  const along = Math.atan2(y1 - y0, x1 - x0),
    nx = -Math.sin(along),
    ny = Math.cos(along);
  /** A point off the leg's middle line: `t` along it, `d` to a side. */
  const off = (t: number, d: number): [number, number] => [
    x0 + (x1 - x0) * t + nx * d,
    y0 + (y1 - y0) * t + ny * d,
  ];
  const top = LEG * 0.82,
    knee = LEG * 0.56,
    end = LEG * 0.46;
  c.beginPath();
  c.moveTo(...off(0, top));
  c.quadraticCurveTo(...off(0.5, knee), ...off(1, end));
  c.lineTo(...off(1, -end));
  c.quadraticCurveTo(...off(0.5, -knee), ...off(0, -top));
  c.arc(x0, y0, top, along - Math.PI / 2, along + Math.PI / 2, true);
  c.closePath();
  const { light, mid, dark } = chime.palette;
  const coat = c.createLinearGradient(x0 - top, y0 - top, x0 + top, y0 + top);
  coat.addColorStop(0, mix(light, mid, 0.45));
  coat.addColorStop(0.6, mid);
  coat.addColorStop(1, mix(mid, dark, 0.2));
  fillAndEdge(c, coat);
  hoof(c, x1, y1, turn);
}

function hoof(c: Ctx, x: number, y: number, rot: number) {
  const r = LEG * 0.86;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  c.moveTo(-r * 0.86, r * 0.55);
  c.bezierCurveTo(-r * 1.45, -r * 1.3, r * 1.45, -r * 1.3, r * 0.86, r * 0.55);
  c.quadraticCurveTo(0, r * 0.95, -r * 0.86, r * 0.55);
  c.closePath();
  const { mid, hoof: horn } = chime.palette;
  // Between the coat and the horn: as dark as the horn, two under a nose
  // read as a moustache at a chat bubble's size.
  fillAndEdge(c, mix(horn, mid, 0.55), horn);
  c.beginPath();
  c.ellipse(-r * 0.35, -r * 0.35, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
  c.fillStyle = "rgba(255, 255, 255, 0.55)";
  c.fill();
  c.restore();
}

function fillAndEdge(c: Ctx, fill: string | CanvasGradient, edge = EDGE) {
  c.lineJoin = "round";
  c.lineWidth = LINE;
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = edge;
  c.stroke();
}
