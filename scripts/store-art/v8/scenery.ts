/**
 * Scenery for the v8 store art: the big set pieces behind and round the
 * stories (a stage's curtains and lamps, a race's chequers and flags, a
 * spring's stones and bushes). Like props.ts, drawn in the game's ink and
 * tokens; positions and sizes in px.
 */
import { GOLD, INK, PAPER, mix } from "../v7/kit";
import { token } from "../../app-store/compose";

const n = (v: number) => v.toFixed(0);

/** A theatre curtain down one side of a canvas W wide, w wide and h tall, gathered in folds. */
export function curtain(
  W: number,
  side: "left" | "right",
  w: number,
  h: number,
) {
  const red = token("hot-fill");
  const folds = 5;
  const x0 = side === "left" ? 0 : W;
  const dir = side === "left" ? 1 : -1;
  const hem = Array.from({ length: folds }, (_, i) => {
    const a = x0 + (dir * (w * (folds - i))) / folds;
    const b = x0 + (dir * (w * (folds - i - 1))) / folds;
    return `Q${n((a + b) / 2)} ${n(h + w * 0.12)} ${n(b)} ${n(h - (i % 2 ? 0 : w * 0.04))}`;
  }).join(" ");
  const shade = Array.from({ length: folds - 1 }, (_, i) => {
    const x = x0 + (dir * (w * (i + 1))) / folds;
    return `<line x1="${n(x)}" y1="0" x2="${n(x)}" y2="${n(h - w * 0.02)}" stroke="${INK}" stroke-opacity=".28" stroke-width="${n(w * 0.05)}"/>`;
  }).join("");
  return `<path d="M${n(x0)} 0 L${n(x0 + dir * w)} 0 L${n(x0 + dir * w)} ${n(h)} ${hem} Z" fill="${mix(red, 70, INK)}" stroke="${INK}" stroke-width="${n(w * 0.03)}" stroke-linejoin="round"/>${shade}`;
}

/** The scalloped pelmet across the top of a stage W wide, h deep, with a gold fringe. */
export function pelmet(W: number, h: number) {
  const red = token("hot-fill");
  const count = Math.round(W / (h * 1.6));
  const step = W / count;
  const scallops = Array.from(
    { length: count },
    (_, i) =>
      `Q${n(W - (i + 0.5) * step)} ${n(h * 1.55)} ${n(W - (i + 1) * step)} ${n(h)}`,
  ).join(" ");
  return `<path d="M0 0 L${W} 0 L${W} ${n(h)} ${scallops} Z" fill="${mix(red, 78, INK)}" stroke="${INK}" stroke-width="${n(h * 0.06)}" stroke-linejoin="round"/><path d="M${W} ${n(h)} ${scallops}" fill="none" stroke="${GOLD}" stroke-width="${n(h * 0.07)}" transform="translate(0 ${n(-h * 0.1)})"/>`;
}

/** A stage lamp hanging at (x, y), r across, lit in a colour. */
export function lamp(x: number, y: number, r: number, colour: string) {
  return `<rect x="${n(x - r * 0.12)}" y="${n(y - r * 1.5)}" width="${n(r * 0.24)}" height="${n(r)}" fill="${token("ink-3")}"/><path d="M${n(x - r * 0.55)} ${n(y - r * 0.7)} L${n(x + r * 0.55)} ${n(y - r * 0.7)} L${n(x + r * 0.8)} ${n(y + r * 0.4)} L${n(x - r * 0.8)} ${n(y + r * 0.4)}Z" fill="${token("ink-3")}" stroke="${INK}" stroke-width="${n(r * 0.1)}" stroke-linejoin="round"/><ellipse cx="${n(x)}" cy="${n(y + r * 0.4)}" rx="${n(r * 0.8)}" ry="${n(r * 0.22)}" fill="${mix(colour, 60, "#fff")}" stroke="${INK}" stroke-width="${n(r * 0.08)}"/>`;
}

/** A strip of chequers, w by h, its top left at (x, y), in squares of side sq. */
export function chequers(
  x: number,
  y: number,
  w: number,
  h: number,
  sq: number,
) {
  const cells: string[] = [];
  for (let r = 0; r * sq < h; r++)
    for (let c = r % 2; c * sq < w; c += 2)
      cells.push(
        `<rect x="${n(x + c * sq)}" y="${n(y + r * sq)}" width="${n(Math.min(sq, w - c * sq))}" height="${n(Math.min(sq, h - r * sq))}"/>`,
      );
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${PAPER}"/><g fill="${INK}">${cells.join("")}</g>`;
}

/** A chequered flag on a pole planted at (x, y), h tall, flying to one side. */
export function raceFlag(x: number, y: number, h: number, dir: 1 | -1) {
  const fw = h * 0.5;
  const fx = dir === 1 ? x : x - fw;
  return `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y - h)}" stroke="${INK}" stroke-width="${n(h * 0.05)}" stroke-linecap="round"/>${chequers(fx, y - h, fw, h * 0.34, h * 0.085)}<rect x="${n(fx)}" y="${n(y - h)}" width="${n(fw)}" height="${n(h * 0.34)}" fill="none" stroke="${INK}" stroke-width="${n(h * 0.025)}"/><circle cx="${n(x)}" cy="${n(y - h)}" r="${n(h * 0.045)}" fill="${GOLD}" stroke="${INK}" stroke-width="${n(h * 0.02)}"/>`;
}

/** A smooth stone sitting at (x, y), w wide. */
export function stone(x: number, y: number, w: number) {
  const grey = token("ui-dim");
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w / 2)}" ry="${n(w * 0.3)}" fill="${mix(grey, 80, PAPER)}" stroke="${mix(grey, 55, INK)}" stroke-width="${n(w * 0.05)}"/><ellipse cx="${n(x - w * 0.1)}" cy="${n(y - w * 0.1)}" rx="${n(w * 0.2)}" ry="${n(w * 0.08)}" fill="#fff" fill-opacity=".5"/>`;
}

/** A round bush standing on (x, y), w wide, in a green. */
export function bush(x: number, y: number, w: number, green: string) {
  const blob = (dx: number, dy: number, r: number) =>
    `<circle cx="${n(x + dx * w)}" cy="${n(y - dy * w)}" r="${n(r * w)}"/>`;
  return `<g fill="${mix(green, 72, INK)}">${blob(-0.28, 0.2, 0.24)}${blob(0.28, 0.22, 0.26)}${blob(0, 0.36, 0.32)}</g><g fill="${mix(green, 88, INK)}">${blob(-0.2, 0.26, 0.16)}${blob(0.1, 0.44, 0.2)}</g>`;
}
