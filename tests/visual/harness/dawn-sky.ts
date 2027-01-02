// The boot screen's sky, in a script of its own: it opens while the game's
// scripts load, as in boot.ts.
import "./motion-asked";
import { openDawnSky } from "../../../apps/client/src/curtain/dawn-sky";

openDawnSky();
