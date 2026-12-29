/** Flat drawings and soft shadows, put anywhere on the roof as its pieces. */
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Lens, Place } from "../../ep2/kitchen/lens";
import { CM, lying, standing } from "../../ep2/kitchen/surfaces";
import { nearOf, type Piece } from "./pieces";

/** What is put on the roof, for whatever lens looks at it. */
export type Thing = (lens: Lens) => Piece[];

/** Of those at one depth the higher is before the lower: so far apart. */
const A_LAYER = 0.001;
export interface Laid {
  at: Place;
  /** Before (or behind, below 0) what else stands at that depth. */
  layer?: number;
  /** Turned about `at`, in degrees, clockwise. */
  turn?: number;
  /** It shines by itself, this much. */
  own?: number;
  /** Painted anew for every frame. */
  moves?: boolean;
  /** Where it meets the floor, from 0, in units: its mirror hangs from there. */
  foot?: number;
  /** How much of the shade it stands in is kept off it (surfaces.ts). */
  spared?: Piece["spared"];
}
/** A drawing in cm about (0, 0), upright and facing the lens, that spot at
 *  `at`. */
export function upright(
  lens: Lens,
  art: Picture,
  { at, layer = 0, turn = 0, ...rest }: Laid,
): Piece {
  const flat = standing(lens, art, at),
    angle = (turn * Math.PI) / 180,
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    facing = lens.looks === "wall";
  const turned = (p: Place): Place => {
    const side = facing ? p.x - at.x : at.y - p.y,
      up = p.up - at.up,
      across = side * cos + up * sin;
    return {
      x: facing ? at.x + across : p.x,
      y: facing ? p.y : at.y - across,
      up: at.up + up * cos - side * sin,
    };
  };
  const [a, b, c, d] = flat.corners;
  return {
    ...{ art: flat.art, ...rest },
    corners: [turned(a), turned(b), turned(c), turned(d)],
    near: nearOf(lens, at.x, at.y) + layer * A_LAYER,
  };
}

/** Soft and dark, under whatever stands or hangs over the wet floor. */
const SHADE = "9, 6, 26",
  SHADE_SIZE = 128;
function paintShade() {
  const { canvas, c } = newCanvas(SHADE_SIZE, SHADE_SIZE),
    half = SHADE_SIZE / 2,
    g = c.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, `rgba(${SHADE}, .78)`);
  g.addColorStop(0.55, `rgba(${SHADE}, .42)`);
  g.addColorStop(1, `rgba(${SHADE}, 0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, SHADE_SIZE, SHADE_SIZE);
  return canvas;
}
let shade: HTMLCanvasElement | undefined;
/** `wide` and `deep` in cm; one that hangs `over` the floor has a smaller one. */
export function shadowUnder(
  lens: Lens,
  at: Place,
  [wide, deep]: readonly [number, number],
  floor = 0,
): Piece {
  shade ??= paintShade();
  const k = Math.max(0.35, 1 - (at.up - floor) * 0.9),
    x = (wide * k) / CM / 2,
    y = (deep * k) / CM / 2;
  return {
    art: shade,
    corners: lying([at.x - x, at.x + x], [at.y - y, at.y + y], floor + 0.004),
    // (Under everybody: nobody's shadow lies on somebody's feet.)
    near: nearOf(lens, at.x, at.y) - 0.3,
  };
}
