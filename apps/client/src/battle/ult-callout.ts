/**
 * An ultimate's name over its caster (ultimate-moment.ts,
 * docs/ultimate-moment.md): HTML one layer above the fighters' name plates
 * and their health bars, which are HTML over the battle's canvas too, so a
 * name drawn in the canvas went under any plate it crossed (#320, task 3).
 * It stays under the touch controls (.touch-pad), like the plates.
 *
 * Its lettering is ult-name/lettering.ts, sized in world units and scaled by
 * the camera; its look and motion are themes/poster/ult-callout.css; where
 * it goes is ult-name/spot.ts. Its place is written through hud-dom.ts, and
 * its size comes from a canvas measure, never the page's layout (CLAUDE.md,
 * "Keeping battles smooth").
 */
import type { CharacterId } from "../../../../packages/shared/src/index";
import type { CameraView } from "../follow-camera";
import { setHudStyle } from "../hud-dom";
import { calloutX } from "../ultimate-moment";
import {
  buildName,
  measureName,
  reachOf,
  type NameMetrics,
} from "./ult-name/lettering";
import { namePalette } from "./ult-name/palette";
import { boxAt, SPOT_GAP, type Box } from "./ult-name/spot";
import { TOUCHES, ULT_TOUCH } from "./ult-name/touches";

/** How long it shows: hits, holds, fades (ult-callout.css). */
export const CALLOUT_MS = 1180;
/** Reduce motion: fades in, stands still, fades out. */
export const CALLOUT_STILL_MS = 1000;
/** Someone else's name is this much smaller than your own. */
export const OTHERS_SCALE = 0.82;

/** The battle canvas's size in its own px, and its CSS px per canvas px. */
export interface CalloutStage {
  width: number;
  height: number;
  zoom: number;
}

export interface CalloutLook {
  name: string;
  champion: CharacterId;
  /** Its moves' colour: the champion's own, or its skin's. */
  color: number;
  /** Cast by the player watching. */
  mine: boolean;
  /** Low graphics: the words alone, without the ornaments. */
  plain: boolean;
  /** Reduce motion. */
  still: boolean;
}

/** Rounded so the style reads back as written (hud-dom compares). */
const round = (n: number, places: number) => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};

/** World to page and back, as the plates are placed (arena-scene.ts). */
export const toPage = (
  x: number,
  y: number,
  view: CameraView,
  stage: CalloutStage,
) => ({
  x: ((x - view.x) * view.zoomX + stage.width / 2) * stage.zoom,
  y: ((y - view.y) * view.zoomY + stage.height / 2) * stage.zoom,
});
export const toWorld = (
  x: number,
  y: number,
  view: CameraView,
  stage: CalloutStage,
) => ({
  x: (x / stage.zoom - stage.width / 2) / view.zoomX + view.x,
  y: (y / stage.zoom - stage.height / 2) / view.zoomY + view.y,
});

/**
 * Where the name's middle goes on the page (CSS px from the battle box's
 * corner) and its scale, for a callout at world point (x, y): moved in so
 * all of it stays inside the view (calloutX), and down from under the
 * score, which stands still while the camera's punch moves the name.
 */
export function calloutPlace(
  x: number,
  y: number,
  size: { width: number; height: number },
  view: CameraView,
  stage: CalloutStage,
  hud: readonly Box[] = [],
) {
  const visible = {
    x: view.x - stage.width / 2 / view.zoomX,
    width: stage.width / view.zoomX,
  };
  const at = toPage(calloutX(x, size.width / 2, visible), y, view, stage),
    scale = view.zoomY * stage.zoom,
    w = size.width * scale,
    h = size.height * scale;
  let top = at.y;
  for (const box of hud) {
    const name = boxAt(at.x, top, w, h);
    // Down no more than twice as far as it reaches in from the side: a name
    // the camera carries along under the score slides, never jumps.
    const inside =
      Math.min(name.right, box.right) - Math.max(name.left, box.left);
    const down = box.bottom + SPOT_GAP - name.top;
    if (inside > 0 && down > 0) top += Math.min(down, 2 * inside);
  }
  return { left: at.x, top, scale };
}

/** One ultimate's name on the page, from its cast until `remove`. */
export class UltCallout {
  readonly element: HTMLDivElement;
  readonly lifeMs: number;
  /** Its whole size in world px, ornaments and all. */
  readonly size: { width: number; height: number };
  /** Where it stood in the last frame, in CSS px. */
  box: Box | null = null;

  constructor(host: HTMLElement, look: CalloutLook) {
    const metrics: NameMetrics = measureName(look.name),
      touch = TOUCHES[ULT_TOUCH[look.champion]],
      own = look.mine ? 1 : OTHERS_SCALE;
    this.size = {
      width: (metrics.width + 2 * reachOf(touch)) * own,
      height: metrics.height * own,
    };
    this.lifeMs = look.still ? CALLOUT_STILL_MS : CALLOUT_MS;
    const element = document.createElement("div");
    element.className = look.still ? "ult-callout is-still" : "ult-callout";
    element.setAttribute("aria-hidden", "true");
    const box = document.createElement("div");
    box.className = "ult-callout-box";
    box.style.scale = String(own);
    box.append(buildName(metrics, touch, namePalette(look.color), !look.plain));
    element.append(box);
    // Last in the battle box: over every plate there (the same layer).
    host.append(element);
    this.element = element;
  }

  /** At world point (x, y) in this frame's view, clear of `hud`. */
  place(
    x: number,
    y: number,
    view: CameraView,
    stage: CalloutStage,
    hud: readonly Box[] = [],
  ) {
    const at = calloutPlace(x, y, this.size, view, stage, hud);
    this.box = boxAt(
      at.left,
      at.top,
      this.size.width * at.scale,
      this.size.height * at.scale,
    );
    setHudStyle(
      this.element,
      "transform",
      `translate3d(${round(at.left, 1)}px, ${round(at.top, 1)}px, 0px) scale(${round(at.scale, 3)})`,
    );
  }

  remove() {
    this.element.remove();
  }
}
