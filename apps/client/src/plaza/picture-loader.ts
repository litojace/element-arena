/**
 * Loads a batch of pictures without flooding the browser's decoder.
 *
 * The files are all fetched at once (the network copes, and a tap into the
 * Plaza waits for them), but only a few are decoded at a time, so other
 * pictures on the page (the Lobby warms the Plaza behind whatever is open)
 * still get their turn.
 *
 * `decode()` only readies a picture early. A picture that loaded but whose
 * `decode()` was refused is kept: it still draws, decoded on first use.
 */

/** Pictures decoded at the same time. */
export const DECODES_AT_ONCE = 6;

/** Fetches one picture; null if its file can't be loaded. */
function fetched(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.warn(`A Plaza picture didn't load: ${url}`);
      resolve(null);
    };
    img.src = url;
  });
}

/** A loader whose pictures share `atOnce` decoding places. */
export function pictureLoader(atOnce = DECODES_AT_ONCE) {
  let busy = 0;
  const waiting: (() => void)[] = [];
  const place = () =>
    busy < atOnce
      ? (busy++, Promise.resolve())
      : new Promise<void>((resolve) => waiting.push(resolve));
  /** Hands the place to the next in line, or frees it. */
  const leave = () => {
    const next = waiting.shift();
    if (next) next();
    else busy--;
  };
  /** The picture at `url`, ready to draw; null if it can't be loaded. */
  return async (url: string): Promise<HTMLImageElement | null> => {
    const img = await fetched(url);
    if (!img) return null;
    await place();
    try {
      await img.decode();
    } catch {
      // Refused, not broken: it loaded, so it is decoded when first drawn.
    } finally {
      leave();
    }
    return img;
  };
}
