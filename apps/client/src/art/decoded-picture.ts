import { pictureReady } from "./picture-ready";

/**
 * A picture's address once the browser has decoded it, so a stage shows it
 * whole. Throws when the browser can't show it, never handing over a broken
 * one. `what` names it in the error.
 */
export async function decodedPicture(
  blob: Blob,
  what: string,
): Promise<string> {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  try {
    await pictureReady(img);
    return url;
  } catch (cause) {
    URL.revokeObjectURL(url);
    throw new Error(
      `${what}: this browser can't show the picture (${blob.size} bytes)`,
      { cause },
    );
  }
}
