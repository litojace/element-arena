/**
 * In which layers a picture is drawn, once a check asks (check-over.mts):
 * after each thing the sheet is held against what it was before it, so a layer
 * is just what that thing changed. Nobody asking, a thing is only drawn.
 */
import { newCanvas } from "./paint";
import { SMALL, type Layer } from "./over-each-other";

type Named = Omit<Layer, "mask">;
interface Watch {
  look: () => Uint8ClampedArray;
  last: Uint8ClampedArray;
  now: Named;
  layers: Layer[];
  ended?: boolean;
}
const watches = new WeakMap<CanvasRenderingContext2D, Watch>();

function lookerAt(c: CanvasRenderingContext2D) {
  const { c: small } = newCanvas(SMALL.width, SMALL.height);
  return () => {
    small.drawImage(c.canvas, 0, 0, SMALL.width, SMALL.height);
    return small.getImageData(0, 0, SMALL.width, SMALL.height).data;
  };
}
/** What was drawn since the last layer is one of its own. */
function endLayer(watch: Watch) {
  const { last, now, layers } = watch,
    seen = watch.look();
  layers.push({
    ...now,
    mask: Uint8Array.from({ length: seen.length / 4 }, (_, i) =>
      Math.max(
        ...[0, 1, 2].map((k) => Math.abs(seen[i * 4 + k] - last[i * 4 + k])),
      ),
    ),
  });
  watch.last = seen;
}
/** From now on what is drawn on `c` is told apart. */
export function watchLayers(c: CanvasRenderingContext2D) {
  const look = lookerAt(c);
  watches.set(c, { look, last: look(), now: {}, layers: [] });
}
/** All that stands there is drawn: light and words come over all of it. */
export function endThings(c: CanvasRenderingContext2D) {
  const watch = watches.get(c);
  if (!watch || watch.ended) return;
  endLayer(watch);
  watch.ended = true;
}
/** The layers of the picture since it was watched, and no more of them. */
export function layersOf(c: CanvasRenderingContext2D): Layer[] {
  endThings(c);
  const { layers = [] } = watches.get(c) ?? {};
  watches.delete(c);
  return layers;
}
/** What `draw` puts on `c` is that thing's. */
export function asLayer(
  c: CanvasRenderingContext2D,
  layer: Named,
  draw: () => void,
): void {
  const watch = watches.get(c);
  // (A shade says itself what it falls on: what is in it is that shade still.)
  if (!watch || watch.ended || watch.now.shade) return void draw();
  const outer = watch.now;
  endLayer(watch);
  watch.now = layer;
  draw();
  endLayer(watch);
  watch.now = outer;
}
