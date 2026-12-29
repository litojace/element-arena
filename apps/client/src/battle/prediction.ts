import { local, raidCarryNow, state } from "../app/app-state";
import { spireCourtWalls } from "../../../../packages/shared/src/spire-court";
import {
  MUTATOR_RULES,
  OBSTACLES,
  layoutOf,
  type Fighter,
  type Input,
  useObstacles,
  useSpeedScale,
  wallsAt,
} from "../../../../packages/shared/src/index";
import { arenaClock } from "./scene-draw";
import { carryGale } from "../story/octave/gale-carry";
import { predictFighter, stepRaidCarry } from "../predict-fighter";

/*
 * Your fighter's prediction in a battle (docs/code-health-plan.md, step D6),
 * moved out of main.ts as it was.
 */

export function prepareBattlePrediction() {
  if (!state) return;
  // Walls for prediction (the Shifting Ruins block comes and goes) and the floor.
  const court = state.raid
    ? (spireCourtWalls(state.raid.spire) ??
      (state.arena === "lagoon" ||
      state.arena === "lantern-yard" ||
      state.arena === "cloud-deck" ||
      state.arena === "sun-atrium" ||
      state.arena === "sky-terrace" ||
      state.arena === "conductor-ring"
        ? []
        : OBSTACLES.filter((_, i) => !state!.raid!.pillars[i]?.broken)))
    : wallsAt(layoutOf(state), arenaClock());
  useObstacles(court);
  useSpeedScale(state.mutators?.includes("speed") ? MUTATOR_RULES.speed : 1);
}

export function predict(p: Fighter, input: Input, time: number) {
  const run = p === local ? stepRaidCarry(p, raidCarryNow, input, time) : input;
  predictFighter(p, run, time, !!state?.raid);
  if (p === local && state) carryGale(p, state, time);
}
