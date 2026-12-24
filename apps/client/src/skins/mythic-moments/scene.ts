import type { FxContext } from "../skin-fx";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { fxGroundY, groundFlat } from "../fx-ground";
import type { G } from "../signature/shapes";

/**
 * A moment a Mythical brings with its skin, drawn as a scene
 * (docs/signature-effects.md) in the colours `tone` of its champion.
 */
export interface MythicScene<Tone> {
  /** Seconds. */
  length: number;
  /** The moment Reduce motion holds. */
  still: number;
  /** Drawn over its own fighter, not behind it. */
  front?: true;
  /** `plain`: lighter, for Low and for a crowd. */
  draw(
    g: G,
    x: number,
    y: number,
    sc: number,
    t: number,
    flat: number,
    plain: boolean,
    tone: Tone,
  ): void;
}

/** One frame of a scene round the fighter, `k` (0 to 1) of the way through. */
export function playScene<Tone>(
  ctx: FxContext,
  scene: MythicScene<Tone>,
  k: number,
  tone: Tone,
) {
  scene.draw(
    scene.front ? ctx.g : ctx.under,
    ctx.x,
    // A scene stands on the floor, whatever the champion's own feet do.
    fxGroundY(ctx) - WORLD_ART.fighterFeet * ctx.sc,
    ctx.sc,
    k * scene.length,
    groundFlat(ctx),
    !!ctx.plain || !ctx.ambient,
    tone,
  );
}
