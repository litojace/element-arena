/**
 * Which of Inkwell Gardens' lamps burn together. The wide view's catch by
 * how near they are to the water; some always show, in the unlit picture
 * too: cats' eyes, and Glim's own small glow.
 */
import type { Lamps } from "./night";

export type Depth = "near" | "middle" | "far";
export type Garden = Lamps<Depth | "always">;
