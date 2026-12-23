/**
 * A picture's address once the browser has decoded it, or null when it
 * can't: a stage then shows its fighter without that picture, never a broken
 * one. `what` names it in the console.
 */
export async function decodedPicture(
  blob: Blob,
  what: string,
): Promise<string | null> {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
    return url;
  } catch (error) {
    URL.revokeObjectURL(url);
    console.warn(
      `${what}: this browser can't show the picture (${blob.size} bytes)`,
      error,
    );
    return null;
  }
}
