/**
 * The Keepers' keys as a glass harp (docs/keeper-notes.md, "The keys"):
 * eight tumblers on a tray of two steps, low to high from the left. The
 * deeper a glass's water, the lower it sings; one not won yet is dry.
 * Markup only, in its own pixels: themes/poster/keeper-notes.css colors it
 * and sets the keys over the same places.
 */
import type { KeeperNote } from "../../../../../packages/shared/src/keeper-notes";

/** A glass, `step` notes up the scale; `full`: with its water. */
export function glassSvg(step: number, full: boolean) {
  const top = 15 + step * 1.7,
    wall = 1.7,
    // The glass narrows to its foot: half its width inside, at a height.
    inside = (y: number) => 19 - ((y - 6) / 44) * 3.4 - wall,
    w = inside(top),
    foot = inside(47),
    base = `L${22 - foot} 46Q${22.6 - foot} 50.4 22 50.4T${22 + foot} 46`;
  const water = `<path class="gl-water" d="M${22 - w} ${top}${base}L${22 + w} ${top}Z"/><path class="gl-deep" d="M${21.9 - foot} 45${base}L${22.1 + foot} 45Q22 49 ${21.9 - foot} 45Z"/><ellipse class="gl-top" cx="22" cy="${top}" rx="${w}" ry="3"/><ellipse class="gl-ripple" cx="22" cy="${top}" rx="${w * 0.56}" ry="1.5"/>`;
  return `<svg class="gl" viewBox="0 0 44 56" aria-hidden="true"><path class="gl-body" d="M3 6L5.9 47Q6.6 53.4 22 53.4T38.1 47L41 6A19 3.6 0 0 0 3 6Z"/>${full ? water : ""}<path class="gl-shine" d="M8.2 13L10 36"/><ellipse class="gl-rim" cx="22" cy="6" rx="19" ry="3.6"/></svg>`;
}

/** The tray, and under each glass its shadow and the light its water lets
 * through. The far row (every second glass) stands on the upper step. */
export function traySvg(
  notes: readonly KeeperNote[],
  mine: ReadonlySet<string>,
) {
  const under = notes
    .map(({ id, color }, i) => {
      const x = 30 + 38 * i,
        y = i % 2 ? 57 : 103,
        light = mine.has(id)
          ? `<ellipse cx="${x}" cy="${y + 0.6}" rx="21" ry="4.6" fill="${color}" opacity=".5"/>`
          : "";
      return `${light}<ellipse class="tray-shadow" cx="${x}" cy="${y - 1}" rx="16.5" ry="3"/>`;
    })
    .join("");
  const edge =
    "M16.5 .5H309.5Q325.5 .5 325.5 16.5V93.5Q325.5 109.5 309.5 109.5H16.5Q.5 109.5 .5 93.5V16.5Q.5 .5 16.5 .5Z";
  return `<svg class="pz-notes-tray" viewBox="0 0 326 110" aria-hidden="true"><path class="tray-board" d="${edge}"/><path class="tray-step" d="M1 47.5H325V64.5H1Z"/><path class="tray-step" d="M1 92.5H325V93.5Q325 109 309.5 109H16.5Q1 109 1 93.5Z"/><path class="tray-lip" d="M1 64.5H325"/>${under}<path class="tray-edge" d="${edge}"/></svg>`;
}
