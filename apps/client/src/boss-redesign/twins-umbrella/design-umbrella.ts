// The Storm Twins as the owner chose them (docs/bosses-own-design/, "Storm
// Twins: a new pair", B): two living umbrellas and nothing else. Fizz is flung
// open and can't stand still; Crackle keeps himself half shut, and drips.
import { shippedPage } from "../kit/shipped";
import type { TwinsDesign } from "../twins/design";
import { standsAt } from "./finale";
import { PARTS } from "./parts";
import { umbrellaPieces } from "./pieces";
import { linking, TEMPER } from "./temper";

export const TWINS_UMBRELLA: TwinsDesign = {
  name: "umbrella",
  build: {
    ...PARTS,
    temper: TEMPER,
    stands: standsAt,
    joins: (cue) => cue.dead || linking(cue),
  },
  pieces: umbrellaPieces,
  picture: shippedPage("twins-umbrella"),
};
