/**
 * Details ends on a whole row: where its list is longer than the sheet, the
 * list stops above the row its foot would cut, so what shows last is a line
 * and not the marks over one. Scrolling it (ui/scroll-edges.ts) shows the rest.
 */
const ROWS = "tr, dl > div, .rx-slow > *, p";
/** A shorter list than this share of its room says too little: it stays. */
const LEAST = 0.6;

/** How tall a list with these rows may be in `room`, all from its top. */
export function wholeRowsHeight(
  room: number,
  content: number,
  rows: readonly { top: number; bottom: number }[],
) {
  if (content <= room + 1) return room;
  const cut = rows.filter((r) => r.top < room && r.bottom > room),
    ends = Math.min(room, ...cut.map((r) => r.top));
  return ends >= room * LEAST ? ends : room;
}

/** Sizes the list; its `flex` room comes back when it is written again. */
export function endOnWholeRow(list: HTMLElement) {
  list.style.flex = "";
  const room = list.clientHeight,
    from = list.getBoundingClientRect().top,
    rows = Array.from(list.querySelectorAll<HTMLElement>(ROWS), (row) => {
      const { top, bottom } = row.getBoundingClientRect();
      return { top: top - from, bottom: bottom - from };
    }),
    height = wholeRowsHeight(room, list.scrollHeight, rows);
  if (height < room) list.style.flex = `0 0 ${Math.floor(height)}px`;
}
