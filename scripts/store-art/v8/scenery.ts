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
  const tassel = `<line x1="${n(inner - dir * w * 0.12)}" y1="${n(tieY)}" x2="${n(inner - dir * w * 0.12)}" y2="${n(tieY + w * 0.2)}" stroke="${token("gold-edge")}" stroke-width="${n(w * 0.03)}"/><path d="M${n(inner - dir * w * 0.19)} ${n(tieY + w * 0.2)} h${n(dir * w * 0.14)} l${n(dir * w * 0.03)} ${n(w * 0.24)} h${n(-dir * w * 0.2)} Z" fill="${GOLD}" stroke="${INK}" stroke-width="${n(w * 0.014)}" stroke-linejoin="round"/><circle cx="${n(inner - dir * w * 0.12)}" cy="${n(tieY + w * 0.16)}" r="${n(w * 0.055)}" fill="${token("gold-top")}" stroke="${INK}" stroke-width="${n(w * 0.014)}"/>${[-0.06, -0.02, 0.02, 0.06].map((o) => `<line x1="${n(inner - dir * w * 0.12 + w * o)}" y1="${n(tieY + w * 0.25)}" x2="${n(inner - dir * w * 0.12 + w * o * 1.3)}" y2="${n(tieY + w * 0.42)}" stroke="${token("gold-edge")}" stroke-width="${n(w * 0.012)}"/>`).join("")}`;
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

/** The lighting truss: a box lattice across a stage from x1 to x2 at height y, h deep, with cross-braces and clamps. */
export function truss(x1: number, x2: number, y: number, h: number) {
  const steel = token("ui-faint");
  const count = Math.max(1, Math.round((x2 - x1) / (h * 1.4)));
  const bay = (x2 - x1) / count;
  const braces = Array.from({ length: count }, (_, i) => {
    const a = x1 + bay * i;
    return `<path d="M${n(a)} ${n(y)} L${n(a + bay)} ${n(y + h)} M${n(a)} ${n(y + h)} L${n(a + bay)} ${n(y)}" fill="none" stroke="${mix(steel, 70, INK)}" stroke-width="${n(h * 0.07)}"/><line x1="${n(a)}" y1="${n(y)}" x2="${n(a)}" y2="${n(y + h)}" stroke="${steel}" stroke-width="${n(h * 0.09)}"/><rect x="${n(a - h * 0.09)}" y="${n(y - h * 0.09)}" width="${n(h * 0.18)}" height="${n(h * 0.18)}" rx="${n(h * 0.04)}" fill="${token("ui-dim")}" stroke="${INK}" stroke-width="${n(h * 0.03)}"/>`;
  }).join("");
  const chord = (yy: number) =>
    `<line x1="${n(x1)}" y1="${n(yy)}" x2="${n(x2)}" y2="${n(yy)}" stroke="${INK}" stroke-width="${n(h * 0.26)}"/><line x1="${n(x1)}" y1="${n(yy)}" x2="${n(x2)}" y2="${n(yy)}" stroke="${steel}" stroke-width="${n(h * 0.15)}"/><line x1="${n(x1)}" y1="${n(yy - h * 0.035)}" x2="${n(x2)}" y2="${n(yy - h * 0.035)}" stroke="#fff" stroke-opacity=".35" stroke-width="${n(h * 0.035)}"/>`;
  return braces + chord(y) + chord(y + h);
}

/**
 * A stage fixture hanging at (x, y) and pointing `aim` degrees off straight
 * down: a clamp and cable, a U-yoke with a knob each side, a steel housing
 * with lit cooling ribs, two barn-door flaps open at the front, a gel frame
 * in the light's colour, and a rimmed lens with a glint.
 */
function fixture(x: number, y: number, r: number, aim: number, colour: string) {
  const steel = mix(token("ui-faint"), 62, INK);
  const lit = token("ui-dim");
  const edge = `stroke="${INK}" stroke-width="${(r * 0.05).toFixed(1)}" stroke-linejoin="round"`;
  const ribs = [0.18, 0.4, 0.62, 0.84]
    .map((k) => {
      const yy = y - r * 1.0 + r * k;
      const half = r * (0.62 + k * 0.16);
      return `<line x1="${n(x - half)}" y1="${n(yy)}" x2="${n(x + half)}" y2="${n(yy)}" stroke="${INK}" stroke-width="${(r * 0.05).toFixed(1)}"/><line x1="${n(x - half * 0.92)}" y1="${n(yy - r * 0.05)}" x2="${n(x + half * 0.5)}" y2="${n(yy - r * 0.05)}" stroke="#fff" stroke-opacity=".5" stroke-width="${(r * 0.03).toFixed(1)}"/>`;
    })
    .join("");
  const door = (s: 1 | -1) =>
    `<path d="M${n(x + s * r * 0.86)} ${n(y + r * 0.2)} L${n(x + s * r * 1.6)} ${n(y + r * 0.9)} L${n(x + s * r * 1.46)} ${n(y + r * 1.05)} L${n(x + s * r * 0.76)} ${n(y + r * 0.42)}Z" fill="${mix(token("ui-faint"), 45, INK)}" ${edge}/><line x1="${n(x + s * r * 0.95)}" y1="${n(y + r * 0.36)}" x2="${n(x + s * r * 1.55)}" y2="${n(y + r * 0.92)}" stroke="#fff" stroke-opacity=".35" stroke-width="${(r * 0.03).toFixed(1)}"/>`;
  const knob = (s: 1 | -1) =>
    `<circle cx="${n(x + s * r * 1.08)}" cy="${n(y - r * 0.4)}" r="${n(r * 0.15)}" fill="${lit}" ${edge}/><circle cx="${n(x + s * r * 1.08)}" cy="${n(y - r * 0.4)}" r="${(r * 0.05).toFixed(1)}" fill="${INK}"/>`;
  const yoke = `M${n(x - r * 1.08)} ${n(y - r * 0.3)} L${n(x - r * 1.08)} ${n(y - r * 1.5)} L${n(x + r * 1.08)} ${n(y - r * 1.5)} L${n(x + r * 1.08)} ${n(y - r * 0.3)}`;
  return `<path d="M${n(x - r * 0.2)} ${n(y - r * 2.3)} q${n(-r * 0.9)} ${n(r * 0.5)} ${n(-r * 0.55)} ${n(r * 1.3)}" fill="none" stroke="${INK}" stroke-width="${(r * 0.05).toFixed(1)}" stroke-linecap="round"/>
    <rect x="${n(x - r * 0.26)}" y="${n(y - r * 2.4)}" width="${n(r * 0.52)}" height="${n(r * 0.46)}" rx="${n(r * 0.08)}" fill="${lit}" ${edge}/>
    <rect x="${n(x - r * 0.1)}" y="${n(y - r * 1.96)}" width="${n(r * 0.2)}" height="${n(r * 0.5)}" fill="${token("ui-faint")}" stroke="${INK}" stroke-width="${n(r * 0.06)}"/>
    <path d="${yoke}" fill="none" stroke="${INK}" stroke-width="${(r * 0.18).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${yoke}" fill="none" stroke="${lit}" stroke-width="${(r * 0.09).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"/>
    <g transform="rotate(${aim.toFixed(1)} ${n(x)} ${n(y - r * 0.4)})">
      <path d="M${n(x - r * 0.62)} ${n(y - r * 1.05)} Q${n(x)} ${n(y - r * 1.3)} ${n(x + r * 0.62)} ${n(y - r * 1.05)} L${n(x + r * 0.86)} ${n(y + r * 0.22)} L${n(x - r * 0.86)} ${n(y + r * 0.22)}Z" fill="${steel}" ${edge}/>${ribs}
      ${door(-1)}${door(1)}
      <rect x="${n(x - r * 0.98)}" y="${n(y + r * 0.12)}" width="${n(r * 1.96)}" height="${n(r * 0.3)}" rx="${n(r * 0.07)}" fill="${colour}" ${edge}/>
      <ellipse cx="${n(x)}" cy="${n(y + r * 0.42)}" rx="${n(r * 0.86)}" ry="${n(r * 0.26)}" fill="${lit}" ${edge}/><ellipse cx="${n(x)}" cy="${n(y + r * 0.43)}" rx="${n(r * 0.68)}" ry="${n(r * 0.18)}" fill="${mix(colour, 45, "#fff")}"/><ellipse cx="${n(x - r * 0.26)}" cy="${n(y + r * 0.38)}" rx="${n(r * 0.24)}" ry="${n(r * 0.06)}" fill="#fff"/><path d="M${n(x - r * 0.8)} ${n(y + r * 0.36)} A${n(r * 0.86)} ${n(r * 0.26)} 0 0 1 ${n(x - r * 0.1)} ${n(y + r * 0.17)}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="${(r * 0.03).toFixed(1)}"/>
    </g>${knob(-1)}${knob(1)}`;
}

/** One of the three stage lamps, hanging at (x, y), r across, lit in a colour. */
export const lamp = (x: number, y: number, r: number, colour: string) =>
  fixture(x, y, r, 0, colour);

/** A coloured wash light at (x, y) and its soft beam, fading out towards (tx, ty). */
export function washLight(
  id: string,
  x: number,
  y: number,
  r: number,
  tx: number,
  ty: number,
  colour: string,
) {
  const aim = (Math.atan2(x - tx, ty - y) * 180) / Math.PI;
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(x)}" y1="${n(y)}" x2="${n(tx)}" y2="${n(ty)}"><stop offset="0" stop-color="${colour}" stop-opacity=".34"/><stop offset=".7" stop-color="${colour}" stop-opacity=".08"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></linearGradient><filter id="${id}-soft" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="${n(r * 0.5)}"/></filter></defs>
    <polygon points="${n(x - r * 0.5)},${n(y + r * 0.3)} ${n(x + r * 0.5)},${n(y + r * 0.3)} ${n(tx + r * 3.4)},${n(ty)} ${n(tx - r * 3.4)},${n(ty)}" fill="url(#${id})" filter="url(#${id}-soft)"/>
    <polygon points="${n(x - r * 0.2)},${n(y + r * 0.3)} ${n(x + r * 0.2)},${n(y + r * 0.3)} ${n(tx + r * 1.2)},${n(ty)} ${n(tx - r * 1.2)},${n(ty)}" fill="url(#${id})"/>${fixture(x, y, r, aim, colour)}`;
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
  const lights = Array.from({ length: 26 }, (_, i) => {
    const x = ((i * 0.618034) % 1) * W;
    const y = top + (((i * 7919) % 97) / 97) * (floor - top) * 0.92;
    const r = fold * (0.035 + 0.03 * (i % 3));
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 2.4)}" fill="${colour}" fill-opacity=".12"/><circle cx="${n(x)}" cy="${n(y)}" r="${r.toFixed(1)}" fill="${i % 4 ? colour : "#fff"}" fill-opacity=".8"/>`;
  }).join("");
  return folds + lights;
}

/** Footlights: a row of lamps along the front of a stage W wide at height y, each r across: a metal cup with a rim, a gold lens, a glow rising from it. */
export function footlights(W: number, y: number, r: number, spacing: number) {
  const one = (x: number) =>
    `<path d="M${n(x - r * 1.5)} ${n(y - r * 0.2)} L${n(x)} ${n(y - r * 5)} L${n(x + r * 1.5)} ${n(y - r * 0.2)}Z" fill="url(#footglow)"/>
     <path d="M${n(x - r * 1.25)} ${n(y)} L${n(x - r * 1.25)} ${n(y - r * 0.5)} A${n(r * 1.25)} ${n(r * 1.1)} 0 0 1 ${n(x + r * 1.25)} ${n(y - r * 0.5)} L${n(x + r * 1.25)} ${n(y)}Z" fill="${token("ink-3")}" stroke="${INK}" stroke-width="${n(r * 0.16)}" stroke-linejoin="round"/>
     <path d="M${n(x - r * 0.95)} ${n(y - r * 0.55)} A${n(r * 0.95)} ${n(r * 0.8)} 0 0 1 ${n(x + r * 0.95)} ${n(y - r * 0.55)}Z" fill="${token("gold-top")}" stroke="${token("gold-edge")}" stroke-width="${n(r * 0.1)}"/>
     <ellipse cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.95)}" rx="${n(r * 0.25)}" ry="${n(r * 0.12)}" fill="#fff" fill-opacity=".9"/>
     <rect x="${n(x - r * 1.4)}" y="${n(y - r * 0.56)}" width="${n(r * 2.8)}" height="${n(r * 0.16)}" rx="${n(r * 0.08)}" fill="${token("ui-dim")}" stroke="${INK}" stroke-width="${n(r * 0.07)}"/>`;
  return (
    `<defs><linearGradient id="footglow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${GOLD}" stop-opacity=".3"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></linearGradient></defs>` +
    Array.from({ length: Math.ceil(W / spacing) + 1 }, (_, i) =>
      one((i + 0.5) * spacing),
    ).join("")
  );
}

/** A mirror ball hanging on its chain at (x, y), r across: rows of facets that narrow to its sides, a bright spot where the lamp hits, small reflections on the wall. */
export function mirrorBall(x: number, y: number, r: number, top: number) {
  const tiles: string[] = [];
  const rows = 7;
  for (let row = 0; row < rows; row++) {
    const v = ((row + 0.5) / rows) * 2 - 1;
    const half = Math.sqrt(1 - v * v) * r;
    const cols = Math.max(3, Math.round((half / r) * 8));
    for (let col = 0; col < cols; col++) {
      // Facets crowd towards the sides, as on a ball.
      const a0 = (col / cols) * Math.PI - Math.PI / 2;
      const a1 = ((col + 1) / cols) * Math.PI - Math.PI / 2;
      const xa = x + Math.sin(a0) * half;
      const xb = x + Math.sin(a1) * half;
      const lit = (row * 3 + col * 5) % 7;
      tiles.push(
        `<rect x="${xa.toFixed(1)}" y="${(y + v * r - r / rows + r * 0.02).toFixed(1)}" width="${Math.max(0.5, xb - xa - r * 0.03).toFixed(1)}" height="${((2 * r) / rows - r * 0.04).toFixed(1)}" fill="${lit < 2 ? "#fff" : lit < 4 ? token("ui-text") : token("ui-faint")}" fill-opacity="${lit < 2 ? 0.95 : 0.7}"/>`,
      );
    }
  }
  const linkCount = Math.max(2, Math.round((y - r - top) / (r * 0.3)));
  const links = Array.from({ length: linkCount }, (_, i) => {
    const cy = top + ((i + 0.5) / linkCount) * (y - r - top);
    return `<ellipse cx="${n(x)}" cy="${n(cy)}" rx="${n(r * (i % 2 ? 0.05 : 0.09))}" ry="${n(r * 0.14)}" fill="none" stroke="${token("ui-dim")}" stroke-width="${n(r * 0.04)}"/>`;
  }).join("");
  const spots = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + 0.3;
    const d = r * (3 + (i % 4) * 1.4);
    return `<rect x="${n(x + Math.cos(a) * d * 1.6)}" y="${n(y + Math.sin(a) * d * 0.7)}" width="${n(r * 0.2)}" height="${n(r * 0.14)}" rx="${n(r * 0.03)}" transform="rotate(${i * 30} ${n(x + Math.cos(a) * d * 1.6)} ${n(y + Math.sin(a) * d * 0.7)})" fill="#fff" fill-opacity=".3"/>`;
  }).join("");
  return `${spots}${links}<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${token("ink-3")}" stroke="${INK}" stroke-width="${n(r * 0.1)}"/><rect x="${n(x - r * 0.16)}" y="${n(y - r * 1.12)}" width="${n(r * 0.32)}" height="${n(r * 0.2)}" rx="${n(r * 0.05)}" fill="${token("ui-dim")}" stroke="${INK}" stroke-width="${n(r * 0.05)}"/><clipPath id="ball"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.95)}"/></clipPath><g clip-path="url(#ball)">${tiles.join("")}<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#ballshade)"/></g><defs><radialGradient id="ballshade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".55"/></radialGradient></defs>${`<path d="M${n(x - r * 0.42)} ${n(y - r * 0.62)} l${n(r * 0.1)} ${n(-r * 0.24)} l${n(r * 0.1)} ${n(r * 0.24)} l${n(r * 0.24)} ${n(r * 0.1)} l${n(-r * 0.24)} ${n(r * 0.1)} l${n(-r * 0.1)} ${n(r * 0.24)} l${n(-r * 0.1)} ${n(-r * 0.24)} l${n(-r * 0.24)} ${n(-r * 0.1)}Z" fill="#fff"/>`}`;
}
