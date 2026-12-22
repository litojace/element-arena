/**
 * The host's crown (a room's host, a party's leader), one look everywhere
 * (owner, 6 Dec 2026: "icon chủ phòng mới làm xong áp dụng toàn game lun
 * nha kể cả lobby"): a bare gold crown, no block behind it, placed where it
 * covers nothing. Styled once in themes/poster/badges.css (`.host-crown`);
 * `cls` keeps a screen's own class for its spacing (`room-crown`,
 * `lobby-crown`, `party-crown`, `rooms-crown`).
 *
 * With a `label` it is read aloud ("Host"); without one it is hidden from
 * screen readers, where the words beside it already say who leads.
 */
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ] as string,
  );

export function hostCrown(o: { label?: string; cls?: string } = {}) {
  const read = o.label
    ? `role="img" aria-label="${esc(o.label)}" title="${esc(o.label)}"`
    : 'aria-hidden="true"';
  return `<i class="host-crown${o.cls ? ` ${o.cls}` : ""}" ${read}>♛</i>`;
}
