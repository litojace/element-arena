/**
 * A panel's moving water as elements (ComicPanel.waters): behind the cast the
 * strips that lie on the ground and the wave, in front of it the splash.
 * Each is a canvas; a clip's holds the drawing of the moment.
 *
 * Its clock is a CSS animation (themes/poster/story-water.css), as all that
 * moves in a panel is: a tap that finishes the panel, a panel that opens
 * part-way and the film of a comic reach the water with no word said to it.
 * A canvas is drawn on only when its drawing changes; what carries it on
 * between two is a transform.
 */
import type { MovingWater } from "../comic-types";
import { layOver, type Wash } from "../figure-wash";
import { el } from "../panel-nodes";
import { timed } from "../timed-picture";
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

/** The animations that are its clock: one that ends, one that runs on
 *  (story-water.css). */
const CLOCKS = ["sc-water-clock", "sc-water-run"];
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

/** What is put in a node, and what takes it to a moment of the water. */
interface Shown {
  canvas: HTMLCanvasElement;
  show(ms: number): void;
}

/** A strip's canvas: drawn on once, then only carried, spread and faded. */
function stripCanvas(
  strip: WaterStrip,
  { picture }: WaterSheet,
  wash?: Wash,
): Shown {
  const { sy, w, h, scale, top } = strip;
  const { canvas, g } = waterCanvas({ width: w, height: h }, scale);
  g.drawImage(picture, 0, sy, w, h, 0, 0, w, h);
  if (wash) layOver(g, wash);
  canvas.style.transformOrigin = "50% 50%";
  const show = (ms: number) => {
    const { left, share, spread } = stripAt(strip, ms);
    canvas.style.transform = `${carriedTo(canvas, scale, left, top)} scale(${spread.toFixed(4)})`;
    canvas.style.opacity = share.toFixed(3);
  };
  return { canvas, show };
}

/** One clip's canvas, and what puts a moment of it there. */
function clipCanvas(clip: WaterClip, sheet: WaterSheet, wash?: Wash): Shown {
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
    if (melted && next) {
      // (Added up, the two shares never let the sand through between them.)
      g.globalCompositeOperation = "lighter";
      lay(g, clip, sheet, next, melted);
    }
    if (wash) layOver(g, wash);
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

/** One water of a panel: what of it lies behind the cast, or `front` of it. */
export function waterNodes(
  water: MovingWater,
  sheet: WaterSheet,
  front: boolean,
): HTMLElement[] {
  const { x, bottom, lands, stops = Infinity, size = 1 } = water;
  const { map } = sheet;
  const { from: begins } = spanOf(map);
  const wave = Math.min(...map.clips.map((clip) => spanOfClip(clip).from));
  const strips = front ? [] : map.ground;
  const clips = map.clips.filter(
    (clip) => (water.front ?? clip.front) === front,
  );
  const nodes = [
    ...strips.map((strip) => ({
      ...stripCanvas(strip, sheet, water.wash),
      ...spanOfStrip(strip),
      layer: " is-ground",
    })),
    ...clips.map((clip) => ({
      ...clipCanvas(clip, sheet, water.wash),
      ...spanOfClip(clip),
      // (In front of the cast, a wave goes on that stood behind it.)
      layer: spanOfClip(clip).from > wave ? " takes-over" : "",
    })),
  ].map(({ canvas, show, from, to, layer }) => {
    const endless = to === Infinity;
    const node = el("div", `sc-water${layer}`, {
      left: `${x}%`,
      bottom: `${bottom}%`,
      height: `${100 * size}%`,
      "--at": `${lands + from}ms`,
      "--ms": endless ? undefined : `${to - from}ms`,
      "--still-at": `${lands + begins}ms`,
      "--still-ms": `${STILL_GOES_MS - begins}ms`,
    });
    node.classList.toggle("is-endless", endless);
    node.setAttribute("aria-hidden", "true");
    show(map.still);
    followClock(node, (ms) => show(Math.min(ms, stops) - lands));
    node.append(canvas);
    return node;
  });
  const placed = timed(water, nodes);
  // (The live cast goes in under what is in front: comic-rig-game.ts.)
  if (front) for (const node of placed) node.classList.add("is-front");
  return placed;
}
