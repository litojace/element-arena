/**
 * Small props for the v8 store art's stories, drawn the way the game draws
 * (an ink line round a flat token colour): the stage gear of the open-mic
 * night. Positions and sizes are in px.
 */
import { EL, INK, PAPER, mix } from "../v7/kit";
import { token } from "../../app-store/tokens";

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

/**
 * A speaker cabinet standing on (x, y): w wide, 1.5 w tall, with a lit
 * side, corner guards, a handle, a horn and two cones behind their rings.
 */
export function speaker(x: number, y: number, w: number) {
  const h = w * 1.5;
  const steel = token("ui-dim");
  const left = x - w / 2;
  const top = y - h;
  const cone = (cy: number, r: number) =>
    `<circle cx="${n(x)}" cy="${n(cy)}" r="${n(r * 1.12)}" fill="${token("ink-2")}" stroke="${steel}" stroke-width="${n(w * 0.028)}"/><circle cx="${n(x)}" cy="${n(cy)}" r="${n(r * 0.84)}" fill="${INK}"/><circle cx="${n(x)}" cy="${n(cy)}" r="${n(r * 0.6)}" fill="none" stroke="${token("ink-3")}" stroke-width="${n(w * 0.02)}"/><circle cx="${n(x)}" cy="${n(cy)}" r="${n(r * 0.34)}" fill="${token("ink-3")}" stroke="${steel}" stroke-opacity=".5" stroke-width="${n(w * 0.012)}"/><path d="M${n(x - r * 0.7)} ${n(cy - r * 0.42)} A${n(r * 0.82)} ${n(r * 0.82)} 0 0 1 ${n(x - r * 0.1)} ${n(cy - r * 0.8)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="${n(w * 0.022)}" stroke-linecap="round"/>`;
  const guard = (gx: number, gy: number) =>
    `<rect x="${n(gx)}" y="${n(gy)}" width="${n(w * 0.11)}" height="${n(w * 0.11)}" rx="${n(w * 0.025)}" fill="${steel}" stroke="${INK}" stroke-width="${n(w * 0.012)}"/>`;
  const leds = [EL("nature"), EL("nature"), token("gold"), token("hot")]
    .map(
      (c, i) =>
        `<rect x="${n(left + w * (0.56 + i * 0.085))}" y="${n(top + w * 0.115)}" width="${n(w * 0.06)}" height="${n(w * 0.045)}" rx="${n(w * 0.012)}" fill="${c}"/>`,
    )
    .join("");
  return `<defs><pattern id="grille" width="${(w * 0.035).toFixed(1)}" height="${(w * 0.035).toFixed(1)}" patternUnits="userSpaceOnUse"><circle cx="${(w * 0.0175).toFixed(1)}" cy="${(w * 0.0175).toFixed(1)}" r="${(w * 0.008).toFixed(1)}" fill="${INK}"/></pattern></defs><rect x="${n(left)}" y="${n(top)}" width="${n(w)}" height="${n(h)}" rx="${n(w * 0.07)}" fill="${token("ink-3")}" ${ink(w * 0.035)}/>
    <rect x="${n(left + w * 0.05)}" y="${n(top + w * 0.05)}" width="${n(w * 0.1)}" height="${n(h - w * 0.1)}" rx="${n(w * 0.04)}" fill="#fff" fill-opacity=".07"/>
    <rect x="${n(left + w * 0.18)}" y="${n(top + w * 0.09)}" width="${n(w * 0.3)}" height="${n(w * 0.1)}" rx="${n(w * 0.03)}" fill="${INK}" stroke="${steel}" stroke-opacity=".5" stroke-width="${n(w * 0.012)}"/>${leds}
    ${cone(y - h * 0.3, w * 0.33)}${cone(y - h * 0.7, w * 0.19)}
    <rect x="${n(left + w * 0.12)}" y="${n(top + w * 0.3)}" width="${n(w * 0.76)}" height="${n(h - w * 0.42)}" rx="${n(w * 0.05)}" fill="url(#grille)" fill-opacity=".5"/>
    <rect x="${n(x - w * 0.13)}" y="${n(y - w * 0.13)}" width="${n(w * 0.26)}" height="${n(w * 0.07)}" rx="${n(w * 0.02)}" fill="${steel}" stroke="${INK}" stroke-width="${n(w * 0.012)}"/><rect x="${n(x - w * 0.1)}" y="${n(y - w * 0.115)}" width="${n(w * 0.08)}" height="${n(w * 0.015)}" fill="#fff" fill-opacity=".6"/>
    ${[
      [0.09, 0.26],
      [0.91, 0.26],
      [0.09, 1.44],
      [0.91, 1.44],
    ]
      .map(
        ([sx, sy]) =>
          `<circle cx="${n(left + w * sx)}" cy="${n(top + w * sy)}" r="${n(w * 0.022)}" fill="${steel}" stroke="${INK}" stroke-width="${n(w * 0.008)}"/>`,
      )
      .join("")}
    ${guard(left - w * 0.015, top - w * 0.015)}${guard(left + w * 0.905, top - w * 0.015)}${guard(left - w * 0.015, y - w * 0.095)}${guard(left + w * 0.905, y - w * 0.095)}`;
}

/** Sound coming off a speaker: arcs spreading from (x, y) to one side, the first r away. */
export function soundWaves(
  x: number,
  y: number,
  r: number,
  dir: 1 | -1,
  colour: string,
) {
  return [1, 1.45, 1.9]
    .map(
      (k, i) =>
        `<path d="M${n(x + dir * r * k * 0.5)} ${n(y - r * k * 0.7)} Q${n(x + dir * r * k)} ${n(y)} ${n(x + dir * r * k * 0.5)} ${n(y + r * k * 0.7)}" fill="none" stroke="${colour}" stroke-opacity="${(0.85 - i * 0.25).toFixed(2)}" stroke-width="${n(r * 0.13)}" stroke-linecap="round"/>`,
    )
    .join("");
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

/** A neon stick: where it is held (px), how long and thick, its tilt and its colour. */
export type Neon = {
  x: number;
  y: number;
  len: number;
  thick: number;
  tilt: number;
  colour: string;
};

/**
 * Neon sticks as light, not line: no ink round the tube. Two layers of SVG:
 * `glow`, soft halos to lay over the scene with a screen blend (they
 * brighten what is next to them), and `tubes`, the saturated tube with a
 * white-hot core over a dark grip, the only part with an outline.
 */
export function neonSticks(id: string, sticks: Neon[]) {
  const line = (s: Neon, from: number, width: number, paint: string) =>
    `<line transform="rotate(${s.tilt} ${n(s.x)} ${n(s.y)})" x1="${n(s.x)}" y1="${(s.y - from).toFixed(1)}" x2="${n(s.x)}" y2="${(s.y - s.len).toFixed(1)}" stroke-width="${width.toFixed(1)}" stroke-linecap="round" ${paint}/>`;
  const unit = sticks[0]?.thick ?? 1;
  const blur = (name: string, k: number) =>
    `<filter id="${id}-${name}" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="${(unit * k).toFixed(1)}"/></filter>`;
  const glow =
    `<defs>${blur("far", 3.2)}${blur("mid", 1.4)}${blur("near", 0.5)}</defs>` +
    `<g filter="url(#${id}-far)">${sticks.map((s) => line(s, s.len * 0.16, s.thick * 7, `stroke="${s.colour}" stroke-opacity=".55"`)).join("")}</g>` +
    `<g filter="url(#${id}-mid)">${sticks.map((s) => line(s, s.len * 0.16, s.thick * 3.4, `stroke="${s.colour}" stroke-opacity=".8"`)).join("")}</g>` +
    `<g filter="url(#${id}-near)">${sticks.map((s) => line(s, s.len * 0.16, s.thick * 1.9, `stroke="${mix(s.colour, 75, "#fff")}"`)).join("")}</g>`;
  const tubes = sticks
    .map((s) => {
      const grip = s.len * 0.16;
      return (
        `<g transform="rotate(${s.tilt} ${n(s.x)} ${n(s.y)})"><line x1="${n(s.x)}" y1="${n(s.y)}" x2="${n(s.x)}" y2="${(s.y - grip).toFixed(1)}" stroke="${INK}" stroke-width="${(s.thick * 2).toFixed(1)}" stroke-linecap="round"/><line x1="${n(s.x)}" y1="${n(s.y)}" x2="${n(s.x)}" y2="${(s.y - grip).toFixed(1)}" stroke="${token("ink-3")}" stroke-width="${(s.thick * 1.4).toFixed(1)}" stroke-linecap="round"/><rect x="${(s.x - s.thick).toFixed(1)}" y="${(s.y - grip - s.thick * 0.3).toFixed(1)}" width="${(s.thick * 2).toFixed(1)}" height="${(s.thick * 0.6).toFixed(1)}" rx="${(s.thick * 0.2).toFixed(1)}" fill="${token("ui-dim")}"/></g>` +
        line(s, grip, s.thick * 1.25, `stroke="${mix(s.colour, 82, "#fff")}"`) +
        line(s, grip + s.thick * 0.5, s.thick * 0.6, `stroke="#fff"`)
      );
    })
    .join("");
  return { glow, tubes };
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
