import type { PlazaFish } from "../../../../packages/shared/src/plaza";
import { fishArt } from "./plaza-fish-art";

/**
 * The leaping fish's picture: its Fish book drawing painted once into a
 * canvas, so a frame draws pixels. (A canvas renders an SVG image's vectors
 * again on every drawImage: docs/network-performance.md, section 28.) Sized
 * for the pond's close camera on a sharp screen: the fish leaps at 54 units.
 */
const W = 320,
  H = 200;
/** The last fish asked for: only one leaps at a time. */
let last: { id: string; picture: HTMLCanvasElement | null } | null = null;

/** Ask as the server names the fish; null until it is painted. */
export function leapPicture(f: PlazaFish): HTMLCanvasElement | null {
  if (last?.id === f.id) return last.picture;
  const mine: NonNullable<typeof last> = { id: f.id, picture: null };
  last = mine;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    c.getContext("2d")?.drawImage(img, 0, 0, W, H);
    mine.picture = c;
  };
  img.onerror = () => {
    console.warn(`the leaping fish's picture didn't load: ${f.id}`);
    // Asked again with its next catch.
    if (last === mine) last = null;
  };
  img.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      fishArt(f, true).replace(
        "<svg ",
        `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" `,
      ),
    );
  return null;
}
