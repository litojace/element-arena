/** The dark where a thing meets the Roots' floor: it is there in any light. */
import { ROOTS } from "./roots-palette";
import { reaches } from "./roots-light";
import { bloom, type Ctx } from "./brush";

export const footShade = (c: Ctx, x: number, y: number, rx: number, a = 0.5) =>
  bloom(
    c,
    x,
    y,
    rx,
    rx * 0.16,
    ROOTS.earthDeep,
    a * (0.6 + reaches(x, y) * 0.4),
  );
