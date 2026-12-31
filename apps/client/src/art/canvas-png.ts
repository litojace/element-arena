import type { QuietQueue } from "./quiet-queue";

/**
 * `canvas` as a PNG. `toBlob` encodes off the page's thread, so nothing on
 * screen stops; but while the game starts it can take seconds a picture. So
 * once the queue is asked to hurry (behind the loading curtain, where
 * nothing can be seen to stop) the picture is encoded at once, also when
 * `toBlob` is already under way: whichever is first counts. Both write the
 * same file.
 */
export function canvasPng(
  canvas: HTMLCanvasElement,
  onHurry: QuietQueue["onHurry"],
): Promise<Blob | null> {
  return new Promise((done) => {
    let hurried = false;
    const takeBack = onHurry(() => {
      hurried = true;
      done(encodedNow(canvas));
    });
    if (!hurried)
      canvas.toBlob((blob) => {
        takeBack();
        done(blob);
      });
  });
}

/** Holds the page up while it encodes. */
function encodedNow(canvas: HTMLCanvasElement) {
  const url = canvas.toDataURL("image/png");
  const bytes = atob(url.slice(url.indexOf(",") + 1));
  return new Blob([Uint8Array.from(bytes, (c) => c.charCodeAt(0))], {
    type: "image/png",
  });
}
