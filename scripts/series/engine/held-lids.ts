/** Whose lids are down already: no blink on top ever opens them. (A blink that
 *  only begins would show, for one picture, the open drawing under the lids.) */
import type { MoveStage } from "../../../apps/client/src/animation/champion-moves";

/** The same stage, on which eyes are at least so `shut`, and what its actor
 *  asked for last. */
export function atLeastShut(s: MoveStage, shut: number) {
  let asked = 0;
  const stage: MoveStage = Object.assign(Object.create(s) as MoveStage, {
    shut(amount: number) {
      asked = amount;
      s.shut(Math.max(amount, shut));
    },
  });
  return { stage, lids: () => Math.max(asked, shut) };
}
/** The same stage, on which eyes that are drawn shut take no blink. */
export const withoutLids = (s: MoveStage): MoveStage =>
  Object.assign(Object.create(s) as MoveStage, { shut() {} });
