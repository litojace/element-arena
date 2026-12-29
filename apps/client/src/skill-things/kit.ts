/**
 * What the skill and rite things share: their pen, and the parts more than one
 * of them is made of. Every thing is one object on a 64 grid, its own
 * material, lit from the top left, drawn in flat tones (no filters or
 * gradients: the fight's buttons repaint them while they cool down), inside
 * the 30-unit circle round (32, 32) so that a round button cuts nothing off.
 */
export type Element =
  | "electric"
  | "fire"
  | "water"
  | "aura"
  | "light"
  | "psychic"
  | "earth"
  | "shadow"
  | "nature";

/** A thing, and what stands round it when it is shown in a scene. */
export interface Thing {
  el: Element;
  draw: () => string;
  /** The place behind it, over the element's sky (tile.ts). */
  scene: () => string;
}

/** The outline: `width` in units of the 64 grid. */
export const ink = (width = 2.4) =>
  `stroke="#0d0d0f" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
export const INK = ink();
export const line = (d: string, color: string, width: number, more = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const shape = (d: string, fill: string, outline = "") =>
  `<path d="${d}" fill="${fill}" ${outline}/>`;
export const at = (
  x: number,
  y: number,
  turn: number,
  scale: number,
  art: string,
) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${art}</g>`;
/** The shadow a standing thing leaves where it meets the ground. */
export const footShadow = (x = 32, y = 57, rx = 19, ry = 3.4) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0d0d0f" opacity=".45"/>`;

/**
 * A cut bolt of gold, white-hot down its middle, as Voltkit's fight draws it:
 * 28 wide and 45 tall about its middle, its point down. `light` is the side
 * the light falls on once it is turned.
 */
export function bolt(
  x: number,
  y: number,
  turn: number,
  scale: number,
  light: "left" | "right" = "left",
) {
  const shade =
    light === "left"
      ? "M14 -7L-7 23L-5 15.500L7 -2.500L1.500 -2.500L3 -7ZM8 -22L3 -7L-1 -7L3.500 -22Z"
      : "M-4 -22L-13 4L-8.500 4L0 -22ZM-2 4L-7 23L-.5 13.500L2.200 4Z";
  return at(
    x,
    y,
    turn,
    scale,
    shape(
      "M8 -22L-4 -22L-13 4L-2 4L-7 23L14 -7L3 -7Z",
      "#ffc52e",
      ink(2.6 / scale),
    ) +
      shape(shade, "#ee8a1c") +
      line("M1.500 -17L-6 -.8L4 -1.600L-2.200 11", "#fff8dc", 3.4),
  );
}

/** Two lobes of flour, or dust, knocked up from the ground. */
export const puff = (
  x: number,
  y: number,
  r: number,
  lit: string,
  shade: string,
) =>
  `<path d="M${x - r * 1.7} ${y + r * 0.7}a${r} ${r} 0 0 1 ${r * 0.7} ${-r * 1.5}a${r} ${r} 0 0 1 ${r * 1.9} ${-r * 0.1}a${r * 0.85} ${r * 0.85} 0 0 1 ${r * 0.8} ${r * 1.6}Z" fill="${lit}" ${ink(1.8)}/>` +
  line(`M${x - r * 1.2} ${y + r * 0.25}H${x + r * 1.2}`, shade, r * 0.5);
