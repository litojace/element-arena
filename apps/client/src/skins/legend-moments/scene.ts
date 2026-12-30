import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { LEGEND_ENTRANCES, type LegendEntrance } from "../legend-entrances";
import type { Frame } from "../legend-shapes";
import { LEGEND_VICTORIES, type LegendVictory } from "../legend-victories";
import type { Moment } from "./moment";

/** Where a scene stands: on the floor, whatever the champion's feet do. */
const footing = ({ ctx, x, ground }: Frame) =>
  [ctx.standX ?? x, ground - WORLD_ART.fighterFeet * ctx.sc, ctx.sc] as const;
const plainIn = ({ ctx }: Frame) => ctx.plain || !ctx.ambient;

/** A collection's victory that is a scene of its own (legend-victories/). */
export function collectionScene(collection: LegendVictory) {
  const scene = LEGEND_VICTORIES[collection];
  return {
    ms: scene.length * 1000,
    draw: (f: Frame, k: number) =>
      scene.draw(
        f.ctx.scene?.behind ?? f.under,
        ...footing(f),
        k * scene.length,
        f.ctx.flat,
        plainIn(f),
      ),
  } satisfies Moment;
}

/** A collection's entrance that is one (legend-entrances/). */
export function collectionArrival(collection: LegendEntrance) {
  const { length, draw } = LEGEND_ENTRANCES[collection];
  return {
    ms: length * 1000,
    draw: (f: Frame, k: number) =>
      draw(
        f.ctx.scene?.behind ?? f.under,
        ...footing(f),
        k * length,
        f.ctx.scene?.front ?? f.ctx.g,
        f.ctx.flat,
        plainIn(f),
        f.ctx.hop,
      ),
  } satisfies Moment;
}
