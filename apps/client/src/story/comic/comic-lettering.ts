/**
 * Words lettered on a thing in a panel (a scroll's order, comic-types.ts
 * PictureProp.words): as big as fill the box the data gives them, in any
 * language, never past it. Measured when the comic's size is (comic-fit.ts).
 */
const SMALLEST = 7;
const LARGEST = 40;

/** The biggest size between the two, to half a pixel, that `fits`. */
export function largestThatFits(
  smallest: number,
  largest: number,
  fits: (size: number) => boolean,
): number {
  let low = smallest,
    high = largest;
  while (high - low > 0.5) {
    const mid = (low + high) / 2;
    if (fits(mid)) low = mid;
    else high = mid;
  }
  return low;
}

export function fitLettering(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(".sc-lettered").forEach((box) => {
    const words = box.firstElementChild as HTMLElement | null;
    if (!words || !box.clientWidth) return;
    const size = largestThatFits(SMALLEST, LARGEST, (px) => {
      box.style.fontSize = `${px}px`;
      return (
        words.offsetWidth <= box.clientWidth &&
        words.offsetHeight <= box.clientHeight
      );
    });
    box.style.fontSize = `${size}px`;
  });
}
