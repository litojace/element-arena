/**
 * Scenery for the v8 store art: the theatre round the open-mic night (its
 * velvet curtains and pelmet, the lighting truss and its lamps, footlights,
 * the back wall, a mirror ball). Like props.ts, drawn in the game's ink
 * and tokens; positions and sizes in px.
 */
import { GOLD, INK, mix } from "../v7/kit";
import { token } from "../../app-store/compose";

const n = (v: number) => v.toFixed(0);

/**
 * A theatre curtain down one side of a canvas W wide, w wide and h tall:
 * velvet in folds, each lit on one flank and dark in its valley, tied back
 * with a gold rope and tassel, a gold band along its hem.
 */
export function curtain(
  W: number,
  side: "left" | "right",
  w: number,
  h: number,
) {
  const red = token("hot-fill");
  const folds = 6;
  const x0 = side === "left" ? 0 : W;
  const dir = side === "left" ? 1 : -1;
  const id = `velvet-${side}`;
  const edge = (i: number) => x0 + (dir * (w * i)) / folds;
  const hem = Array.from({ length: folds }, (_, i) => {
    const a = edge(folds - i);
    const b = edge(folds - i - 1);
    return `Q${n((a + b) / 2)} ${n(h + w * 0.1)} ${n(b)} ${n(h - (i % 2 ? 0 : w * 0.03))}`;
  }).join(" ");
  const outline = `M${n(x0)} 0 L${n(x0 + dir * w)} 0 L${n(x0 + dir * w)} ${n(h)} ${hem} Z`;
  // Each fold: a dark valley, a rise, a highlight where the stage light catches it.
  const velvet = Array.from({ length: folds }, (_, i) => {
    const a = Math.min(edge(i), edge(i + 1));
    const fw = w / folds;
    return `<rect x="${n(a)}" y="0" width="${n(fw + 1)}" height="${n(h + w * 0.1)}" fill="url(#${id})"/><rect x="${n(a + fw * (side === "left" ? 0.62 : 0.26))}" y="${n(w * 0.2)}" width="${n(fw * 0.1)}" height="${n(h * 0.86)}" rx="${n(fw * 0.05)}" fill="#fff" fill-opacity=".16"/>`;
  }).join("");
  const tieY = h * 0.56;
  const inner = x0 + dir * w;
  const rope = `M${n(x0)} ${n(tieY - w * 0.1)} Q${n(x0 + dir * w * 0.55)} ${n(tieY + w * 0.16)} ${n(inner)} ${n(tieY - w * 0.04)}`;
  const tassel = `<line x1="${n(inner - dir * w * 0.12)}" y1="${n(tieY)}" x2="${n(inner - dir * w * 0.12)}" y2="${n(tieY + w * 0.2)}" stroke="${token("gold-edge")}" stroke-width="${n(w * 0.03)}"/><path d="M${n(inner - dir * w * 0.19)} ${n(tieY + w * 0.2)} h${n(dir * w * 0.14)} l${n(dir * w * 0.03)} ${n(w * 0.24)} h${n(-dir * w * 0.2)} Z" fill="${GOLD}" stroke="${INK}" stroke-width="${n(w * 0.014)}" stroke-linejoin="round"/><circle cx="${n(inner - dir * w * 0.12)}" cy="${n(tieY + w * 0.16)}" r="${n(w * 0.055)}" fill="${token("gold-top")}" stroke="${INK}" stroke-width="${n(w * 0.014)}"/>`;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mix(red, 38, INK)}"/><stop offset=".45" stop-color="${mix(red, 86, INK)}"/><stop offset=".7" stop-color="${mix(red, 92, "#fff")}"/><stop offset="1" stop-color="${mix(red, 50, INK)}"/></linearGradient>
    <linearGradient id="${id}-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity=".5"/><stop offset=".3" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".28"/></linearGradient>
    <clipPath id="${id}-cut"><path d="${outline}"/></clipPath></defs>
    <g clip-path="url(#${id}-cut)">${velvet}<rect x="${n(Math.min(x0, inner))}" y="0" width="${n(w)}" height="${n(h + w * 0.1)}" fill="url(#${id}-fall)"/><rect x="${n(Math.min(x0, inner))}" y="${n(h - w * 0.16)}" width="${n(w)}" height="${n(w * 0.05)}" fill="${GOLD}" fill-opacity=".9"/></g>
    <path d="${outline}" fill="none" stroke="${INK}" stroke-width="${n(w * 0.028)}" stroke-linejoin="round"/>
    <path d="${rope}" fill="none" stroke="${INK}" stroke-width="${n(w * 0.085)}" stroke-linecap="round"/><path d="${rope}" fill="none" stroke="${GOLD}" stroke-width="${n(w * 0.05)}" stroke-linecap="round" stroke-dasharray="${n(w * 0.06)} ${n(w * 0.025)}"/>${tassel}`;
}

/** The scalloped pelmet across the top of a stage W wide, h deep: velvet with a gold fringe and a bulb at each point. */
export function pelmet(W: number, h: number) {
  const red = token("hot-fill");
  const count = Math.round(W / (h * 1.6));
  const step = W / count;
  const scallops = Array.from(
    { length: count },
    (_, i) =>
      `Q${n(W - (i + 0.5) * step)} ${n(h * 1.55)} ${n(W - (i + 1) * step)} ${n(h)}`,
  ).join(" ");
  const bulbs = Array.from({ length: count + 1 }, (_, i) => {
    const lit = i % 2 === 0;
    return `<circle cx="${n(i * step)}" cy="${n(h * 1.02)}" r="${n(h * 0.2)}" fill="${GOLD}" fill-opacity="${lit ? 0.35 : 0.15}"/><circle cx="${n(i * step)}" cy="${n(h * 1.02)}" r="${n(h * 0.09)}" fill="${lit ? token("gold-top") : GOLD}" stroke="${INK}" stroke-width="${n(h * 0.025)}"/>`;
  }).join("");
  return `<defs><linearGradient id="pelmet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(red, 50, INK)}"/><stop offset="1" stop-color="${mix(red, 90, INK)}"/></linearGradient></defs>
    <path d="M0 0 L${W} 0 L${W} ${n(h)} ${scallops} Z" fill="url(#pelmet)" stroke="${INK}" stroke-width="${n(h * 0.06)}" stroke-linejoin="round"/>
    <rect x="0" y="${n(h * 0.3)}" width="${W}" height="${n(h * 0.07)}" fill="${GOLD}" fill-opacity=".85"/>
    <path d="M${W} ${n(h)} ${scallops}" fill="none" stroke="${GOLD}" stroke-width="${n(h * 0.07)}" transform="translate(0 ${n(-h * 0.1)})"/>${bulbs}`;
}

/** The lighting truss: a bar across a stage from x1 to x2 at height y, braced, h deep. */
export function truss(x1: number, x2: number, y: number, h: number) {
  const steel = token("ui-faint");
  const count = Math.max(1, Math.round((x2 - x1) / (h * 1.2)));
  const braces = Array.from({ length: count }, (_, i) => {
    const a = x1 + ((x2 - x1) * i) / count;
    const b = x1 + ((x2 - x1) * (i + 1)) / count;
    return `<path d="M${n(a)} ${n(y + h)} L${n((a + b) / 2)} ${n(y)} L${n(b)} ${n(y + h)}" fill="none" stroke="${steel}" stroke-width="${n(h * 0.09)}"/>`;
  }).join("");
  const bar = (yy: number) =>
    `<line x1="${n(x1)}" y1="${n(yy)}" x2="${n(x2)}" y2="${n(yy)}" stroke="${INK}" stroke-width="${n(h * 0.3)}"/><line x1="${n(x1)}" y1="${n(yy)}" x2="${n(x2)}" y2="${n(yy)}" stroke="${steel}" stroke-width="${n(h * 0.16)}"/>`;
  return braces + bar(y) + bar(y + h);
}

/** A coloured wash light on the truss at (x, y) and its narrow beam down to (tx, ty). */
export function washLight(
  id: string,
  x: number,
  y: number,
  r: number,
  tx: number,
  ty: number,
  colour: string,
) {
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(x)}" y1="${n(y)}" x2="${n(tx)}" y2="${n(ty)}"><stop offset="0" stop-color="${colour}" stop-opacity=".5"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${n(x - r * 0.4)},${n(y)} ${n(x + r * 0.4)},${n(y)} ${n(tx + r * 2.6)},${n(ty)} ${n(tx - r * 2.6)},${n(ty)}" fill="url(#${id})"/>
    <rect x="${n(x - r * 0.7)}" y="${n(y - r * 1.1)}" width="${n(r * 1.4)}" height="${n(r * 1.2)}" rx="${n(r * 0.25)}" fill="${token("ink-3")}" stroke="${INK}" stroke-width="${n(r * 0.14)}"/><ellipse cx="${n(x)}" cy="${n(y + r * 0.1)}" rx="${n(r * 0.62)}" ry="${n(r * 0.24)}" fill="${mix(colour, 55, "#fff")}" stroke="${INK}" stroke-width="${n(r * 0.1)}"/>`;
}

/** The back of the stage, W wide from y = top to y = floor: dark drapes in folds, sprinkled with little lights. */
export function backdrop(
  W: number,
  top: number,
  floor: number,
  fold: number,
  colour: string,
) {
  const folds = Array.from(
    { length: Math.ceil(W / fold) },
    (_, i) =>
      `<rect x="${n(i * fold)}" y="${n(top)}" width="${n(fold * 0.5)}" height="${n(floor - top)}" fill="${INK}" fill-opacity=".14"/><rect x="${n(i * fold + fold * 0.62)}" y="${n(top)}" width="${n(fold * 0.08)}" height="${n(floor - top)}" fill="#fff" fill-opacity=".04"/>`,
  ).join("");
  const lights = Array.from({ length: 70 }, (_, i) => {
    const x = ((i * 0.618034) % 1) * W;
    const y = top + (((i * 7919) % 97) / 97) * (floor - top) * 0.92;
    const r = fold * (0.035 + 0.03 * (i % 3));
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 2.4)}" fill="${colour}" fill-opacity=".12"/><circle cx="${n(x)}" cy="${n(y)}" r="${r.toFixed(1)}" fill="${i % 4 ? colour : "#fff"}" fill-opacity=".8"/>`;
  }).join("");
  return folds + lights;
}

/** Footlights: a row of gold lamps along the front of a stage W wide at height y, each r across, glowing up. */
export function footlights(W: number, y: number, r: number, spacing: number) {
  return Array.from({ length: Math.ceil(W / spacing) + 1 }, (_, i) => {
    const x = (i + 0.5) * spacing;
    return `<ellipse cx="${n(x)}" cy="${n(y - r * 1.6)}" rx="${n(r * 2.6)}" ry="${n(r * 2.2)}" fill="${GOLD}" fill-opacity=".14"/><path d="M${n(x - r)} ${n(y)} A${n(r)} ${n(r)} 0 0 1 ${n(x + r)} ${n(y)} Z" fill="${token("gold-top")}" stroke="${INK}" stroke-width="${n(r * 0.18)}" stroke-linejoin="round"/><rect x="${n(x - r * 1.2)}" y="${n(y)}" width="${n(r * 2.4)}" height="${n(r * 0.5)}" fill="${token("ink-3")}"/>`;
  }).join("");
}

/** A mirror ball hanging at (x, y), r across, throwing spots of light. */
export function mirrorBall(x: number, y: number, r: number, top: number) {
  const tiles: string[] = [];
  for (let row = -3; row <= 3; row++)
    for (let col = -3; col <= 3; col++) {
      const tx = x + col * r * 0.27;
      const ty = y + row * r * 0.27;
      if (Math.hypot(tx - x, ty - y) > r * 0.86) continue;
      tiles.push(
        `<rect x="${n(tx - r * 0.1)}" y="${n(ty - r * 0.1)}" width="${n(r * 0.2)}" height="${n(r * 0.2)}" fill="#fff" fill-opacity="${(row + col) % 2 ? 0.25 : 0.75}"/>`,
      );
    }
  const spots = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + 0.3;
    const d = r * (3 + (i % 4) * 1.4);
    return `<ellipse cx="${n(x + Math.cos(a) * d * 1.6)}" cy="${n(y + Math.sin(a) * d * 0.7)}" rx="${n(r * 0.22)}" ry="${n(r * 0.14)}" fill="#fff" fill-opacity=".35"/>`;
  }).join("");
  return `${spots}<line x1="${n(x)}" y1="${n(top)}" x2="${n(x)}" y2="${n(y - r)}" stroke="${token("ui-faint")}" stroke-width="${n(r * 0.08)}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${token("ui-dim")}" stroke="${INK}" stroke-width="${n(r * 0.1)}"/>${tiles.join("")}`;
}

/** A stage lamp hanging at (x, y), r across, lit in a colour. */
export function lamp(x: number, y: number, r: number, colour: string) {
  return `<rect x="${n(x - r * 0.12)}" y="${n(y - r * 1.5)}" width="${n(r * 0.24)}" height="${n(r)}" fill="${token("ink-3")}"/><path d="M${n(x - r * 0.55)} ${n(y - r * 0.7)} L${n(x + r * 0.55)} ${n(y - r * 0.7)} L${n(x + r * 0.8)} ${n(y + r * 0.4)} L${n(x - r * 0.8)} ${n(y + r * 0.4)}Z" fill="${token("ink-3")}" stroke="${INK}" stroke-width="${n(r * 0.1)}" stroke-linejoin="round"/><ellipse cx="${n(x)}" cy="${n(y + r * 0.4)}" rx="${n(r * 0.8)}" ry="${n(r * 0.22)}" fill="${mix(colour, 60, "#fff")}" stroke="${INK}" stroke-width="${n(r * 0.08)}"/>`;
}
