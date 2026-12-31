import { mixColour } from "../animation/colour-cycle";
import { boltTones } from "../fx-bits/current";
import { iceTones } from "../fx-bits/crystal";
import { WATER } from "../fx-bits/water";
import { fireTones, type FireTones } from "../fire/tones";
import { coldOf } from "../skill-fx/duskveil/cold-flame";
import { mothLook } from "../skill-fx/lumoth/moth-look";
import { sunTones } from "../skill-fx/sunbara/sun-tones";
import { PRISM } from "../ultimate-fx/crystal";
import { MOONLIT } from "../ultimate-fx/full-moon";
import { MIND } from "../ultimate-fx/mind-maze";
import { WRAITH } from "../ultimate-fx/wraith-figure";

/** The colours of a light, all from the tones its move is drawn in. */
export interface LightTones {
  /** What it adds to what it falls on. */
  light: number;
  /** What it lays on a floor too bright to be lit up. */
  tint: number;
  /** Its hottest, or a glint's middle. */
  core: number;
}
const WHITE = 0xffffff;
// Gold, and amber where it is laid on: a red or violet floor is a warning,
// and fire's own orange turns pink over a violet court.
const ofFire = ({ gold, body, pale }: FireTones): LightTones => ({
  light: gold,
  tint: mixColour(body, gold, 0.6),
  core: pale,
});
/** What gives no light of its own: the day on it, in its own colour. */
const daylit = (color: number): LightTones => ({
  light: mixColour(color, WHITE, 0.3),
  tint: color,
  core: mixColour(color, WHITE, 0.85),
});
const OF = {
  lightning: (color: number): LightTones => {
    const { body, lit } = boltTones(color);
    return { light: body, tint: body, core: lit };
  },
  coals: (color: number) => ofFire(fireTones(color, "coals")),
  molten: (color: number) => ofFire(fireTones(color, "molten")),
  sun: (color: number): LightTones => {
    const { gold, body, pale } = sunTones(color);
    return { light: gold, tint: body, core: pale };
  },
  // Its own green, lit with gold as its wings are.
  moth: (color: number): LightTones => {
    const { wing, gold } = mothLook(color);
    return {
      light: mixColour(wing, gold, 0.2),
      tint: wing,
      core: mixColour(gold, WHITE, 0.6),
    };
  },
  ice: (color: number): LightTones => {
    const { mid, lit, core } = iceTones(color);
    return { light: lit, tint: mid, core };
  },
  water: (color: number): LightTones => ({
    light: mixColour(color, WHITE, 0.4),
    tint: color,
    core: WATER.foam,
  }),
  // The blue a prism throws: her own is near the violet of a warning.
  crystal: (color: number): LightTones => ({
    light: mixColour(color, PRISM[1], 0.6),
    tint: mixColour(color, PRISM[1], 0.5),
    core: WHITE,
  }),
  // Far paler than its owner's pink, which on the floor would read as red.
  mind: (color: number): LightTones => ({
    light: mixColour(color, MIND.pale, 0.45),
    tint: mixColour(color, MIND.pale, 0.5),
    core: MIND.pale,
  }),
  moon: (): LightTones => ({
    light: MOONLIT.cream,
    tint: MOONLIT.cream,
    core: WHITE,
  }),
  // Its green, never its violet.
  cold: (color: number): LightTones => {
    const { light, bone } = coldOf(color);
    return { light, tint: light, core: bone };
  },
  earth: daylit,
  leaf: daylit,
  // The sky's cool shine on something wet and black.
  ink: (color: number): LightTones => {
    const shine = mixColour(color, WRAITH.steel, 0.8);
    return { light: shine, tint: shine, core: WHITE };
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
