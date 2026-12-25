import type { MythicScene } from "../scene";
import { GATE_A } from "./gate-a";
import { GATE_B } from "./gate-b";
import { JAR_A } from "./jar-a";
import { JAR_B } from "./jar-b";
import { PLATE_A } from "./plate-a";
import { PLATE_B } from "./plate-b";
import { SWORD_A } from "./sword-a";
import { SWORD_B } from "./sword-b";

/** Two directions a scene, for the owner to pick from. */
export const SKETCHES: Record<string, MythicScene<never>> = {
  "gate-a": GATE_A,
  "gate-b": GATE_B,
  "sword-a": SWORD_A,
  "sword-b": SWORD_B,
  "jar-a": JAR_A,
  "jar-b": JAR_B,
  "plate-a": PLATE_A,
  "plate-b": PLATE_B,
};
