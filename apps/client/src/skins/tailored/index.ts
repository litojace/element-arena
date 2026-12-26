import { offerTailored } from "./preview";
import { KILNHEART } from "./goldmend/cindrake";
import { FROSTGLAZE } from "./goldmend/glacelle";
import { CELADON_TIDE } from "./goldmend/tidefin";
import { ORACLE_PORCELAIN } from "./goldmend/mystowl";
import { THUNDERGLAZE } from "./goldmend/voltkit";
import { HELLFORGE } from "./void/cindrake";
import { VOID_INQUISITOR } from "./void/mystowl";
import { RIMEBANE } from "./void/glacelle";
import { ABYSSAL_REAVER } from "./void/tidefin";
import { STORM_REVENANT } from "./void/voltkit";
import { ASTRABUN } from "./costumes/astrabun";
import { AURALYNX } from "./costumes/auralynx";
import { CINDRAKE } from "./costumes/cindrake";
import { DUSKVEIL } from "./costumes/duskveil";
import { GLACELLE } from "./costumes/glacelle";
import { HALCYRA } from "./costumes/halcyra";
import { LUMOTH } from "./costumes/lumoth";
import { MYSTOWL } from "./costumes/mystowl";
import { PANGROVE } from "./costumes/pangrove";
import { PYRANDA } from "./costumes/pyranda";
import { SHADOPUS } from "./costumes/shadopus";
import { SUNBARA } from "./costumes/sunbara";
import { TERRADON } from "./costumes/terradon";
import { TIDEFIN } from "./costumes/tidefin";
import { VOLTKIT } from "./costumes/voltkit";

/** The costumes drawn this way so far (owner's pick, 25 Dec 2026). */
offerTailored("voltkit-hon-viet", VOLTKIT);
offerTailored("tidefin-hon-viet", TIDEFIN);
offerTailored("glacelle-hon-viet", GLACELLE);
offerTailored("cindrake-hon-viet", CINDRAKE);
offerTailored("mystowl-hon-viet", MYSTOWL);
offerTailored("shadopus-hon-viet", SHADOPUS);
offerTailored("lumoth-hon-viet", LUMOTH);
offerTailored("duskveil-hon-viet", DUSKVEIL);
offerTailored("astrabun-hon-viet", ASTRABUN);
offerTailored("terradon-hon-viet", TERRADON);
offerTailored("halcyra-hon-viet", HALCYRA);
offerTailored("sunbara-hon-viet", SUNBARA);
offerTailored("auralynx-hon-viet", AURALYNX);
offerTailored("pyranda-hon-viet", PYRANDA);
offerTailored("pangrove-hon-viet", PANGROVE);

/** The Mythicals drawn anew for 2.0 (owner, 25 Dec 2026). Those
 * the owner has not seen yet are in waiting.ts. */
offerTailored("voltkit-stormcrown", STORM_REVENANT);
offerTailored("cindrake-sunforged", HELLFORGE);
offerTailored("voltkit-goldmend", THUNDERGLAZE);
offerTailored("mystowl-goldmend", ORACLE_PORCELAIN);
offerTailored("cindrake-goldmend", KILNHEART);
offerTailored("mystowl-oracle", VOID_INQUISITOR);
offerTailored("tidefin-moontide", ABYSSAL_REAVER);
offerTailored("tidefin-goldmend", CELADON_TIDE);
offerTailored("glacelle-polaris", RIMEBANE);
offerTailored("glacelle-goldmend", FROSTGLAZE);
