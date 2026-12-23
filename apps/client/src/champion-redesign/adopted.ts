// The switch for the 2.0 champions: every page and script that draws a champion
// through creature-design.ts draws these. Taking this file's import out of
// creature-design.ts brings back the drawings from before.
import { POLISHED } from "./plush/index";
import { adoptRedesigns } from "./registry";

// Handed over as a function: a script may load a design before the renderer,
// and POLISHED is then not filled in yet.
adoptRedesigns(() => POLISHED);
