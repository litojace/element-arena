/**
 * An ultimate's name over its caster (ultimate-moment.ts,
 * docs/ultimate-moment.md): HTML one layer above the fighters' name plates
 * and their health bars, which are HTML over the battle's canvas too, so a
 * name drawn in the canvas went under any plate it crossed (#320, task 3).
 * It stays under the touch controls (.touch-pad), like the plates.
 *
 * Its look and motion are the canvas callout's, in world units scaled by
 * the camera: the name in white capitals, edged in a dark of the
 * champion's colour, sweeps in over a band of that colour, holds a beat and
 * rises away (themes/poster/ult-callout.css). Its place is written through
 * hud-dom.ts, and its width comes from a canvas measure, never the page's
 * layout (CLAUDE.md, "Keeping battles smooth").
 */
import { canvasBody } from "../canvas-fonts";
import type { CameraView } from "../follow-camera";
import { setHudStyle } from "../hud-dom";
import { calloutX } from "../ultimate-moment";

/** The name's size and edge in world px (the canvas callout's). */
export const CALLOUT_FONT_PX = 26;
const CALLOUT_EDGE_PX = 7;
/** How far the band and its tag reach past the name, each side. */
const CALLOUT_REACH_PX = 28;
/** How long it shows: sweep in, hold, rise away (ult-callout.css). */
export const CALLOUT_MS = 1180;
/** Reduce motion: shown still, then gone. */
export const CALLOUT_STILL_MS = 1000;

/** The battle canvas's size in its own px, and its CSS px per canvas px. */
export interface CalloutStage {
  width: number;
  height: number;
  zoom: number;
}

let measurer: CanvasRenderingContext2D | null | undefined;
/** The name's width in world px, measured on a canvas (no page layout). */
function nameWidth(text: string) {
  measurer ??= document.createElement("canvas").getContext("2d");
  if (!measurer) return text.length * CALLOUT_FONT_PX * 0.62;
  measurer.font = `italic 900 ${CALLOUT_FONT_PX}px ${canvasBody()}`;
  return measurer.measureText(text).width + CALLOUT_EDGE_PX;
}

/** A colour number as CSS hex. */
const hex = (n: number) => `#${(n & 0xffffff).toString(16).padStart(6, "0")}`;
/** Rounded so the style reads back as written (hud-dom compares). */
const round = (n: number, places: number) => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};

/**
 * Where the name's middle goes on the page (CSS px from the battle box's
 * corner) and its scale, for a callout over world point (x, y): the plates'
 * own conversion (arena-scene.ts), moved in so all of it stays inside the
 * view (calloutX).
 */
export function calloutPlace(
  x: number,
  y: number,
  halfWidth: number,
  view: CameraView,
  stage: CalloutStage,
) {
  const visible = {
    x: view.x - stage.width / 2 / view.zoomX,
    width: stage.width / view.zoomX,
  };
  const wx = calloutX(x, halfWidth + CALLOUT_REACH_PX, visible);
  return {
    left: ((wx - view.x) * view.zoomX + stage.width / 2) * stage.zoom,
    top: ((y - view.y) * view.zoomY + stage.height / 2) * stage.zoom,
    scale: view.zoomY * stage.zoom,
  };
}

/** One ultimate's name on the page, from its cast until `remove`. */
export class UltCallout {
  readonly element: HTMLDivElement;
  readonly lifeMs: number;
  private readonly halfWidth: number;

  /**
   * `color` is the champion's, `edge` the dark of it the name is edged in
   * (Phaser's Color.darken, as the canvas callout had it).
   */
  constructor(
    host: HTMLElement,
    name: string,
    color: number,
    edge: number,
    still: boolean,
  ) {
    const text = name.toUpperCase();
    this.halfWidth = nameWidth(text) / 2;
    this.lifeMs = still ? CALLOUT_STILL_MS : CALLOUT_MS;
    const element = document.createElement("div");
    element.className = still ? "ult-callout is-still" : "ult-callout";
    element.setAttribute("aria-hidden", "true");
    element.style.setProperty("--ult-color", hex(color));
    element.style.setProperty("--ult-edge", hex(edge));
    const box = document.createElement("div");
    box.className = "ult-callout-box";
    box.innerHTML =
      '<i class="ult-callout-band"></i><i class="ult-callout-tag"></i><b class="ult-callout-name"></b>';
    box.querySelector("b")!.textContent = text;
    element.append(box);
    // Last in the battle box: over every plate there (the same layer).
    host.append(element);
    this.element = element;
  }

  /** Over world point (x, y) in this frame's view. */
  place(x: number, y: number, view: CameraView, stage: CalloutStage) {
    const at = calloutPlace(x, y, this.halfWidth, view, stage);
    setHudStyle(
      this.element,
      "transform",
      `translate3d(${round(at.left, 1)}px, ${round(at.top, 1)}px, 0px) translate(-50%, -50%) scale(${round(at.scale, 3)})`,
    );
  }

  remove() {
    this.element.remove();
  }
}
