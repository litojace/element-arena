/**
 * Resolves once `img` has loaded and the browser was asked to decode it
 * ahead of showing; rejects only when it can't be shown (offline, a broken
 * file).
 *
 * Use it instead of `img.decode()`, which can also reject for a sound
 * painted picture: Chromium before version 150 refuses once the page is
 * decoding more than it may hold, 128 MB on Android ("EncodingError: The
 * source image cannot be decoded"). The picture has loaded all the same and
 * is decoded when it is first drawn. Taken for a missing one, it left a
 * comic without its backdrop and the Lobby in its ink den
 * (docs/network-performance.md, "A refused decode is not a missing picture").
 */
export async function pictureReady(img: HTMLImageElement): Promise<void> {
  try {
    await img.decode();
  } catch (cause) {
    if (!(img.complete && img.naturalWidth)) throw cause;
  }
}
