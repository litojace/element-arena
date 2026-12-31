import { mixColour } from "../animation/colour-cycle";
import { boltTones } from "../fx-bits/current";
import { iceTones } from "../fx-bits/crystal";
import { fireTones } from "../fire/tones";

/** The colours of a light, all from the tones its move is drawn in. */
export interface LightTones {
  /** What it adds to what it falls on. */
  light: number;
  /** What it lays on a floor too bright to be lit up. */
  tint: number;
  /** Its hottest, or a glint's middle. */
  core: number;
}
const OF = {
  lightning: (color: number): LightTones => {
    const { body, lit } = boltTones(color);
    return { light: body, tint: body, core: lit };
  },
  // Gold, and amber where it is laid on: a red or violet floor is a warning,
  // and its own orange turns pink over a violet court.
  coals: (color: number): LightTones => {
    const { gold, body, pale } = fireTones(color, "coals");
    return { light: gold, tint: mixColour(body, gold, 0.6), core: pale };
  },
  ice: (color: number): LightTones => {
    const { mid, lit, core } = iceTones(color);
    return { light: lit, tint: mid, core };
  },
};
export type LightSource = keyof typeof OF;

/** One for each source and colour, as lights ask for it every frame. */
const known = new Map<string, LightTones>();
export function lightTones(source: LightSource, color: number): LightTones {
  const key = `${source} ${color}`;
  let tones = known.get(key);
  if (!tones) known.set(key, (tones = OF[source](color)));
  return tones;
}
