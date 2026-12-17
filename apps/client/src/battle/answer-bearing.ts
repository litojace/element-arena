import {
  offScreenAnswer,
  type RaidState,
} from "../../../../packages/shared/src/raid";
import type { AllyMark } from "../ally-bearings";
import type { CameraView } from "../follow-camera";
import { outsideView } from "../follow-camera";
import { underControls, type ControlSides } from "../raid-camera";

/** What the phone's raid camera shows this frame (game px), and what covers it. */
export interface AnswerViewport {
  view: CameraView;
  width: number;
  height: number;
  /** CSS px per game px. */
  css: number;
  /** The raid HUD's bottom (game px): what lies above it is covered. */
  hudBottom: number;
  /** The joystick's and skill buttons' reach (game px), when measured. */
  sides?: ControlSides;
}

/**
 * The arrow at the screen's edge toward a court-wide attack's answer (an
 * island, a brazier, the Quiet Zone: raid-answers.ts), when none of its
 * pieces is in sight: off the screen, under the raid HUD or under the touch
 * controls. Its position in CSS px, as the ally arrows take it
 * (ally-bearings.ts). No layout is read: the view's numbers only.
 */
export function answerMark(
  raid: RaidState,
  now: number,
  from: { x: number; y: number },
  v: AnswerViewport,
): AllyMark | undefined {
  const screen = (x: number, y: number) => ({
    x: (x - v.view.x) * v.view.zoomX + v.width / 2,
    y: (y - v.view.y) * v.view.zoomY + v.height / 2,
  });
  const seen = (spot: { x: number; y: number }) => {
    const s = screen(spot.x, spot.y);
    return (
      !outsideView(spot.x, spot.y, v.width, v.height, v.view) &&
      s.y > v.hudBottom &&
      !(v.sides && underControls(s.x, v.width, v.sides))
    );
  };
  const answer = offScreenAnswer(raid, now, from, seen);
  if (!answer) return undefined;
  const s = screen(answer.x, answer.y);
  return { id: "answer", x: s.x * v.css, y: s.y * v.css, downed: false };
}
