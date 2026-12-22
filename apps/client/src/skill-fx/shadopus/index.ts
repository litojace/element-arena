import type { ChampionFx } from "../move";
import { inkCloud } from "./ink-cloud";
import { inkJet } from "./ink-jet";
import { inkStrike } from "./ink-strike";
import { tentacleLash } from "./tentacle-lash";

/** Shadopus's basic attack and skills, a file each. */
export const shadopusFx: ChampionFx = {
  "tentacle-lash": tentacleLash,
  "ink-jet": inkJet,
  "ink-strike": inkStrike,
  "ink-cloud": inkCloud,
};
