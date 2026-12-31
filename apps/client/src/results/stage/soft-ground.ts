/**
 * The court behind the words, out of focus: a small copy of the stage's still
 * picture (ground.ts), painted once behind the loading screen. The browser
 * enlarges it to the stage's size and results-shade.css fades it in, so no
 * filter runs on anything live.
 */
import { seeded } from "../../boss-redesign/kit/color";

/** Its width in canvas pixels: soft paint needs no more, on any screen. */
const WIDTH = 426;
/** Halved this often, then doubled back: how far out of focus it is. */
const HALVINGS = 4;

function scaled(from: HTMLCanvasElement, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const c = canvas.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  c.drawImage(from, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** The grain's tile (canvas pixels) and its strength (of 255). */
const GRAIN = { size: 64, most: 6 };
/**
 * A fixed fine grain, far too faint to see: under the shade it is half a
 * color level, which breaks up the steps a slow fade shows on a dark court.
 */
function grain(c: CanvasRenderingContext2D) {
  const { size, most } = GRAIN,
    tile = document.createElement("canvas"),
    roll = seeded(1),
    dots = new ImageData(size, size);
  tile.width = tile.height = size;
  for (let i = 0; i < dots.data.length; i += 4) {
    const light = (roll() * 2 - 1) * most;
    dots.data.fill(light > 0 ? 255 : 0, i, i + 3);
    dots.data[i + 3] = Math.abs(light);
  }
  tile.getContext("2d")!.putImageData(dots, 0, 0);
  c.fillStyle = c.createPattern(tile, "repeat")!;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
}

/** The soft copy of `ground`; `paint` makes it, once `ground` is painted. */
export function softGround(ground: HTMLCanvasElement) {
  const canvas = document.createElement("canvas"),
    height = Math.round((WIDTH * ground.height) / ground.width);
  canvas.className = "rx-soft";
  canvas.width = WIDTH;
  canvas.height = height;
  /** Down by halves and up again: a blur without a canvas filter. */
  const paint = () => {
    const sizes = Array.from({ length: HALVINGS + 1 }, (_, i) => 2 ** -i);
    let picture = ground;
    for (const size of [...sizes, ...sizes.slice(1, -1).reverse()]) {
      const next = scaled(picture, WIDTH * size, height * size);
      // Its memory goes back now, not when it is collected.
      if (picture !== ground) picture.width = picture.height = 0;
      picture = next;
    }
    const c = canvas.getContext("2d")!;
    c.imageSmoothingQuality = "high";
    c.drawImage(picture, 0, 0, WIDTH, height);
    picture.width = picture.height = 0;
    grain(c);
  };
  return { canvas, paint };
}
