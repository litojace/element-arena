import {
  offScreenAnswer,
  type AnswerSpot,
  type RaidState,
} from "../../../../packages/shared/src/raid";
import type { CameraView } from "../follow-camera";
import { outsideView } from "../follow-camera";
import { setHudHidden, setHudStyle } from "../hud-dom";
import { reducedMotion } from "../reduced-motion";
import { underControls, type ControlSides } from "../raid-camera";
import { keeperAnswer } from "../story/keeper-phase";
import type { AnswerFrom } from "../story/keepers/keeper-view";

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

/**
 * What the answer arrow points at this frame: a story Keeper's circle once
 * the player has let it land without them (story/keeper-phase.ts), on every
 * screen; else, on a phone's following camera (`follow`), a court-wide
 * attack's answer out of sight (answerTarget).
 */
export function raidAnswer(
  raid: RaidState,
  now: number,
  from: AnswerFrom,
  v: AnswerViewport,
  follow: boolean,
): AnswerSpot | undefined {
  return (
    keeperAnswer(raid, from) ??
    (follow ? answerTarget(raid, now, from, v) : undefined)
  );
}

/**
 * How far across the arrow reaches, turned any way (CSS px): its 16 px
 * triangle (battle-frame.css .answer-bearing) at the pulse's largest
 * (ANSWER_PULSE_SCALE) reaches about 13.4 px from its middle. The plate and
 * badge keep clear of that.
 */
export const ANSWER_REACH = 28;
/** The arrow circles your raider at the enemy arrow's distance (CSS px)… */
export const ANSWER_ORBIT = 46;
/** …and this much further out when the inner ring touches your name plate. */
export const ANSWER_ORBIT_CLEAR = 30;
/** Closer than this (radians, about 40°) to the enemy arrow's way, it moves round. */
const SAME_WAY = 0.7;
/** How far round the ring from the enemy arrow it then sits (radians, 45°):
 * at 60° it sat up beside an ally's health bar and could read as theirs. */
export const ANSWER_APART = Math.PI / 4;

/**
 * Where the arrow sits on its orbit round `centre` (your raider's middle, CSS
 * px) and which way it points: toward `target`, both in CSS px. It sits on
 * the line toward the answer, unless the enemy arrow (`enemyAngle`) points
 * nearly the same way: then it moves ANSWER_APART round the ring, on the
 * answer's side of the enemy arrow, still pointing at the answer, so the two
 * read as two marks rather than one double arrow (LEAD's review, 17 Dec
 * 2026). `outer` (the inner ring touches your name plate) takes the outer
 * ring.
 */
export function answerOrbit(
  centre: { x: number; y: number },
  target: { x: number; y: number },
  enemyAngle?: number,
  outer = false,
) {
  const angle = Math.atan2(target.y - centre.y, target.x - centre.x);
  const diff =
    enemyAngle === undefined
      ? Math.PI
      : Math.atan2(Math.sin(angle - enemyAngle), Math.cos(angle - enemyAngle));
  const at =
    Math.abs(diff) < SAME_WAY
      ? enemyAngle! + (diff < 0 ? -ANSWER_APART : ANSWER_APART)
      : angle;
  const radius = outer ? ANSWER_ORBIT + ANSWER_ORBIT_CLEAR : ANSWER_ORBIT;
  return {
    x: centre.x + Math.cos(at) * radius,
    y: centre.y + Math.sin(at) * radius,
    angle,
  };
}

/** How long the arrow takes to fade in or out (ms). */
export const ANSWER_FADE_MS = 180;

/**
 * The arrow's opacity `dt` ms on from `opacity`, toward shown or not: a
 * straight ramp over ANSWER_FADE_MS, so it never pops in or out (blinks
 * fade, owner 16 Dec 2026). Driven by the game's own frame time, not a CSS
 * transition: an arrow inserted at full strength skipped its fade.
 */
export function answerFade(opacity: number, shown: boolean, dt: number) {
  const step = Math.max(0, dt) / ANSWER_FADE_MS;
  return shown ? Math.min(1, opacity + step) : Math.max(0, opacity - step);
}

/** The arrow swells to this scale and back while it shows… */
export const ANSWER_PULSE_SCALE = 1.15;
/** …once every this many ms (0.6 s each way: under 1 Hz, never a blink). */
export const ANSWER_PULSE_MS = 1200;

/**
 * The arrow's scale `sinceMs` after it began to show: a smooth swell from 1
 * to ANSWER_PULSE_SCALE and back, so it is not missed mid-fight (LEAD's
 * review, 17 Dec 2026). Driven by the frame clock, not a CSS animation:
 * Poster runs no endless CSS animation but the two the owner allowed
 * (tests/unit/ui-theme.test.ts), and this one ends when the arrow hides.
 * Reduce motion: still.
 */
export function answerPulse(sinceMs: number, reduced: boolean) {
  if (reduced) return 1;
  const phase = (Math.max(0, sinceMs) / ANSWER_PULSE_MS) * 2 * Math.PI;
  return 1 + ((ANSWER_PULSE_SCALE - 1) * (1 - Math.cos(phase))) / 2;
}

/**
 * The arrow itself: the enemy arrow's markup, a little smaller, in the
 * "ok" green (themes/poster/battle-frame.css). It fades in when it is
 * needed and out where it last stood when it is not, then hides; written
 * through hud-dom so an unchanged frame writes nothing.
 */
export class AnswerBearing {
  private mark: HTMLElement | undefined;
  private arrow: HTMLElement | undefined;
  private opacity = 0;
  private last = 0;
  /** When it last began to show (ms), for its pulse. */
  private shownAt: number | undefined;
  constructor(private parent: () => HTMLElement | null) {}
  /** `now`: the frame's time (ms, performance.now). */
  update(at: { x: number; y: number; angle: number } | undefined, now: number) {
    const dt = this.last ? now - this.last : 0;
    this.last = now;
    if (!at && !this.mark) return;
    if (!this.mark) {
      const parent = this.parent();
      if (!parent) return;
      this.mark = document.createElement("div");
      this.mark.className = "answer-bearing";
      this.mark.style.opacity = "0";
      this.mark.innerHTML = '<span aria-hidden="true"></span>';
      this.arrow = this.mark.firstElementChild as HTMLElement;
      parent.append(this.mark);
    }
    this.opacity = answerFade(this.opacity, !!at, dt);
    setHudHidden(this.mark, this.opacity <= 0);
    setHudStyle(this.mark, "opacity", this.opacity.toFixed(2));
    if (!at) {
      this.shownAt = undefined;
      return;
    }
    this.shownAt ??= now;
    const scale = answerPulse(now - this.shownAt, reducedMotion());
    setHudStyle(
      this.mark,
      "transform",
      `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`,
    );
    setHudStyle(
      this.arrow!,
      "transform",
      `rotate(${at.angle.toFixed(4)}rad) scale(${scale.toFixed(3)})`,
    );
  }
  clear() {
    this.mark?.remove();
    this.mark = undefined;
    this.arrow = undefined;
    this.opacity = 0;
    this.last = 0;
    this.shownAt = undefined;
  }
}
