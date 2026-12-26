import { mixColour } from "../../animation/colour-cycle";

/** The tones of Sunbara's sunlight, from its colour: brown ink to near white. */
export const sunTones = (color: number) => ({
  ink: mixColour(color, 0x4a1c06, 0.86),
  deep: mixColour(color, 0xf05a00, 0.42),
  body: mixColour(color, 0xffb800, 0.4),
  gold: mixColour(color, 0xffff60, 0.45),
  pale: mixColour(color, 0xffffff, 0.8),
});
export type SunTones = ReturnType<typeof sunTones>;
