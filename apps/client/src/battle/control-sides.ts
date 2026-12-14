import { controlSidesRetry, type ControlSides } from "../raid-camera";
import { renderScale } from "./battle-renderer";
import {
  raidControlSides,
  setRaidControlBoxes,
  setRaidControlSides,
} from "./battle-state";
import { myId, watching } from "../app/app-state";
import type { BattleLayoutDeps as Deps } from "../main";

/*
 * Where the touch controls sit in a raid (docs/code-health-plan.md, step
 * D5): measured once they are laid out, kept for the camera, and a
 * desktop's fill. Moved out of main.ts as it was; what it uses of main.ts
 * is handed over once (bindControlSides).
 */

// main.ts's part, bound once by bindControlSides.
let $!: Deps["$"], touch!: Deps["touch"];
export function bindControlSides(deps: Deps) {
  ({ $, touch } = deps);
}

export function measureRaidControls(): ControlSides {
  const frame = $("game").parentElement!.getBoundingClientRect(),
    dpr = renderScale();
  const joystick = document.querySelector<HTMLElement>(".touch-pad .joystick");
  const buttons = Array.from(
    // The cluster's own buttons and its contextual slot (left of skill 1),
    // where a boss's action pops up: your raider stands clear of both.
    document.querySelectorAll<HTMLElement>(
      ".touch-buttons > button, .touch-buttons > .touch-context",
    ),
  ).filter((b) => b.offsetWidth);
  setRaidControlBoxes(
    [...buttons, ...(joystick?.offsetWidth ? [joystick] : [])]
      .map((e) => e.getBoundingClientRect())
      .map((r) => ({
        x0: (r.left - frame.left) * dpr,
        y0: (r.top - frame.top) * dpr,
        x1: (r.right - frame.left) * dpr,
        y1: (r.bottom - frame.top) * dpr,
      })),
  );
  return {
    left: joystick?.offsetWidth
      ? Math.max(0, joystick.getBoundingClientRect().right - frame.left) * dpr
      : 0,
    right: buttons.length
      ? Math.max(
          0,
          frame.right -
            Math.min(...buttons.map((b) => b.getBoundingClientRect().left)),
        ) * dpr
      : 0,
  };
}
/** The controls' sides, measured once they are laid out: a measure taken
 * before they show (the first frames of a match) is not kept, or a court's
 * camera would leave your fighter under them all match; until then it is
 * taken again every quarter second, not every frame. */
const retryControlSides = controlSidesRetry(measureRaidControls, (sides) =>
  setRaidControlSides(sides),
);
/**
 * A court match on a computer, played (not watched): the court fills the
 * window above the skill row, and the camera follows your fighter as a
 * phone's does (owner, 5 Dec).
 */
export function desktopFill(onCourt: boolean) {
  return onCourt && !touch.enabled && !(!myId && !!watching);
}
export function controlSidesNow(): ControlSides {
  return raidControlSides ?? retryControlSides(performance.now());
}
/**
 * Measure the controls where the battle is laid out (fitRenderer, a touch
 * layout), not in the next frame: a camera measuring them mid-frame forced
 * a layout of about 30 reads each time the battle was laid out again (CI's
 * slow renderer caught one in a fight). A measure taken before they show
 * (hidden, or a touch layout still to come) is not kept: the camera's
 * quarter-second retry takes them once they do. Without touch controls,
 * nothing is ever to come, so their none is kept.
 */
export function keepControlSides() {
  const sides = measureRaidControls();
  setRaidControlSides(
    !touch.enabled || (sides.left > 0 && sides.right > 0) ? sides : undefined,
  );
}
