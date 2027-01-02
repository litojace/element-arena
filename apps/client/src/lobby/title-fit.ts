/**
 * The size of the titles on the Lobby's stage. No title is ever cut: the
 * words stay on one line where that fits, the icons shrink first, then the
 * letters, and everybody in a row takes the same size (owner, 2 Jan 2027).
 * A long title may reach into the room its neighbors leave. Styled by
 * themes/poster/lobby-titles.css, which reads --title-k and --title-badge.
 */
/** An icon's height in letters' heights, largest first. Under 1.6 (14 px) an
 *  icon can't be named. */
const BADGES = [2.7, 2.3, 1.9, 1.6];
const SMALLEST_BADGE = BADGES[BADGES.length - 1];
/** Shares of the letters' full size, largest first. */
const LETTERS = [1, 0.95, 0.9, 0.86, 0.83];
/** No letter is smaller, whatever the room. */
const SMALLEST_PX = 9;
/** The widest a title may be, in shares of its own place. */
const REACH = 1.16;

export interface TitleFit {
  letters: number;
  badge: number;
}
/** A title's words at full size, and its icons' width in their own heights
 *  (0: it has none). */
export interface TitleWidth {
  words: number;
  icon: number;
}
/** A place for titles side by side. */
export interface TitleRoom {
  /** The letters' full height, px. */
  px: number;
  /** Between an icon and the words, px. */
  air: number;
  /** One title's own place, px. */
  room: number;
}
/** What a title takes at a size. */
export const titleSpan = (
  title: TitleWidth,
  { letters, badge }: TitleFit,
  { px, air }: TitleRoom,
) =>
  letters * title.words +
  (title.icon && 2 * (letters * badge * title.icon * px + air));

/** The titles, left to right, that don't fit at a size: wider than a title may
 *  be, or wider together with a neighbor than their two places. */
function crowded(
  titles: readonly TitleWidth[],
  size: TitleFit,
  place: TitleRoom,
) {
  const spans = titles.map((title) => titleSpan(title, size, place));
  return spans.flatMap((span, i) => {
    const next = (j: number) => j in spans && span + spans[j] > 2 * place.room;
    return span > REACH * place.room ||
      (span > place.room && (next(i - 1) || next(i + 1)))
      ? [i]
      : [];
  });
}
const letterSizes = (px: number) => {
  const sizes = LETTERS.filter((letters) => px * letters >= SMALLEST_PX);
  return sizes.length ? sizes : [1];
};
/** The titles that don't fit on one line even at the smallest size. */
export const tooLong = (titles: readonly TitleWidth[], place: TitleRoom) =>
  crowded(
    titles,
    { letters: letterSizes(place.px).at(-1)!, badge: SMALLEST_BADGE },
    place,
  );
/** The largest size at which every title fits, or the smallest there is. */
export function titleFit(
  titles: readonly TitleWidth[],
  place: TitleRoom,
): TitleFit {
  const sizes = letterSizes(place.px);
  for (const letters of sizes)
    for (const badge of BADGES)
      if (!crowded(titles, { letters, badge }, place).length)
        return { letters, badge };
  return { letters: sizes.at(-1)!, badge: SMALLEST_BADGE };
}

/** An icon's width in its own heights, as it stands; 0 without one. */
function iconRatio(title: HTMLElement) {
  const icon = title.querySelector(".title-badge");
  if (!icon) return 0;
  const { width, height } = getComputedStyle(icon);
  return parseFloat(width) / parseFloat(height);
}
/** Measure the titles in `root`, left to right, and size them for `room` each. */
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
        icon: iconRatio(title),
      }));
  // One line wherever it fits; else the longest takes two, then the next.
  const place = { px, air, room },
    parted = new Set<number>();
  shown.forEach((title) => title.classList.add("is-one-line"));
  let spans = widths();
  for (;;) {
    const next = tooLong(spans, place)
      .filter((i) => !parted.has(i))
      .sort((a, b) => spans[b].words - spans[a].words)[0];
    if (next === undefined) break;
    parted.add(next);
    shown[next].classList.remove("is-one-line");
    spans = widths();
  }
  const size = titleFit(spans, place);
  root.style.setProperty("--title-k", String(size.letters));
  root.style.setProperty("--title-badge", `${size.badge}em`);
}

/** The party's row: every title in its own fighter's place. */
export function fitRowTitles(layer: HTMLElement) {
  const row = layer.matches(".lobby-party")
    ? layer
    : layer.querySelector<HTMLElement>(".lobby-party")!;
  const left = (title: HTMLElement) => title.getBoundingClientRect().left,
    titles = Array.from(row.querySelectorAll<HTMLElement>(".title-tag")).sort(
      (a, b) => left(a) - left(b),
    );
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
