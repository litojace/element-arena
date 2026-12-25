import { offerTailored } from "./preview";
import { GLACELLE_A, GLACELLE_B } from "./costumes/glacelle";
import { TIDEFIN_A, TIDEFIN_B } from "./costumes/tidefin";
import { VOLTKIT_A, VOLTKIT_B } from "./costumes/voltkit";

/**
 * The costumes drawn this way so far: the direction the game wears, and both
 * that were drawn to choose from.
 */
offerTailored("voltkit-hon-viet", "a", { a: VOLTKIT_A, b: VOLTKIT_B });
offerTailored("tidefin-hon-viet", "b", { a: TIDEFIN_A, b: TIDEFIN_B });
offerTailored("glacelle-hon-viet", "a", { a: GLACELLE_A, b: GLACELLE_B });
