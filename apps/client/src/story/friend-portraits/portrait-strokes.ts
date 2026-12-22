/**
 * The pieces a friend's face is drawn from (friend-faces.ts), as SVG in the
 * champions' own art units: the big glossy eyes, brows, mouths and blush of
 * creature-design.ts, with a look and a lid of their own.
 */
const INK = "#1b1636";
const n = (v: number) => +v.toFixed(2);
const ellipse = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  opacity = 1,
) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="none"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;

export const line = (d: string, color = INK, width = 3) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const fill = (d: string, color: string) =>
  `<path d="${d}" fill="${color}" stroke="none"/>`;
export const blush = (x: number, y: number, rx = 8, ry = 4.5) =>
  ellipse(x, y, rx, ry, "#ff8fb0", 0.6);

export interface Eye {
  x: number;
  y?: number;
  w?: number;
  h?: number;
  /** The iris's colour. */
  ring: string;
  /** Where it looks: -1..1 across and down. */
  look?: [number, number];
}
/** An open eye on a white, so where it looks is plain at any size. */
export function lookingEye({ x, y = 93, w = 11, h = 13, ring, look }: Eye) {
  const [lx, ly] = look ?? [0, 0];
  const cx = x + lx * w * 0.34,
    cy = y + ly * h * 0.28;
  return `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fffdf6" stroke="${INK}" stroke-width="2.6"/>${ellipse(cx, cy, w * 0.66, h * 0.72, INK)}${ellipse(cx, cy + h * 0.2, w * 0.48, h * 0.4, ring)}${ellipse(cx, cy + h * 0.12, w * 0.28, h * 0.28, INK)}${ellipse(cx - w * 0.2, cy - h * 0.3, w * 0.24, h * 0.21, "#ffffff")}${ellipse(cx + w * 0.26, cy + h * 0.3, w * 0.11, h * 0.09, "#ffffff")}`;
}
/** The champions' own wide dark eye, with two bright catchlights. */
export function shiningEye({ x, y = 93, w = 11.7, h = 13.4, ring }: Eye) {
  return `${ellipse(x, y, w, h, INK)}${ellipse(x, y + h * 0.3, w * 0.74, h * 0.52, ring)}${ellipse(x, y + h * 0.22, w * 0.42, h * 0.4, INK)}${ellipse(x - w * 0.28, y - h * 0.36, w * 0.46, h * 0.38, "#ffffff")}${ellipse(x + w * 0.38, y + h * 0.3, w * 0.2, h * 0.17, "#ffffff")}${ellipse(x + w * 0.42, y - h * 0.46, w * 0.12, h * 0.1, "#ffffff")}`;
}
/** An open, laughing mouth `w` wide with its tongue. */
export const openMouth = (x: number, y: number, w: number, h: number) =>
  `<path d="M${n(x - w)} ${y}Q${x} ${n(y + h * 0.22)} ${n(x + w)} ${y}Q${n(x + w * 0.8)} ${n(y + h)} ${x} ${n(y + h)}Q${n(x - w * 0.8)} ${n(y + h)} ${n(x - w)} ${y}Z" fill="${INK}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>${ellipse(x, y + h * 0.76, w * 0.5, h * 0.2, "#ff7d9c")}`;
/** A shut eye: `bend` up for a laughing arc, down for a calm one. */
export const shutEye = (x: number, y: number, w: number, bend: number) =>
  line(`M${n(x - w)} ${y}Q${x} ${n(y + bend)} ${n(x + w)} ${y}`, INK, 4);
/** A lid over the top of an eye, `drop` of its height (0..1) down. */
export function lid(
  { x, y = 93, w = 11.7, h = 13.4 }: Omit<Eye, "ring">,
  drop: number,
  skin: string,
) {
  const level = y - h + 2 * h * drop;
  const half = (w + 1.4) * Math.sqrt(1 - ((level - y) / h) ** 2);
  return `<path d="M${n(x - half)} ${n(level)}A${n(w + 1.4)} ${n(h + 1.4)} 0 0 1 ${n(x + half)} ${n(level)}Q${x} ${n(level - h * 0.42)} ${n(x - half)} ${n(level)}Z" fill="${skin}" stroke="none"/>${line(`M${n(x - half)} ${n(level)}Q${x} ${n(level - h * 0.42)} ${n(x + half)} ${n(level)}`, INK, 3)}`;
}
