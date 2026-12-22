// Tidelotl's redrawn attacks: which effect each kind of hit has.
import type { BossCast } from "../../boss-performance";
import type { Landing, Landings } from "../kit/landings";
import type { Stage } from "../kit/stage";
import type { BossSkillDesigns } from "../switch";
import {
  BREACHING_COLUMN,
  drawSurfacing,
  PEARL_CROWN,
  SURFACE_LIFE,
  surfaceWarning,
} from "./surface";
import { drawWave } from "./wave";

/** A wave is drawn as it runs, not when it is cast: its cast shows nothing. */
export const TIDELOTL_REDRAWN: BossCast["kind"][] = ["dive", "wave"];

export function drawTidelotlSkills(
  stage: Stage,
  landings: Landings,
  casts: readonly BossCast[],
  clock: number,
  design: BossSkillDesigns["tidewyrm"],
) {
  const raid = stage.state.raid!,
    surface = design === "breaching-column" ? BREACHING_COLUMN : PEARL_CROWN;
  for (const w of raid.warnings)
    if (w.kind === "dive") surfaceWarning(stage, w);
  // The Breaker Wall (with gaps) is another attack.
  for (const wave of raid.waves ?? []) if (!wave.gaps) drawWave(stage, wave);
  for (const hit of landings.follow(stage.state, casts, clock, (kind) =>
    kind === "dive" ? SURFACE_LIFE : undefined,
  ))
    drawSurfacing(stage, hit as Landing, surface);
}
