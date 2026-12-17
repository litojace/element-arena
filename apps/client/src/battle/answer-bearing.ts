import {
  offScreenAnswer,
  type AnswerSpot,
  type RaidState,
} from "../../../../packages/shared/src/raid";
import type { CameraView } from "../follow-camera";
import { outsideView } from "../follow-camera";
import { setHudStyle } from "../hud-dom";
import { underControls, type ControlSides } from "../raid-camera";

/** What the phone's raid camera shows this frame (game px), and what covers it. */
export interface AnswerViewport {
  view: CameraView;
  width: number;
  height: number;
  /** The raid HUD's bottom (game px): what lies above it is covered. */
  hudBottom: number;
  /** The joystick's and skill buttons' reach (game px), when measured. */
  sides?: ControlSides;
}

/**
 * A court-wide attack's answer to point at (an island, a brazier, the Quiet
 * Zone: raid-answers.ts), when none of its pieces is in sight: off the
 * screen, under the raid HUD or under the touch controls. No layout is
 * read: the view's numbers only.
 */
export function answerTarget(
  raid: RaidState,
  now: number,
  from: AnswerSpot,
  v: AnswerViewport,
): AnswerSpot | undefined {
  const seen = (spot: AnswerSpot) => {
    const x = (spot.x - v.view.x) * v.view.zoomX + v.width / 2,
      y = (spot.y - v.view.y) * v.view.zoomY + v.height / 2;
    return (
      !outsideView(spot.x, spot.y, v.width, v.height, v.view) &&
      y > v.hudBottom &&
      !(v.sides && underControls(x, v.width, v.sides))
    );
  };
  return offScreenAnswer(raid, now, from, seen);
}

/** The arrow circles your raider at the enemy arrow's distance (CSS px)… */
export const ANSWER_ORBIT = 46;
/** …and this much further out when the two would point the same way. */
export const ANSWER_ORBIT_CLEAR = 30;
/** Closer than this (radians, about 40°) to the enemy arrow's way, it moves out. */
const SAME_WAY = 0.7;

/**
 * Where the arrow sits on its orbit round `centre` (your raider's middle, CSS
 * px) and which way it points: toward `target`, both in CSS px. When the
 * enemy arrow (`enemyAngle`) points nearly the same way, or `outer` asks
 * (the inner ring touches your name plate), it takes the outer ring: still
 * on the line toward the answer, clear of the other.
 */
export function answerOrbit(
  centre: { x: number; y: number },
  target: { x: number; y: number },
  enemyAngle?: number,
  outer = false,
) {
  const angle = Math.atan2(target.y - centre.y, target.x - centre.x);
  const apart =
    enemyAngle === undefined
      ? Math.PI
      : Math.abs(
          Math.atan2(
            Math.sin(angle - enemyAngle),
            Math.cos(angle - enemyAngle),
          ),
        );
  const radius =
    outer || apart < SAME_WAY
      ? ANSWER_ORBIT + ANSWER_ORBIT_CLEAR
      : ANSWER_ORBIT;
  return {
    x: centre.x + Math.cos(angle) * radius,
    y: centre.y + Math.sin(angle) * radius,
    angle,
  };
}

/**
 * The arrow itself: the enemy arrow's markup, a little smaller, in the
 * "ok" green (themes/poster/battle-frame.css). It fades in when it is
 * needed and out when it is not, never popping; written through hud-dom so
 * an unchanged frame writes nothing.
 */
export class AnswerBearing {
  private mark: HTMLElement | undefined;
  private arrow: HTMLElement | undefined;
  constructor(private parent: () => HTMLElement | null) {}
  update(at: { x: number; y: number; angle: number } | undefined) {
    if (!at) {
      this.mark?.classList.remove("is-shown");
      return;
    }
    if (!this.mark) {
      const parent = this.parent();
      if (!parent) return;
      this.mark = document.createElement("div");
      this.mark.className = "answer-bearing";
      this.mark.innerHTML = '<span aria-hidden="true"></span>';
      this.arrow = this.mark.firstElementChild as HTMLElement;
      parent.append(this.mark);
    }
    this.mark.classList.add("is-shown");
    setHudStyle(
      this.mark,
      "transform",
      `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`,
    );
    setHudStyle(this.arrow!, "transform", `rotate(${at.angle.toFixed(4)}rad)`);
  }
  clear() {
    this.mark?.remove();
    this.mark = undefined;
    this.arrow = undefined;
  }
}
