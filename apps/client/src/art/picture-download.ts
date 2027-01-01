/**
 * Downloads a picture a fight can't do without, for as long as it takes on a
 * slow connection: bytes that still come are never given up on, and a
 * download that breaks off is asked for again. Gives up only when nothing at
 * all comes, or after the longest a match may wait.
 */

/** Without a single byte for this long, a picture isn't coming (ms). */
export const PICTURE_STILL_MS = 15_000;
/**
 * The longest a picture may take in all (ms): the loading screen holds for the
 * ground (arena-wait.ts), and the others in the match for this player.
 */
export const PICTURE_TOTAL_MS = 45_000;
/** Between a download that broke off and the next try (ms). */
export const PICTURE_AGAIN_MS = 1_000;

let bytes = 0;
/** All that has come so far: a loading screen reads it as progress. */
export const pictureBytes = () => bytes;

/** The server's own no: asking again changes nothing. */
class NotThere extends Error {}

async function once(url: string, signal: AbortSignal, moved: () => void) {
  const response = await fetch(url, { signal });
  const { status, headers, body } = response;
  if (status >= 400 && status < 500) throw new NotThere(`HTTP ${status}`);
  if (!response.ok) throw new Error(`HTTP ${status}`);
  moved();
  if (!body) return response.blob();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const reader = body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    bytes += value.length;
    moved();
  }
  return new Blob(parts, { type: headers.get("content-type") ?? "" });
}

/** The whole picture, or an error that says why it isn't coming. */
export async function downloadPicture(url: string): Promise<Blob> {
  const over = new AbortController();
  /** Why the last try broke off, if one did. */
  let broke = "";
  const giveUp = (why: string) => over.abort(new Error(why + broke));
  const total = setTimeout(
    () => giveUp(`not whole after ${PICTURE_TOTAL_MS} ms`),
    PICTURE_TOTAL_MS,
  );
  let still: ReturnType<typeof setTimeout> | undefined;
  const moved = () => {
    clearTimeout(still);
    still = setTimeout(
      () => giveUp(`nothing came for ${PICTURE_STILL_MS} ms`),
      PICTURE_STILL_MS,
    );
  };
  moved();
  try {
    for (;;) {
      try {
        return await once(url, over.signal, moved);
      } catch (error) {
        if (over.signal.aborted) throw over.signal.reason;
        if (error instanceof NotThere) throw error;
        broke = ` (${error instanceof Error ? error.message : String(error)})`;
      }
      await new Promise<void>((again, reject) => {
        const wait = setTimeout(again, PICTURE_AGAIN_MS);
        over.signal.addEventListener("abort", () => {
          clearTimeout(wait);
          reject(over.signal.reason);
        });
      });
    }
  } finally {
    clearTimeout(total);
    clearTimeout(still);
  }
}
