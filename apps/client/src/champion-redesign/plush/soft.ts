import { mixHex } from "../../champion-markings";
import { dot, flat, line, type definitions } from "../kit";

/**
 * What the soft designs share, taken from Sunbara: one big smooth shape lit
 * from above, a small face with clear space round it, stubby limbs that melt
 * into the body, and no hard patch anywhere.
 */
export type Kit = ReturnType<typeof definitions>;
export interface Fur {
  /** Where the light lands. */
  lit: string;
  coat: string;
  mid: string;
  /** The turn away from the light: warm, never gray. */
  deep: string;
  ink: string;
}

/** Fur on a ball at (x, y): the light sits up and to the left on it. */
export const ball = (
  k: Kit,
  name: string,
  fur: Fur,
  [x, y, r]: readonly [number, number, number],
) =>
  k.radial(
    name,
    [x - r * 0.24, y - r * 0.5, r * 1.62],
    [
      [0, fur.lit],
      [0.3, fur.coat],
      [0.66, fur.mid],
      [1, fur.deep],
    ],
  );

/** A soft sheen on the crown: gloss with no hard edge. */
export const sheen = (
  k: Kit,
  name: string,
  [x, y, rx, ry]: readonly [number, number, number, number],
  strength = 0.75,
) => {
  const fill = k.radial(
    name,
    [0, 0, 1],
    [
      [0, "#ffffff", strength],
      [0.45, "#ffffff", strength * 0.55],
      [1, "#ffffff", 0],
    ],
  );
  return `<g transform="translate(${x} ${y}) rotate(-16) scale(${rx} ${ry})"><circle r="1" fill="${fill}" stroke="none"/></g>`;
};

/** Two warm cheeks. */
export const blush = (
  k: Kit,
  places: readonly (readonly [number, number])[],
  color: string,
  [rx, ry]: readonly [number, number] = [11, 7],
) =>
  places
    .map(([x, y], i) =>
      dot(
        x,
        y,
        rx,
        ry,
        k.radial(
          `blush${i}`,
          [x, y, rx],
          [
            [0, color, 0.85],
            [0.5, color, 0.6],
            [1, color, 0],
          ],
        ),
      ),
    )
    .join("");

/** Moves a path sideways: a front ear, set where it stands in profile. */
export const shift = (dx: number) => (d: string) =>
  d.replace(
    /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
    (_, x, y) => `${+(Number(x) + dx).toFixed(2)} ${y}`,
  );

/** The light a lamp at (x, y) throws on whatever this is drawn inside. */
export const lampLight = (
  k: Kit,
  name: string,
  color: string,
  [x, y, r]: readonly [number, number, number],
  strength = 0.7,
) =>
  dot(
    x,
    y,
    r,
    r,
    k.radial(
      name,
      [x, y, r],
      [
        [0, color, strength],
        [0.5, color, strength * 0.45],
        [1, color, 0],
      ],
    ),
  );

/** An eye set lower on the face than the game's own line of sight. */
export const lowered = (eye: string, dy: number) =>
  `<g transform="translate(0 ${dy})">${eye}</g>`;

/** A stubby foot, a little loaf with two creases. */
export const stub = (k: Kit, fur: Fur, x: number, half = 16) =>
  k.form(
    `M${x - half * 0.7} 152Q${x - half} 160 ${x - half} 168Q${x - half} 176.5 ${x} 176.5Q${x + half} 176.5 ${x + half} 168Q${x + half} 160 ${x + half * 0.7} 152Z`,
    k.linear(
      `stub${x}`,
      [0, 152, 0, 178],
      [
        [0, fur.deep],
        [0.35, fur.mid],
        [0.75, fur.coat],
        [1, fur.mid],
      ],
    ),
    line(`M${x - 5} 171.5v4.5M${x + 5} 171.5v4.5`, fur.ink, 1.9, 0.6),
  );

/** The shade a head casts on the body under it. */
export const underHead = (color: string, y = 121) =>
  flat(`M50 98H150V${y}Q100 ${y + 21} 50 ${y}Z`, color, 0.38);

/** A color warmed toward another, for the shade side of a fur. */
export const warm = (color: string, by: string, amount: number) =>
  mixHex(color, by, amount);
