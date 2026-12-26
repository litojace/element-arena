import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { LEGEND_VICTORIES, type LegendVictory } from "../legend-victories";
import type { Moment } from "./moment";

/** A collection's victory that is a scene of its own (legend-victories/). */
export function collectionScene(collection: LegendVictory) {
  const scene = LEGEND_VICTORIES[collection];
  return {
    ms: scene.length * 1000,
    draw: ({ ctx, under, x, ground }, k) =>
      scene.draw(
        ctx.scene?.behind ?? under,
        x,
        ground - WORLD_ART.fighterFeet * ctx.sc,
        ctx.sc,
        k * scene.length,
        ctx.flat,
        ctx.plain || !ctx.ambient,
      ),
  } satisfies Moment;
}
