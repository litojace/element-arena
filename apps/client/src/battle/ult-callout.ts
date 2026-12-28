/**
 * An ultimate's name where its caster stood when casting, over their head
 * (ultimate-moment.ts, docs/ultimate-moment.md): HTML after the fighters' name plates in their
 * layer, so it is drawn over them (in the battle's canvas it went under any
 * plate it crossed, #320), and under the score and the touch controls. It
 * shows for a moment, so it avoids nothing (owner, 26 Dec).
 *
 * Its lettering is ult-name/lettering.ts, sized in world units and scaled by
 * the camera; its look and motion are themes/poster/ult-callout.css. Its place is written through hud-dom.ts, and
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
import { TOUCHES, ULT_TOUCH } from "./ult-name/touches";

/** How long it shows: hits, holds, fades (ult-callout.css, which ends at the
 * same moment; owner, 27 Dec: one second). */
export const CALLOUT_MS = 1000;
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

/** Room between the name and its caster's plate (CSS px). */
export const PLATE_GAP = 3;

/** A part of the HUD at the screen's top, which is drawn over the name. */
export interface TopHud {
  left: number;
  right: number;
  bottom: number;
}

/** The name's middle on the page: centered right above its caster's plate
 * (its top at `over`), moved in only so far that all of it stays in sight:
 * on the screen at the left, the right and the top, and under each of `hud`. */
export function calloutPlace(
  over: { x: number; y: number },
  size: { width: number; height: number },
  viewWidth: number,
  hud: readonly TopHud[] = [],
) {
  const half = size.width / 2,
    x = calloutX(over.x, half, { x: 0, width: viewWidth }),
    top = Math.max(over.y - PLATE_GAP - size.height, 0);
  let down = 0;
  for (const part of hud) {
    // No more than twice as far as it reaches in from the side: as the
    // camera moves it under the score, a name slides, never jumps.
    const inside =
      Math.min(x + half, part.right) - Math.max(x - half, part.left);
    down = Math.max(down, Math.min(part.bottom - top, 2 * inside));
  }
  return { x, y: top + down + size.height / 2 };
}

/** One ultimate's name on the page, from its cast until `remove`. */
export class UltCallout {
  readonly element: HTMLDivElement;
  readonly lifeMs: number;
  /** Its whole size in world px, ornaments and all. */
  readonly size: { width: number; height: number };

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

  /** With its middle at (x, y) on the page and drawn at `scale` (CSS px
   * per world px). */
  place(x: number, y: number, scale: number) {
    setHudStyle(
      this.element,
      "transform",
      `translate3d(${round(x, 1)}px, ${round(y, 1)}px, 0px) scale(${round(scale, 3)})`,
    );
  }

  remove() {
    this.element.remove();
  }
}
