// What Lumiwick's burning wax leaves in the terrace once it has gone out: seen
// as the wax fades off it, and gone when every boss's marks are.
import { RULES } from "@arena/shared";
import { BURNT_DENT, SCORCH, SINGED_STONE } from "../../floor-marks/looks/fire";
import { viewOf, type Mark } from "../../floor-marks/mark";
import { AFTERMATH } from "../kit/aftermath";
import { smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Gone } from "../kit/vanished";
import type { Wax } from "./wax";

export const BURN_LIFE = AFTERMATH;
/** When it starts to fade (s): the wax over it is nearly gone by then. */
const HOLDS = 1;
/** How far out a pool scorches the floor, of its radius. */
const SCORCHED = 0.84;

/** The marks under one pool; or along a lane, broken where the dive landed. */
export function burnsOf({ x, y, tx, ty, radius: r }: Wax): Mark[] {
  if (tx === undefined || ty === undefined)
    return [{ look: SCORCH, x, y, r: r * SCORCHED }];
  const dx = tx - x,
    dy = ty - y;
  return [
    {
      ...{ look: SINGED_STONE, x, y, r },
      ...{ angle: Math.atan2(dy, dx), long: Math.hypot(dx, dy) },
    },
    // As far as the dive could hit a body.
    { look: BURNT_DENT, x: tx, y: ty, r: r + RULES.radius },
  ];
}
export function drawBurn(stage: Stage, wax: Gone & Wax) {
  const { age, seed } = wax,
    alpha =
      smooth(age / 0.2) *
      (1 - smooth((age - HOLDS) / (BURN_LIFE - HOLDS))) *
      stage.show;
  if (alpha <= 0.01) return;
  for (const mark of burnsOf(wax))
    mark.look.paint(
      stage.marks,
      viewOf(mark, {
        ...{ seed, age, life: BURN_LIFE, alpha },
        plain: stage.low || stage.calm,
      }),
    );
}
