import { line, path } from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import { inked } from "../../neon-campus/props/inked";

/** A square buckle round (0, 0), its tongue across it. */
export const buckle = (metal: Fabric, ink: string) =>
  inked(path("M-5 -4.4H5V4.4H-5Z", metal.base), ink, 1.8) +
  line("M-3.4 -2.4H3.2", metal.light, 1.3) +
  line("M0 -1V2.6", ink, 1.6);
