import type { MythicScene } from "../scene";
import { SKETCHES } from "./index";

/**
 * The direction shown while the owner chooses, for the films only: the page
 * names it ("a" or "b") before a scene begins. Unset, the game plays today's
 * scenes. Goes away with the sketches once they have chosen.
 */
export function sketched<Tone>(
  scene: "gate" | "sword" | "jar" | "plate",
): MythicScene<Tone> | undefined {
  const picked = (globalThis as { __mythicSketch?: string }).__mythicSketch;
  return picked
    ? (SKETCHES[`${scene}-${picked}`] as MythicScene<Tone> | undefined)
    : undefined;
}
