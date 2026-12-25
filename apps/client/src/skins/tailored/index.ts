import { offerTailored } from "./preview";
import { ORACLE_PORCELAIN } from "./goldmend/mystowl";
import { THUNDERGLAZE } from "./goldmend/voltkit";
import { HELLFORGE } from "./void/cindrake";
import { STORM_REVENANT } from "./void/voltkit";
import { GLACELLE } from "./costumes/glacelle";
import { TIDEFIN } from "./costumes/tidefin";
import { VOLTKIT } from "./costumes/voltkit";

/** The costumes drawn this way so far (owner's pick, 25 Dec 2026). */
offerTailored("voltkit-hon-viet", VOLTKIT);
offerTailored("tidefin-hon-viet", TIDEFIN);
offerTailored("glacelle-hon-viet", GLACELLE);

/** The Mythicals of 2.0: samples for the owner (Dec 2026). */
offerTailored("voltkit-stormcrown", STORM_REVENANT);
offerTailored("cindrake-sunforged", HELLFORGE);
offerTailored("voltkit-goldmend", THUNDERGLAZE);
offerTailored("mystowl-goldmend", ORACLE_PORCELAIN);
