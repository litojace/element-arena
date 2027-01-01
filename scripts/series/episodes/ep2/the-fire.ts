/** The game's fire, loaded once for the oven, the nut and the blast. */
import { loadFire } from "../../props/fire/flames";
import { once } from "./once";

export const theFire = once(loadFire);
