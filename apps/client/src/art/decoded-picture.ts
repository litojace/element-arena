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
    await img.decode();
    return url;
  } catch (cause) {
    // Loaded all the same: it shows, only perhaps a moment late.
    if (img.complete && img.naturalWidth) return url;
    URL.revokeObjectURL(url);
    throw new Error(
      `${what}: this browser can't show the picture (${blob.size} bytes)`,
      { cause },
    );
  }
}
