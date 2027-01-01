/**
 * A panel's moving water as elements (ComicPanel.water): behind the cast the
 * strips that lie on the ground and the wave, in front of it the splash.
 * Each is a canvas; a clip's holds the drawing of the moment.
 *
 * Its clock is a CSS animation (themes/poster/story-water.css), as all that
 * moves in a panel is: a tap that finishes the panel, a panel that opens
 * part-way and the film of a comic reach the water with no word said to it.
 * A canvas is drawn on only when its drawing changes; what carries it on
 * between two is a transform.
 */
import type { ComicPanel } from "../comic-types";
import { el } from "../panel-nodes";
import {
  canvasSize,
  cornerOf,
  momentOf,
  PANEL_UNITS,
  placeOf,
  spanOf,
  spanOfClip,
  spanOfStrip,
  stripAt,
  tilesOf,
  type WaterClip,
  type WaterDrawing,
  type WaterMoment,
  type WaterStrip,
} from "./water-clip";
import type { WaterSheet } from "./water-sheets";

/** The animation that is its clock (story-water.css). */
const CLOCK = "sc-water-clock";
/** With Reduce motion its one drawing is gone this long after it lands, ms. */
const STILL_GOES_MS = 700;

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

/** A canvas this large, at so many pixels for each of the picture's units. */
function waterCanvas(size: { width: number; height: number }, scale: number) {
  const canvas = el("canvas", "sc-water-art");
  Object.assign(canvas, size);
  canvas.style.width = `${(100 * canvas.width) / scale / PANEL_UNITS}%`;
  const g = canvas.getContext("2d");
  if (!g)
    throw new Error(
      `water-nodes: no 2D context for ${canvas.width}×${canvas.height}`,
    );
  return { canvas, g };
}

/** The transform that puts a canvas's corner there, in the picture's units. */
function carriedTo(
  { width, height }: HTMLCanvasElement,
  scale: number,
  left: number,
  top: number,
) {
  const share = (units: number, px: number) =>
    `${((100 * units * scale) / px).toFixed(3)}%`;
  return `translate(${share(left, width)}, ${share(top, height)})`;
}

/** What is put in a node, and what takes it to a moment (ms from landing). */
interface Shown {
  canvas: HTMLCanvasElement;
  show(ms: number): void;
}

/** A strip's canvas: drawn on once, then only carried and faded. */
function stripCanvas(strip: WaterStrip, { picture }: WaterSheet): Shown {
  const { sy, w, h, scale, top } = strip;
  const { canvas, g } = waterCanvas({ width: w, height: h }, scale);
  g.drawImage(picture, 0, sy, w, h, 0, 0, w, h);
  const show = (ms: number) => {
    const { left, share } = stripAt(strip, ms);
    canvas.style.transform = carriedTo(canvas, scale, left, top);
    canvas.style.opacity = share.toFixed(3);
  };
  return { canvas, show };
}

/** One clip's canvas, and what puts a moment of it there. */
function clipCanvas(clip: WaterClip, sheet: WaterSheet): Shown {
  const { scale } = sheet.map;
  const { canvas, g } = waterCanvas(canvasSize(clip, scale), scale);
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
    canvas.style.transform = `${carriedTo(canvas, scale, left, top)} scale(${wide.toFixed(4)}, ${high.toFixed(4)})`;
  };
  return { canvas, show };
}

/** Follow the node's clock: `show` each frame's moment till it has played. */
function followClock(node: HTMLElement, show: (clockMs: number) => void) {
  node.addEventListener("animationstart", ({ animationName, target }) => {
    if (animationName !== CLOCK || target !== node) return;
    const clock = node
      .getAnimations()
      .find((a) => a instanceof CSSAnimation && a.animationName === CLOCK);
    const tick = () => {
      // (Null once the clock is gone: its page was left.)
      if (!node.isConnected || clock?.currentTime == null) return;
      show(Number(clock.currentTime));
      if (clock.playState !== "finished") requestAnimationFrame(tick);
    };
    tick();
  });
}

/** The panel's water, behind its cast or `front` of it. */
export function waterNodes(
  { x, bottom, lands }: NonNullable<ComicPanel["water"]>,
  sheet: WaterSheet,
  front: boolean,
): HTMLElement[] {
  const { map } = sheet;
  const { from: begins } = spanOf(map);
  const strips = front ? [] : map.ground;
  const clips = map.clips.filter((clip) => clip.front === front);
  return [
    ...strips.map((strip) => ({
      ...stripCanvas(strip, sheet),
      ...spanOfStrip(strip),
      layer: " is-ground",
    })),
    ...clips.map((clip) => ({
      ...clipCanvas(clip, sheet),
      ...spanOfClip(clip),
      layer: front ? " is-front" : "",
    })),
  ].map(({ canvas, show, from, to, layer }) => {
    const node = el("div", `sc-water${layer}`, {
      left: `${x}%`,
      bottom: `${bottom}%`,
      "--at": `${lands + from}ms`,
      "--ms": `${to - from}ms`,
      "--still-at": `${lands + begins}ms`,
      "--still-ms": `${STILL_GOES_MS - begins}ms`,
    });
    node.setAttribute("aria-hidden", "true");
    show(map.still);
    followClock(node, (ms) => show(ms - lands));
    node.append(canvas);
    return node;
  });
}
