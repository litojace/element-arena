/**
 * Small props for the v8 store art's stories, drawn the way the game draws
 * (an ink line round a flat token colour): the stage gear of the open-mic
 * night. Positions and sizes are in px.
 */
import { EL, INK, PAPER, mix } from "../v7/kit";
import { token } from "../../app-store/compose";

const n = (v: number) => v.toFixed(0);
const ink = (w: number) =>
  `stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"`;

/** A music note, its head at (x, y), r across. */
export function note(x: number, y: number, r: number, fill: string, tilt = 0) {
  return `<g transform="rotate(${tilt} ${n(x)} ${n(y)})"><path d="M${n(x + r * 0.42)} ${n(y)} L${n(x + r * 0.42)} ${n(y - r * 2.2)} L${n(x + r * 1.5)} ${n(y - r * 1.7)} L${n(x + r * 1.5)} ${n(y - r * 1.1)} L${n(x + r * 0.42)} ${n(y - r * 1.6)}" fill="${fill}" ${ink(r * 0.16)}/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.62)}" ry="${n(r * 0.46)}" transform="rotate(-20 ${n(x)} ${n(y)})" fill="${fill}" ${ink(r * 0.16)}/></g>`;
}

/** A microphone on a stand: its foot at (x, y), h tall, leaning lean degrees. */
export function micStand(x: number, y: number, h: number, lean: number) {
  const w = h * 0.035;
  return `<g transform="rotate(${lean} ${n(x)} ${n(y)})"><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(h * 0.16)}" ry="${n(h * 0.04)}" fill="${token("ink-3")}" ${ink(w * 0.6)}/><line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y - h)}" stroke="${INK}" stroke-width="${n(w * 1.6)}" stroke-linecap="round"/><line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y - h)}" stroke="${token("ui-dim")}" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/><rect x="${n(x - h * 0.05)}" y="${n(y - h * 1.16)}" width="${n(h * 0.1)}" height="${n(h * 0.18)}" rx="${n(h * 0.03)}" fill="${token("ink-3")}" ${ink(w * 0.6)}/><circle cx="${n(x)}" cy="${n(y - h * 1.2)}" r="${n(h * 0.085)}" fill="${token("ui-dim")}" ${ink(w * 0.6)}/></g>`;
}

/** A speaker cabinet standing on (x, y): w wide, 1.5 w tall. */
export function speaker(x: number, y: number, w: number) {
  const h = w * 1.5;
  const cone = (cy: number, r: number) =>
    `<circle cx="${n(x)}" cy="${n(cy)}" r="${n(r)}" fill="${INK}" stroke="${token("ui-dim")}" stroke-width="${n(w * 0.03)}"/><circle cx="${n(x)}" cy="${n(cy)}" r="${n(r * 0.38)}" fill="${token("ink-3")}"/>`;
  return `<rect x="${n(x - w / 2)}" y="${n(y - h)}" width="${n(w)}" height="${n(h)}" rx="${n(w * 0.08)}" fill="${token("ink-3")}" ${ink(w * 0.035)}/>${cone(y - h * 0.34, w * 0.34)}${cone(y - h * 0.78, w * 0.2)}`;
}

/** A power cable sagging from (x1, y1) to a plug at (x2, y2). */
export function cable(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  sag: number,
  w: number,
) {
  const d = `M${n(x1)} ${n(y1)} Q${n((x1 + x2) / 2)} ${n(Math.max(y1, y2) + sag)} ${n(x2)} ${n(y2)}`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(w * 1.9)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${EL("electric")}" stroke-width="${n(w)}" stroke-linecap="round"/><rect x="${n(x2 - w * 2)}" y="${n(y2 - w * 2)}" width="${n(w * 4)}" height="${n(w * 4)}" rx="${n(w)}" fill="${PAPER}" ${ink(w * 0.5)}/>`;
}

/** A little lightning zap centred at (x, y). */
export function zap(x: number, y: number, r: number, tilt = 0) {
  const pts = [
    [0.1, -1],
    [-0.55, 0.1],
    [-0.05, 0.1],
    [-0.3, 1],
    [0.6, -0.25],
    [0.1, -0.25],
    [0.45, -1],
  ]
    .map(([a, b]) => `${n(x + a * r)},${n(y + b * r)}`)
    .join(" ");
  return `<polygon points="${pts}" transform="rotate(${tilt} ${n(x)} ${n(y)})" fill="${EL("electric")}" ${ink(r * 0.14)}/>`;
}

/** A glow stick held up from (x, y), len long and thick across, in a colour: a bright tube in its own glow. */
export function glowStick(
  x: number,
  y: number,
  len: number,
  thick: number,
  tilt: number,
  colour: string,
) {
  const line = (width: number, paint: string) =>
    `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y - len)}" stroke-width="${n(width)}" stroke-linecap="round" ${paint}/>`;
  return `<g transform="rotate(${tilt} ${n(x)} ${n(y)})">${line(thick * 4.2, `stroke="${colour}" stroke-opacity=".3"`)}${line(thick * 2.4, `stroke="${colour}" stroke-opacity=".65"`)}${line(thick * 1.3, `stroke="${mix(colour, 55, "#fff")}"`)}${line(thick * 0.55, `stroke="#fff"`)}</g>`;
}

/** A microphone in a hand at (x, y), its head towards (tx, ty), len long. */
export function handMic(
  x: number,
  y: number,
  tx: number,
  ty: number,
  len: number,
) {
  const a = (Math.atan2(tx - x, -(ty - y)) * 180) / Math.PI;
  const w = len * 0.3;
  return `<g transform="rotate(${a.toFixed(1)} ${n(x)} ${n(y)})"><rect x="${n(x - w / 2)}" y="${n(y - len * 0.72)}" width="${n(w)}" height="${n(len * 0.9)}" rx="${n(w * 0.4)}" fill="${token("ink-3")}" ${ink(len * 0.045)}/><circle cx="${n(x)}" cy="${n(y - len * 0.8)}" r="${n(len * 0.27)}" fill="${token("ui-dim")}" ${ink(len * 0.045)}/><circle cx="${n(x - len * 0.06)}" cy="${n(y - len * 0.86)}" r="${n(len * 0.08)}" fill="#fff" fill-opacity=".7"/></g>`;
}
