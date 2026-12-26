/** A rectangle of whole pixels. */
export interface PixelBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * The smallest rectangle holding every pixel of a picture that isn't clear,
 * or null when all are. `data`: its RGBA bytes, `width` pixels a row.
 * `faint`: the alpha (0 to 255) up to which a pixel counts as clear.
 */
export function paintedPart(
  data: Uint8ClampedArray,
  width: number,
  faint = 0,
): PixelBox | null {
  const pixels = new Uint32Array(data.buffer, data.byteOffset, data.length / 4);
  const height = pixels.length / width;
  // The bytes read as numbers put the alpha on top (little-endian, as every
  // phone and computer we run on).
  const painted = (i: number) => pixels[i] >>> 24 > faint;
  const blank = (row: number) => {
    for (let i = row * width, end = i + width; i < end; i++)
      if (painted(i)) return false;
    return true;
  };
  let top = 0,
    bottom = height;
  while (top < height && blank(top)) top++;
  if (top === height) return null;
  while (blank(bottom - 1)) bottom--;
  let left = width,
    right = 0;
  for (let row = top; row < bottom; row++) {
    const start = row * width;
    for (let x = 0; x < left; x++) if (painted(start + x)) left = x;
    for (let x = width - 1; x >= right; x--)
      if (painted(start + x)) right = x + 1;
  }
  return { x: left, y: top, w: right - left, h: bottom - top };
}
