// The Ascendant's Umbral Prism: a cage of smoked glass round a raider. Every
// pane the handed-on light clears lets the sun in; cleared through, it falls
// away in gold, and left dark it bursts.
import {
  ASCENDANT_PRISMELL,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import type { BossCast } from "../../boss-performance";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import type { Gone, Thing } from "../kit/vanished";
import { drawPanes, drawSplinters, flare, FOOT, whole } from "./glass";
import { GLASS } from "./palette";

export const UMBRAL_LIFE = 1.1,
  CLEARED_LIFE = 0.9;
const { lit: SOAKS, radius: RING } = ASCENDANT_PRISMELL.umbral;

export function umbralWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 4.5,
    grown = easeOut((stage.time - start) / 0.35),
    light = clamp((w.lit ?? 0) / SOAKS),
    // It strains in its last second.
    late = smooth((stage.time - w.at + 1) / 0.8);
  stage.put(
    `cage-${Math.min(3, Math.floor(light * 4))}`,
    w.x + late * 1.3 * Math.sin(stage.time * 34),
    w.y + FOOT + 14,
    0,
    {
      scale: 0.92,
      tall: Math.max(0.05, grown),
      alpha: 0.9 * smooth(grown * 2),
      clear: true,
    },
  );
}
/** The cages there are now, to tell when one is gone. */
export const cagesOf = (stage: Stage): Thing[] =>
  stage.state
    .raid!.warnings.filter((w) => w.kind === "umbral-prism")
    .map((w) => ({
      key: `cage-${w.id}`,
      kind: "cage",
      x: w.x,
      y: w.y,
      radius: w.radius,
    }));
/** Its panes, all round, thrown as far as they go. */
const panesOf = (
  stage: Stage,
  x: number,
  y: number,
  hard: number,
  seed: number,
) =>
  thrownRound(
    x,
    y + FOOT,
    26,
    stage.low ? 6 : 11,
    [60 * hard, 170 * hard],
    [150, 320],
    seed,
  );
export function drawBurst(stage: Stage, hit: Landing<{ glass: Throw[] }>) {
  const { cast, age, kept } = hit,
    seed = cast.id * 37;
  if (age < 0.5)
    drawPanes(stage, cast, whole(RING), {
      size: 26,
      seed,
      color: (_, chance) => GLASS.smoke[1 + Math.floor(chance * 3)],
      alpha: () => 0.8 * smooth(age / 0.04) * (1 - smooth((age - 0.12) / 0.36)),
    });
  kept.glass ??= panesOf(stage, cast.x, cast.y, 1.3, seed);
  drawSplinters(stage, kept.glass, age, {
    colors: [GLASS.smoke[2], GLASS.smoke[3]],
    up: 34,
    left: leftOf(age, clearsAt(hit, stage.state)),
  });
}
/** Cleansed: unless it has just burst, the panes fall away, all gold. */
export function drawCleared(
  stage: Stage,
  { key, x, y, age, seed }: Gone,
  casts: readonly BossCast[],
) {
  if (casts.some((c) => `cage-${c.id}` === key)) return;
  drawSplinters(stage, panesOf(stage, x, y, 0.8, seed), age, {
    colors: [GLASS.sun[1], GLASS.sun[2]],
    up: 40,
    left: 1 - smooth((age - 0.5) / 0.4),
  });
  const light = 1 - smooth(age / 0.5);
  flare(stage.fx.solid, x, y - 14, 62 * light, GLASS.sun[1], light, age);
}
