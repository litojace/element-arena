// The switch for the 2.0 bosses, imported by main.ts and by the pages that
// draw a boss without it. Taking the import out brings back the drawings
// from before.
import { CRAGMUFF_A } from "./cragmuff/design-a";
import { INKPURR_A } from "./inkpurr/design-a";
import { LUMIWICK_A } from "./lumiwick/design-a";
import { PRISMELL_A } from "./prismell/design-a";
import { useBossRedesign } from "./registry";
import { SNOOZAKU_A } from "./snoozaku/design-a";
import { TIDELOTL_A } from "./tidelotl/design-a";
import { TWINS_A } from "./twins/design-a";

useBossRedesign("grumblecrag", CRAGMUFF_A);
useBossRedesign("tidewyrm", TIDELOTL_A);
useBossRedesign("gloomshade", INKPURR_A);
useBossRedesign("somnara", SNOOZAKU_A);
useBossRedesign("prismatail", PRISMELL_A);
useBossRedesign("emberwing", LUMIWICK_A);
useBossRedesign("storm-twins", TWINS_A);
