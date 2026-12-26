import { offerTailored } from "./preview";
import { KILNHEART } from "./goldmend/cindrake";
import { FROSTGLAZE } from "./goldmend/glacelle";
import { CELADON_TIDE } from "./goldmend/tidefin";
import { ORACLE_PORCELAIN } from "./goldmend/mystowl";
import { THUNDERGLAZE } from "./goldmend/voltkit";
import { CRESCENT_VESSEL } from "./goldmend/duskveil";
import { MENDED_MOUNTAIN } from "./goldmend/terradon";
import { LUMEN_RELIC } from "./goldmend/lumoth";
import { PRISM_RELIQUARY } from "./goldmend/auralynx";
import { CRIMSON_SOVEREIGN } from "./void/duskveil";
import { OBSIDIAN_BULWARK } from "./void/terradon";
import { FALLEN_LIGHTBRINGER } from "./void/lumoth";
import { SPECTRAL_WARDEN } from "./void/auralynx";
import { HELLFORGE } from "./void/cindrake";
import { VOID_INQUISITOR } from "./void/mystowl";
import { RIMEBANE } from "./void/glacelle";
import { ABYSSAL_REAVER } from "./void/tidefin";
import { STORM_REVENANT } from "./void/voltkit";
import { GLACELLE } from "./costumes/glacelle";
import { TIDEFIN } from "./costumes/tidefin";
import { VOLTKIT } from "./costumes/voltkit";

/** The costumes drawn this way so far (owner's pick, 25 Dec 2026). */
offerTailored("voltkit-hon-viet", VOLTKIT);
offerTailored("tidefin-hon-viet", TIDEFIN);
offerTailored("glacelle-hon-viet", GLACELLE);

/** The Mythicals drawn anew for 2.0 (owner, 25 Dec 2026). */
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
offerTailored("auralynx-celestial-sage", SPECTRAL_WARDEN);
offerTailored("auralynx-goldmend", PRISM_RELIQUARY);
offerTailored("lumoth-starweaver", FALLEN_LIGHTBRINGER);
offerTailored("lumoth-goldmend", LUMEN_RELIC);
offerTailored("terradon-world-shell", OBSIDIAN_BULWARK);
offerTailored("terradon-goldmend", MENDED_MOUNTAIN);
offerTailored("duskveil-eclipse", CRIMSON_SOVEREIGN);
offerTailored("duskveil-goldmend", CRESCENT_VESSEL);
