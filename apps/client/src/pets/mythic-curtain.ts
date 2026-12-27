/**
 * Aurora Bloom's curtain of light, its colours in one place: the light of
 * its aura's rays (mythic-fx.ts), and their edge (the canvases,
 * mythic-fx-canvas.ts), worked out from that light. The curtain it arrives
 * in is bigger and deeper, in its skin's own green and violet
 * (mythic-entrance.ts, mythic/arrival-light.ts).
 */
import type { PetSkin } from "../../../../packages/shared/src/pets";
import { dark, light, unlight } from "./pet-colour";

/** How far toward white the curtain's light is from its skin's accent. */
export const CURTAIN_LIGHT = 0.45;
/** How much deeper than its accent the curtain's edge is (toward the pets' ink). */
const EDGE_DEEPEN = 0.35;

const lights = new Map<string, string>();
/** The curtain's light: a light tint of its skin's accent, made once per skin. */
export function curtainLight(skin: PetSkin): string {
  let c = lights.get(skin.id);
  if (!c) lights.set(skin.id, (c = light(skin.colors.accent, CURTAIN_LIGHT)));
  return c;
}

const edges = new Map<string, string>();
/**
 * The edge under a curtain ray, from its light: the light alone fades into
 * a light backdrop (the Lobby's den, the Plaza's floor by day), so each ray
 * rides on its skin's own accent (the tint undone), deepened enough to read
 * there while sinking into a dark backdrop, where the light leads. Green
 * grass stays the hard case: no depth of edge lifts it. Made once per colour.
 */
export function curtainEdge(curtain: string): string {
  let c = edges.get(curtain);
  if (!c)
    edges.set(
      curtain,
      (c = dark(unlight(curtain, CURTAIN_LIGHT), EDGE_DEEPEN)),
    );
  return c;
}
