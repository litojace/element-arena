/**
 * Scenery for the v8 store art: the theatre round the open-mic night (its
 * curtains, pelmet and lamps). Like props.ts, drawn in the game's ink and
 * tokens; positions and sizes in px.
 */
import { GOLD, INK, mix } from "../v7/kit";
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
