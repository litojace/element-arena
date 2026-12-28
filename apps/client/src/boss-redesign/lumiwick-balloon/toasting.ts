// Its habit: it turns its marshmallow over the fire, lifts it up for a good
// look, and puts it back. The angrier it is, the less it looks, and by the
// last chapter it has forgotten the thing altogether.
import type { LumiPose } from "../../boss-lumiwick";
import { smooth } from "../kit/color";

interface Habit {
  /** Seconds over the fire, and held up; seconds a full turn of it takes. */
  over: number;
  up: number;
  turn: number;
}
const HABITS: Habit[] = [
  { over: 4.6, up: 2.2, turn: 5.5 },
  { over: 3.4, up: 1.3, turn: 3.6 },
  { over: 6, up: 0, turn: 6 },
];
/** Seconds the way up or down takes. */
const LIFT = 0.55;
export function toastingOf({ action, clock, phase, stars }: LumiPose) {
  const { over, up, turn } = HABITS[phase - 1],
    turned = (clock / turn) % 1;
  if (action !== "idle" || stars || !up) return { raised: 0, turned };
  const at = clock % (over + up);
  return {
    /** 0 over the fire, 1 held up to be admired. */
    raised:
      smooth(over, over + LIFT, at) *
      (1 - smooth(over + up - LIFT, over + up, at)),
    turned,
  };
}
