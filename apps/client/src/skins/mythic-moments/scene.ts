import { smoothstep } from "../../animation/fade-curves";
import type { FxContext } from "../skin-fx";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { fxGroundY, groundFlat } from "../fx-ground";
import { faded } from "../signature/pens";
import type { G } from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * A moment a Mythical brings with its skin, drawn as a scene
 * (docs/signature-effects.md) in the colours `tone` of its champion.
 */
export interface MythicScene<Tone> {
  /** Seconds. */
  length: number;
  /** The moment Reduce motion holds. */
  still: number;
  /** The moment its picture in the Wardrobe shows, where the still one
   *  leaves its fighter uncovered. */
  picture?: number;
  /** The room it takes round the fighter, in effect units. */
  reach: DrawnVictory["reach"];
  /** How much of the champion shows at `t`, for a scene that closes round it.
   *  Unset, it always shows. */
  seen?: (t: number) => number;
  /** How much of the wearer's own name and bar shows at `t`, for a scene that
   *  stands past them (nobody else's ever goes). Unset, all of it. */
  plate?: (t: number) => number;
  /** `under`: behind its fighter, with all that lies on the floor; `front`:
   *  over it. `plain`: lighter, for Low and for a crowd. */
  draw(
    under: G,
    front: G,
    x: number,
    y: number,
    sc: number,
    t: number,
    flat: number,
    plain: boolean,
    tone: Tone,
  ): void;
}

/** A scene that began late is gone this soon after the fight has begun (s). */
const LATE_FADE = 0.25;

/** One frame of a scene round the fighter, `k` (0 to 1) of the way through. */
export function playScene<Tone>(
  ctx: FxContext,
  scene: MythicScene<Tone>,
  k: number,
  tone: Tone,
) {
  const left = 1 - smoothstep(0, LATE_FADE, ctx.fighting ?? 0);
  if (left <= 0) return;
  const t = k * scene.length,
    shown = (share = 1) => 1 - (1 - share) * left,
    sc = ctx.sc * (ctx.sceneSize ?? 1);
  if (scene.seen) ctx.showWearer?.(shown(scene.seen(t)));
  if (scene.plate) ctx.showPlate?.(shown(scene.plate(t)));
  scene.draw(
    faded(ctx.scene?.behind ?? ctx.under, left),
    faded(ctx.scene?.front ?? ctx.g, left),
    // A scene stands on the floor, whatever the champion's own feet do.
    ctx.standX ?? ctx.x,
    fxGroundY(ctx) - WORLD_ART.fighterFeet * sc,
    sc,
    t,
    groundFlat(ctx),
    !!ctx.plain || !ctx.ambient,
    tone,
  );
}
