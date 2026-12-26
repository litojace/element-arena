import { mixHex } from "../../champion-markings";
import type { Kit } from "./types";

/**
 * What a garment is woven of. Each cloth takes the light its own way: silk
 * throws it back in narrow bands with a bright far edge, cotton turns softly
 * from light to shade, polished hemp stays dark with one broad cool sheen, and
 * velvet is darkest where it faces you and pale where its pile turns away.
 * The light is the bodies' own: from above, on the viewer's left.
 */
export type Weave = "silk" | "cotton" | "hemp" | "velvet";
export interface Fabric {
  weave: Weave;
  base: string;
  /** Where the light lands, and the turn away from it. */
  light: string;
  deep: string;
}
const WARM_LIGHT = "#fff4dc",
  COOL_LIGHT = "#b9cdf5",
  NIGHT = "#150c33";
const TURN: Record<Weave, readonly [light: string, lit: number, deep: number]> =
  {
    silk: [WARM_LIGHT, 0.62, 0.5],
    cotton: [WARM_LIGHT, 0.34, 0.4],
    hemp: [COOL_LIGHT, 0.42, 0.5],
    velvet: [COOL_LIGHT, 0.5, 0.55],
  };
export const fabric = (
  weave: Weave,
  base: string,
  own: Partial<Pick<Fabric, "light" | "deep">> = {},
): Fabric => {
  const [light, lit, deep] = TURN[weave];
  return {
    weave,
    base,
    light: mixHex(base, light, lit),
    deep: mixHex(base, NIGHT, deep),
    ...own,
  };
};

type Stops = readonly (readonly [number, string])[];
/** How the cloth turns from its lit edge to its far one, by weave. */
const turns = ({ weave, base, light, deep }: Fabric): Stops => {
  const half = (a: string, b: string, t = 0.5) => mixHex(a, b, t);
  if (weave === "silk")
    return [
      [0, half(base, deep, 0.35)],
      [0.12, base],
      [0.26, light],
      [0.38, half(base, light, 0.2)],
      [0.56, base],
      [0.66, half(base, light, 0.34)],
      [0.78, half(base, deep, 0.55)],
      [0.92, deep],
      [1, half(base, light, 0.15)],
    ];
  if (weave === "hemp")
    return [
      [0, half(base, deep, 0.4)],
      [0.24, half(base, light, 0.5)],
      [0.44, base],
      [0.8, half(base, deep, 0.7)],
      [1, half(base, light, 0.18)],
    ];
  if (weave === "velvet")
    return [
      [0, half(base, light, 0.62)],
      [0.14, half(base, light, 0.22)],
      [0.34, half(base, deep, 0.3)],
      [0.56, base],
      [0.68, half(base, light, 0.26)],
      [0.8, half(base, deep, 0.45)],
      [0.92, half(base, deep, 0.7)],
      [1, half(base, light, 0.42)],
    ];
  return [
    [0, half(base, light, 0.4)],
    [0.24, half(base, light, 0.8)],
    [0.52, base],
    [0.86, half(base, deep, 0.75)],
    [1, half(base, deep, 0.35)],
  ];
};

/** The cloth between two points: its lit edge, and the one away from it. */
export const clothFill = (
  k: Kit,
  name: string,
  cloth: Fabric,
  span: readonly [number, number, number, number],
) => k.linear(name, span, turns(cloth));
