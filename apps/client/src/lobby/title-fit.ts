/**
 * The size of the titles on the Lobby's stage. No title is ever cut: the
 * words
 * stay on one line where that fits, the icons shrink first, then the letters,
 * then the icons again, and everybody in a row takes the same size (owner, 2 Jan 2027). Styled by themes/poster/lobby-titles.css, which
 * reads --title-k and --title-badge.
 */
/** An icon's height in letters' heights, largest first. */
const BADGES = [2.7, 2.3, 1.9, 1.6];
/** The last resort: under 1.6 the wings and laurels sink into the edge. */
const TINY_BADGES = [1.3];
/** Shares of the letters' full size, largest first. */
const LETTERS = [1, 0.95, 0.9, 0.86, 0.83];
/** No letter is smaller, whatever the room. */
const SMALLEST_PX = 9;

export interface TitleFit {
  letters: number;
  badge: number;
}
/** A title's words at full size, and whether it has icons at its ends. */
export interface TitleWidth {
  words: number;
  icons: boolean;
}
/** The smallest letters, in shares of `px`, and icons a title may have. */
const smallestLetters = (px: number) =>
  Math.min(...LETTERS.filter((letters) => px * letters >= SMALLEST_PX), 1);
/** Whether a title this wide, in one line, fits at the smallest size. */
export const fitsOneLine = (
  title: TitleWidth,
  px: number,
  air: number,
  room: number,
) => {
  const letters = smallestLetters(px);
  return (
    letters * title.words +
      (title.icons ? 2 * (letters * TINY_BADGES[0] * px + air) : 0) <=
    room
  );
};
/**
 * The largest size at which every title fits, its letters `px` high at full
 * size; `air`: what stands between an icon and the words.
 */
export function titleFit(
  titles: readonly TitleWidth[],
  px: number,
  air: number,
  room: number,
): TitleFit {
  const sizes = LETTERS.filter((letters) => px * letters >= SMALLEST_PX);
  let fit: TitleFit = { letters: 1, badge: TINY_BADGES[0] };
  for (const badges of [BADGES, TINY_BADGES])
    for (const letters of sizes)
      for (const badge of badges) {
        fit = { letters, badge };
        const ends = 2 * (letters * badge * px + air);
        if (
          titles.every(
            (title) => letters * title.words + (title.icons ? ends : 0) <= room,
          )
        )
          return fit;
      }
  return fit;
}

/** Measure the titles in `root` as they stand, and size them for `room`. */
function fit(root: HTMLElement, titles: HTMLElement[], room: number) {
  // Hidden under another screen: sized when the Lobby is laid out again.
  const shown = titles.filter((title) => title.offsetWidth);
  if (!shown.length || room <= 0) return;
  const now = Number(root.style.getPropertyValue("--title-k")) || 1,
    icon = shown.find((title) => title.querySelector(".title-badge")),
    px = parseFloat(getComputedStyle(shown[0]).fontSize) / now,
    air = icon
      ? parseFloat(getComputedStyle(icon.querySelector("span")!).marginLeft)
      : 0,
    // (offsetWidth is rounded: a pixel more is never too little.)
    widths = () =>
      shown.map((title) => ({
        words: (title.querySelector("span")!.offsetWidth + 1) / now,
        icons: !!title.querySelector(".title-badge"),
      }));
  // One line wherever it fits; the longest keep their two.
  const line = (title: HTMLElement, one: boolean) =>
    title.classList.toggle("is-one-line", one);
  shown.forEach((title) => line(title, true));
  widths().forEach((width, i) =>
    line(shown[i], fitsOneLine(width, px, air, room)),
  );
  const size = titleFit(widths(), px, air, room);
  root.style.setProperty("--title-k", String(size.letters));
  root.style.setProperty("--title-badge", `${size.badge}em`);
}

/** The party's row: every title in its own fighter's place. */
export function fitRowTitles(layer: HTMLElement) {
  const row = layer.matches(".lobby-party")
    ? layer
    : layer.querySelector<HTMLElement>(".lobby-party")!;
  const titles = Array.from(row.querySelectorAll<HTMLElement>(".title-tag"));
  if (titles.length)
    // (Laid out, not as drawn: the row may still be sliding into place,
    // smaller than it will stand.)
    fit(row, titles, titles[0].parentElement!.offsetWidth - 1);
}
/** Alone: under your fighter's name, clear of the menu and of PLAY. */
export function fitWornTitle(layer: HTMLElement) {
  const worn = layer.querySelector<HTMLElement>("#lobby-worn-title")!,
    title = worn.querySelector<HTMLElement>(".title-tag");
  if (!title) return;
  const box = (selector: string) =>
      layer.querySelector(selector)!.getBoundingClientRect(),
    name = box(".lobby-name"),
    middle = (name.left + name.right) / 2,
    CLEAR = 8;
  fit(
    worn,
    [title],
    2 *
      (Math.min(
        box("#lobby-play").left - middle,
        middle - box(".lobby-rail").right,
      ) -
        CLEAR),
  );
}
