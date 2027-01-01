/**
 * A panel's moving water as elements (ComicPanel.waters): a canvas behind
 * the cast and one in front of it, each holding the drawing of the moment.
 *
 * Its clock is a CSS animation (themes/poster/story-water.css), as all that
 * moves in a panel is: a tap that finishes the panel, a panel that opens
 * part-way and the film of a comic reach the water with no word said to it.
 * A canvas is drawn on only when its drawing changes; what carries it on
 * between two is a transform.
 */
import type { MovingWater } from "../comic-types";
import { el } from "../panel-nodes";
import {
  canvasSize,
  cornerOf,
  momentOf,
  PANEL_UNITS,
  placeOf,
  spanOf,
  tilesOf,
  type WaterClip,
  type WaterDrawing,
  type WaterMoment,
} from "./water-clip";
import type { WaterSheet } from "./water-sheets";

/** The animations that are its clock: one that ends, one that runs on
 *  (story-water.css). */
const CLOCKS = ["sc-water-clock", "sc-water-run"];
/** With Reduce motion its one drawing is gone this long after its moment, ms. */
const STILL_GOES_MS = 880;

/** Put `drawing` on its clip's canvas, this much of it. */
function lay(
  g: CanvasRenderingContext2D,
  clip: WaterClip,
  { map, picture }: WaterSheet,
  drawing: WaterDrawing,
  share: number,
) {
  const { tile, scale } = map;
  const corner = cornerOf(clip, drawing, scale);
  g.globalAlpha = share;
  for (const { sx, sy, x, y } of tilesOf(map, drawing))
    g.drawImage(
      picture,
      ...([sx, sy, tile, tile] as const),
      ...([corner.x + x, corner.y + y, tile, tile] as const),
    );
}

/** One clip's canvas, and what puts a moment of it there. */
function clipCanvas(clip: WaterClip, sheet: WaterSheet) {
  const { scale } = sheet.map;
  const canvas = el("canvas", "sc-water-art");
  Object.assign(canvas, canvasSize(clip, scale));
  canvas.style.width = `${(100 * canvas.width) / scale / PANEL_UNITS}%`;
  const g = canvas.getContext("2d");
  if (!g)
    throw new Error(
      `water-nodes: no 2D context for ${canvas.width}×${canvas.height}`,
    );
  /** What the canvas holds, so that it is drawn on only for something new. */
  let held = "";
  const draw = ({ drawing, next, melted }: WaterMoment) => {
    const now = `${drawing.at} ${melted.toFixed(2)}`;
    if (now === held) return;
    held = now;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, canvas.width, canvas.height);
    lay(g, clip, sheet, drawing, 1 - melted);
    if (!melted || !next) return;
    // (Added up, the two shares never let the sand through between them.)
    g.globalCompositeOperation = "lighter";
    lay(g, clip, sheet, next, melted);
  };
  const show = (ms: number) => {
    const moment = momentOf(clip, ms);
    canvas.hidden = !moment;
    if (!moment) return;
    draw(moment);
    const { left, top, wide, high } = placeOf(clip, moment);
    const share = (units: number, px: number) =>
      `${((100 * units * scale) / px).toFixed(3)}%`;
    canvas.style.transform = `translate(${share(left, canvas.width)}, ${share(top, canvas.height)}) scale(${wide.toFixed(4)}, ${high.toFixed(4)})`;
  };
  return { canvas, show };
}

/** Follow the node's clock: `show` each frame's moment till it has played. */
function followClock(node: HTMLElement, show: (clockMs: number) => void) {
  node.addEventListener("animationstart", ({ animationName, target }) => {
    if (!CLOCKS.includes(animationName) || target !== node) return;
    const clock = node
      .getAnimations()
      .find(
        (a) => a instanceof CSSAnimation && a.animationName === animationName,
      );
    const tick = () => {
      // (Null once the clock is gone: its page was left.)
      if (!node.isConnected || clock?.currentTime == null) return;
      show(Number(clock.currentTime));
      if (clock.playState !== "finished") requestAnimationFrame(tick);
    };
    tick();
  });
}

/** One water of a panel, behind its cast or `front` of it. */
export function waterNodes(
  { x, bottom, lands }: MovingWater,
  sheet: WaterSheet,
  front: boolean,
): HTMLElement[] {
  const { from, to } = spanOf(sheet.map);
  const endless = to === Infinity;
  return sheet.map.clips
    .filter((clip) => clip.front === front)
    .map((clip) => {
      const node = el("div", `sc-water${front ? " is-front" : ""}`, {
        left: `${x}%`,
        bottom: `${bottom}%`,
        "--at": `${lands + from}ms`,
        "--ms": endless ? undefined : `${to - from}ms`,
        "--still-ms": `${sheet.map.still + STILL_GOES_MS - from}ms`,
      });
      node.classList.toggle("is-endless", endless);
      node.setAttribute("aria-hidden", "true");
      const { canvas, show } = clipCanvas(clip, sheet);
      show(sheet.map.still);
      followClock(node, (ms) => show(ms - lands));
      node.append(canvas);
      return node;
    });
}
