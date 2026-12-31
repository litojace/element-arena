import type { OwnScene } from "../skins/own-scene";
import { leftToPlay, type StagePoint } from "./stage-aside";

/** From a fighter's middle to its floor, effect units (WORLD_ART.fighterFeet). */
const FEET = 21;
/** Where a scene's top may come (px from the top of the screen): under the
 *  tabs with a little air, or by the screen's edge once they have gone. */
const UNDER_TABS = 54,
  BY_THE_EDGE = 6;
/** The camera never steps back past this: the fighter keeps four fifths of
 *  its size, and a scene taller still is drawn smaller behind it. */
const FURTHEST = 0.8;
/** One this near its full height needs no step back: its reach has air. */
const FULL = 0.95;

/** How a scene is shown in the Lobby, whole. */
export interface SceneFraming {
  /** The size the fighter and its scene shrink to as the camera steps back. */
  back: number;
  /** The scene's own size round the fighter, on top of that. */
  size: number;
  /** It stands where the tabs are: they give way. */
  tabsGo: boolean;
}
/** At its own size, with nothing in its way. */
export const WHOLE: SceneFraming = { back: 1, size: 1, tabsGo: false };

/** What may give way for it. `yours`: the fighter in the middle, whose tabs
 *  go. `camera`: a stage that moves. */
export interface Giving {
  /** The screen's width (px). */
  screen: number;
  yours: boolean;
  camera: boolean;
}

/**
 * How `scene` fits round a fighter at `at` (lobby-screen.ts). A Mythical's
 * great moment is taller than the room over the Lobby's fighter on a phone, or
 * as wide as a small one. The tabs give way first, then the camera steps back
 * a little, then the scene itself is drawn smaller, so the fighter stays large
 * and nothing is cut at the top or the sides.
 */
export function frameScene(
  { reach: { w, h, feet } }: Pick<OwnScene, "reach">,
  at: StagePoint,
  { screen, yours, camera }: Giving,
): SceneFraming {
  const floor = at.y + FEET * at.unit,
    tall = (h * feet + FEET) * at.unit,
    under = (top: number) => (floor - top) / tall,
    beside = Math.min(at.x, screen - at.x) - BY_THE_EDGE,
    across = Math.min(1, beside / ((w / 2) * at.unit));
  let up = under(UNDER_TABS);
  const tabsGo = yours && up < FURTHEST;
  if (tabsGo) up = under(BY_THE_EDGE);
  const room = Math.min(across, up < FULL ? up : 1),
    back = camera ? Math.max(FURTHEST, room) : 1;
  return { back, size: Math.min(1, room / back), tabsGo };
}

/**
 * The camera steps back while the scene plays and comes near again as it
 * leaves: the fighter and its scene shrink as one, from the floor they stand
 * on, by `scale` alone, so the browser only resizes the finished picture.
 * It keeps to the `clock` of the stage that plays the scene: on a phone too
 * slow for that stage, the wall's brought it near with the gate still
 * standing, its top off the screen.
 */
export function stepBack(
  figure: HTMLElement,
  at: StagePoint,
  { back }: SceneFraming,
  seconds: number,
  clock: () => number,
) {
  if (back >= 1) return;
  const box = figure.getBoundingClientRect(),
    far = { scale: String(back), easing: "linear" };
  figure.style.transformOrigin = `${at.x - box.left}px ${at.y + FEET * at.unit - box.top}px`;
  const ms = seconds * 1000,
    left = leftToPlay(ms, clock),
    camera = figure.animate(
      [
        { scale: "1", offset: 0, easing: "ease-in-out" },
        { ...far, offset: 0.16 },
        { ...far, offset: 0.84, easing: "ease-in-out" },
        { scale: "1", offset: 1 },
      ],
      { duration: ms, id: "step-back" },
    );
  camera.pause();
  const follow = () => {
    const rest = left();
    if (rest <= 0) return camera.cancel();
    camera.currentTime = ms - rest;
    requestAnimationFrame(follow);
  };
  follow();
}

/** Draws a still scene (`parts`, its pictures) at the framing's size, from the
 *  floor it stands on. */
export function sizeStill(
  parts: readonly SVGSVGElement[],
  at: StagePoint,
  { size }: SceneFraming,
) {
  for (const part of parts) {
    const box = part.getBoundingClientRect();
    part.style.transformOrigin = `${at.x - box.left}px ${at.y + FEET * at.unit - box.top}px`;
    part.style.scale = String(size);
  }
}
