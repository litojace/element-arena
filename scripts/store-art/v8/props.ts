/**
 * Small props for the v8 store art's stories, drawn the way the game draws
 * (an ink line round a flat token colour): stage gear, a trophy and
 * bunting, picnic things, a kite. Positions and sizes are in px.
 */
import { EL, GOLD, INK, PAPER, mix } from "../v7/kit";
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

/** A glow stick held up from (x, y), in a colour. */
export function glowStick(
  x: number,
  y: number,
  len: number,
  tilt: number,
  colour: string,
) {
  return `<g transform="rotate(${tilt} ${n(x)} ${n(y)})"><line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y - len)}" stroke="${colour}" stroke-opacity=".35" stroke-width="${n(len * 0.42)}" stroke-linecap="round"/><line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y - len)}" stroke="${mix(colour, 55, "#fff")}" stroke-width="${n(len * 0.16)}" stroke-linecap="round"/></g>`;
}

/** A winner's cup standing on (x, y), h tall. */
export function trophy(x: number, y: number, h: number) {
  const w = h * 0.03;
  const deep = token("gold-edge");
  return `<path d="M${n(x - h * 0.3)} ${n(y - h * 0.86)} C${n(x - h * 0.62)} ${n(y - h * 0.86)} ${n(x - h * 0.55)} ${n(y - h * 0.45)} ${n(x - h * 0.16)} ${n(y - h * 0.46)} M${n(x + h * 0.3)} ${n(y - h * 0.86)} C${n(x + h * 0.62)} ${n(y - h * 0.86)} ${n(x + h * 0.55)} ${n(y - h * 0.45)} ${n(x + h * 0.16)} ${n(y - h * 0.46)}" fill="none" stroke="${INK}" stroke-width="${n(w * 3.4)}" stroke-linecap="round"/><path d="M${n(x - h * 0.3)} ${n(y - h * 0.86)} C${n(x - h * 0.62)} ${n(y - h * 0.86)} ${n(x - h * 0.55)} ${n(y - h * 0.45)} ${n(x - h * 0.16)} ${n(y - h * 0.46)} M${n(x + h * 0.3)} ${n(y - h * 0.86)} C${n(x + h * 0.62)} ${n(y - h * 0.86)} ${n(x + h * 0.55)} ${n(y - h * 0.45)} ${n(x + h * 0.16)} ${n(y - h * 0.46)}" fill="none" stroke="${GOLD}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>
    <rect x="${n(x - h * 0.07)}" y="${n(y - h * 0.4)}" width="${n(h * 0.14)}" height="${n(h * 0.24)}" fill="${deep}" ${ink(w)}/>
    <rect x="${n(x - h * 0.24)}" y="${n(y - h * 0.18)}" width="${n(h * 0.48)}" height="${n(h * 0.18)}" rx="${n(h * 0.03)}" fill="${deep}" ${ink(w)}/>
    <path d="M${n(x - h * 0.34)} ${n(y - h)} L${n(x + h * 0.34)} ${n(y - h)} C${n(x + h * 0.34)} ${n(y - h * 0.5)} ${n(x + h * 0.14)} ${n(y - h * 0.36)} ${n(x)} ${n(y - h * 0.36)} C${n(x - h * 0.14)} ${n(y - h * 0.36)} ${n(x - h * 0.34)} ${n(y - h * 0.5)} ${n(x - h * 0.34)} ${n(y - h)}Z" fill="${GOLD}" ${ink(w)}/>
    <path d="M${n(x - h * 0.2)} ${n(y - h * 0.9)} C${n(x - h * 0.2)} ${n(y - h * 0.66)} ${n(x - h * 0.14)} ${n(y - h * 0.56)} ${n(x - h * 0.06)} ${n(y - h * 0.5)}" fill="none" stroke="${token("gold-top")}" stroke-width="${n(w * 2)}" stroke-linecap="round"/>`;
}

/** A string of flags from (x1, y1) to (x2, y2), sagging sag px. */
export function bunting(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  sag: number,
  flags: number,
  size: number,
  colours: string[],
) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag * 2;
  const pt = (t: number) => ({
    x: (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
    y: (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2,
  });
  const tri = Array.from({ length: flags }, (_, i) => {
    const a = pt((i + 0.25) / flags);
    const b = pt((i + 0.75) / flags);
    return `<polygon points="${n(a.x)},${n(a.y)} ${n(b.x)},${n(b.y)} ${n((a.x + b.x) / 2)},${n((a.y + b.y) / 2 + size)}" fill="${colours[i % colours.length]}" ${ink(size * 0.07)}/>`;
  }).join("");
  return `${tri}<path d="M${n(x1)} ${n(y1)} Q${n(mx)} ${n(my)} ${n(x2)} ${n(y2)}" fill="none" stroke="${INK}" stroke-width="${n(size * 0.08)}" stroke-linecap="round"/>`;
}

/** A sweat drop, its point up, centred at (x, y). */
export function drop(x: number, y: number, r: number, tilt = 0) {
  return `<path transform="rotate(${tilt} ${n(x)} ${n(y)})" d="M${n(x)} ${n(y - r * 1.5)} C${n(x + r * 1.3)} ${n(y)} ${n(x + r)} ${n(y + r)} ${n(x)} ${n(y + r)} C${n(x - r)} ${n(y + r)} ${n(x - r * 1.3)} ${n(y)} ${n(x)} ${n(y - r * 1.5)}Z" fill="${EL("aura")}" ${ink(r * 0.22)}/>`;
}

/** Short lines of movement: count of them from (x, y), running dir (1 right, -1 left). */
export function whoosh(
  x: number,
  y: number,
  len: number,
  count: number,
  dir: 1 | -1,
  colour = PAPER,
) {
  return Array.from({ length: count }, (_, i) => {
    const yy = y + (i - (count - 1) / 2) * len * 0.3;
    const l = len * (1 - 0.25 * Math.abs(i - (count - 1) / 2));
    return `<line x1="${n(x)}" y1="${n(yy)}" x2="${n(x + dir * l)}" y2="${n(yy)}" stroke="${colour}" stroke-width="${n(len * 0.07)}" stroke-linecap="round"/>`;
  }).join("");
}

/** Curved marks either side of something that wobbles, centred at (x, y). */
export function wobble(x: number, y: number, r: number, colour = PAPER) {
  const arc = (s: 1 | -1, k: number) =>
    `<path d="M${n(x + s * r * k)} ${n(y - r * 0.4)} Q${n(x + s * r * (k + 0.22))} ${n(y)} ${n(x + s * r * k)} ${n(y + r * 0.4)}" fill="none" stroke="${colour}" stroke-width="${n(r * 0.08)}" stroke-linecap="round"/>`;
  return arc(1, 1) + arc(-1, 1) + arc(1, 1.25) + arc(-1, 1.25);
}

/** An orange (Sunbara's): centred at (x, y). */
export function orange(x: number, y: number, r: number) {
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${token("mode-raids")}" ${ink(r * 0.14)}/><circle cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.3)}" r="${n(r * 0.22)}" fill="${token("gold-top")}"/><path d="M${n(x)} ${n(y - r)} q${n(r * 0.5)} ${n(-r * 0.7)} ${n(r * 0.9)} ${n(-r * 0.3)} q${n(-r * 0.5)} ${n(r * 0.5)} ${n(-r * 0.9)} ${n(r * 0.3)}Z" fill="${EL("nature")}" ${ink(r * 0.1)}/>`;
}

/** A picnic: a checked blanket centred at (x, y), w wide, a basket and oranges on it. */
export function picnic(x: number, y: number, w: number) {
  const h = w * 0.26;
  const red = token("hot");
  const checks = Array.from({ length: 5 }, (_, i) => {
    const t = -0.4 + i * 0.2;
    return `<line x1="${n(x + t * w - h * 0.5)}" y1="${n(y + h / 2)}" x2="${n(x + t * w + h * 0.5)}" y2="${n(y - h / 2)}" stroke="${PAPER}" stroke-width="${n(w * 0.035)}"/>`;
  }).join("");
  const bw = w * 0.3;
  const bx = x + w * 0.16;
  const by = y - h * 0.1;
  return `<polygon points="${n(x - w / 2 - h * 0.5)},${n(y + h / 2)} ${n(x - w / 2 + h * 0.5)},${n(y - h / 2)} ${n(x + w / 2 + h * 0.5)},${n(y - h / 2)} ${n(x + w / 2 - h * 0.5)},${n(y + h / 2)}" fill="${red}" ${ink(w * 0.012)}/>${checks}
    <path d="M${n(bx - bw * 0.4)} ${n(by - bw * 0.5)} Q${n(bx)} ${n(by - bw * 1.25)} ${n(bx + bw * 0.4)} ${n(by - bw * 0.5)}" fill="none" stroke="${INK}" stroke-width="${n(bw * 0.16)}"/><path d="M${n(bx - bw * 0.4)} ${n(by - bw * 0.5)} Q${n(bx)} ${n(by - bw * 1.25)} ${n(bx + bw * 0.4)} ${n(by - bw * 0.5)}" fill="none" stroke="${EL("earth")}" stroke-width="${n(bw * 0.08)}"/>
    <path d="M${n(bx - bw / 2)} ${n(by - bw * 0.55)} L${n(bx + bw / 2)} ${n(by - bw * 0.55)} L${n(bx + bw * 0.4)} ${n(by)} L${n(bx - bw * 0.4)} ${n(by)}Z" fill="${EL("earth")}" ${ink(bw * 0.05)}/><line x1="${n(bx - bw * 0.46)} " y1="${n(by - bw * 0.3)}" x2="${n(bx + bw * 0.46)}" y2="${n(by - bw * 0.3)}" stroke="${INK}" stroke-opacity=".4" stroke-width="${n(bw * 0.04)}"/>
    ${orange(x - w * 0.2, y - h * 0.05, w * 0.05)}${orange(x - w * 0.09, y + h * 0.12, w * 0.05)}`;
}

/** A diamond kite at (x, y), r across, its string down to (tx, ty). */
export function kite(x: number, y: number, r: number, tx: number, ty: number) {
  const tail = Array.from({ length: 3 }, (_, i) => {
    const yy = y + r * (1.5 + i * 0.5);
    const xx = x + (i % 2 ? r * 0.2 : -r * 0.15);
    return `<polygon points="${n(xx - r * 0.2)},${n(yy - r * 0.1)} ${n(xx + r * 0.2)},${n(yy + r * 0.1)} ${n(xx + r * 0.2)},${n(yy - r * 0.1)} ${n(xx - r * 0.2)},${n(yy + r * 0.1)}" fill="${GOLD}" ${ink(r * 0.05)}/>`;
  }).join("");
  return `<path d="M${n(x)} ${n(y + r * 1.2)} Q${n((x + tx) / 2)} ${n(ty)} ${n(tx)} ${n(ty)}" fill="none" stroke="${INK}" stroke-opacity=".7" stroke-width="${n(r * 0.05)}"/>${tail}
    <polygon points="${n(x)},${n(y - r)} ${n(x + r * 0.75)},${n(y)} ${n(x)},${n(y + r * 1.2)} ${n(x - r * 0.75)},${n(y)}" fill="${token("hot")}" ${ink(r * 0.08)}/><polygon points="${n(x)},${n(y - r)} ${n(x + r * 0.75)},${n(y)} ${n(x)},${n(y)}" fill="${GOLD}"/><path d="M${n(x)} ${n(y - r)} L${n(x)} ${n(y + r * 1.2)} M${n(x - r * 0.75)} ${n(y)} L${n(x + r * 0.75)} ${n(y)}" stroke="${INK}" stroke-width="${n(r * 0.06)}"/>`;
}

/** A wisp of steam rising from (x, y), h tall. */
export function steam(x: number, y: number, h: number) {
  return `<path d="M${n(x)} ${n(y)} c${n(-h * 0.25)} ${n(-h * 0.25)} ${n(h * 0.25)} ${n(-h * 0.4)} 0 ${n(-h * 0.6)} c${n(-h * 0.2)} ${n(-h * 0.18)} ${n(h * 0.12)} ${n(-h * 0.3)} 0 ${n(-h * 0.4)}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="${n(h * 0.09)}" stroke-linecap="round"/>`;
}
