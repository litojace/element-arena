/**
 * The Keepers' keys as a glass harp (docs/keeper-notes.md, "The keys"):
 * eight tumblers on a tray of two steps, low to high from the left. The
 * deeper a glass's water, the lower it sings; one not won yet is dry.
 * Lit from above and a little from the left. Markup only, in its own pixels:
 * themes/poster/keeper-notes.css colors it and sets the keys over the same
 * places.
 */
import type { KeeperNote } from "../../../../../packages/shared/src/keeper-notes";

/** A glass, `step` notes up the scale; `full`: with its water. Its walls and
 * its solid foot have a thickness: the water stands inside them. */
export function glassSvg(step: number, full: boolean) {
  const top = 15 + step * 1.7,
    wall = 2,
    // The glass narrows to its foot: half its width inside, at a height.
    inside = (y: number) => 19 - ((y - 6) / 44) * 3.4 - wall,
    w = inside(top),
    foot = inside(45),
    base = `L${22 - foot} 44Q${22.6 - foot} 48.4 22 48.4T${22 + foot} 44`,
    column = `M${22 - w} ${top}${base}L${22 + w} ${top}Z`;
  const water = `<path class="gl-water" d="${column}"/><path class="gl-round" d="${column}"/><path class="gl-deep" d="M${21.9 - foot} 43${base}L${22.1 + foot} 43Q22 47 ${21.9 - foot} 43Z"/><ellipse class="gl-top" cx="22" cy="${top}" rx="${w}" ry="3"/><path class="gl-brim" d="M${22 - w} ${top}A${w} 3 0 0 0 ${22 + w} ${top}"/><ellipse class="gl-ripple" cx="22" cy="${top}" rx="${w * 0.56}" ry="1.5"/>`;
  const outside = "M3 6L5.9 47Q6.6 53.4 22 53.4T38.1 47L41 6";
  return `<svg class="gl" viewBox="0 0 44 56" aria-hidden="true"><path class="gl-body" d="${outside}A19 3.6 0 0 0 3 6Z"/>${full ? water : ""}<path class="gl-foot" d="M5.7 44.5L5.9 47Q6.6 53.4 22 53.4T38.1 47L38.3 44.5L${22 + foot} 44Q${21.4 + foot} 48.4 22 48.4T${22 - foot} 44Z"/><path class="gl-foot-light" d="M11 50.4Q22 52.6 33 50.4"/><path class="gl-wall" d="${outside}"/><path class="gl-shine" d="M8.6 12.5L10.3 36"/><path class="gl-glint" d="M36.6 13L35.4 30"/><ellipse class="gl-rim" cx="22" cy="6" rx="19" ry="3.6"/><ellipse class="gl-lip" cx="22" cy="6.2" rx="16.9" ry="2.5"/></svg>`;
}

/** The light on every glass and on the tray, drawn once for the harp. */
function lights() {
  const stops = (list: readonly (readonly [number, string])[]) =>
    list.map(([at, tone]) => `<stop offset="${at}" class="${tone}"/>`).join("");
  const down = (id: string, list: Parameters<typeof stops>[0]) =>
    `<linearGradient id="${id}" x2="0" y2="1">${stops(list)}</linearGradient>`;
  return `<defs>${down("harp-top", [
    [0, "wood-far"],
    [1, "wood-near"],
  ])}${down("harp-front", [
    [0, "wood-lit"],
    [1, "wood-low"],
  ])}${down("harp-edge", [
    [0, "edge-lit"],
    [1, "edge-out"],
  ])}${down("harp-riser", [
    [0, "wood-under"],
    [0.45, "wood-back"],
    [1, "wood-under"],
  ])}<linearGradient id="harp-round">${stops([
    [0, "round-lit"],
    [0.3, "round-clear"],
    [0.62, "round-clear"],
    [1, "round-shade"],
  ])}</linearGradient></defs>`;
}

/** One step of the tray, `y` its far edge: the wood's top with its grain,
 * then its rounded front edge, lit from above, and the shade under it. */
function stepSvg(y: number, deep: number, front: number) {
  const near = y + deep,
    grain = [
      [0.3, 14, 118],
      [0.42, 150, 306],
      [0.68, 40, 212],
      [0.8, 236, 318],
    ]
      .map(([at, from, to]) => {
        const line = y + deep * at,
          mid = (from + to) / 2;
        return `M${from} ${line}Q${mid - 30} ${line - 1.1} ${mid} ${line}T${to} ${line}`;
      })
      .join("");
  return `<path fill="url(#harp-top)" d="M1 ${y}H325V${near}H1Z"/><path class="tray-grain" d="${grain}"/><path fill="url(#harp-front)" d="M1 ${near}H325V${near + front}H1Z"/><path class="tray-lip" d="M1 ${near}H325"/>`;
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
          ? `<ellipse cx="${x + 2}" cy="${y + 0.6}" rx="21" ry="4.4" fill="${color}" opacity=".42"/>`
          : "";
      return `${light}<ellipse class="tray-shadow" cx="${x + 1.5}" cy="${y - 0.6}" rx="17.5" ry="3.2"/>`;
    })
    .join("");
  const edge =
    "M16.5 .5H309.5Q325.5 .5 325.5 16.5V93.5Q325.5 109.5 309.5 109.5H16.5Q.5 109.5 .5 93.5V16.5Q.5 .5 16.5 .5Z";
  return `<svg class="pz-notes-tray" viewBox="0 0 326 110" aria-hidden="true">${lights()}<clipPath id="harp-tray"><path d="${edge}"/></clipPath><g clip-path="url(#harp-tray)"><path fill="url(#harp-riser)" d="M0 0H326V48H0Z"/>${stepSvg(47, 15.5, 4)}<path fill="url(#harp-riser)" d="M0 66.5H326V93H0Z"/>${stepSvg(92, 13.5, 5)}${under}</g><path class="tray-edge" d="${edge}"/><path class="tray-top" stroke="url(#harp-edge)" d="M1.6 16.5Q1.6 1.6 16.5 1.6H309.5Q324.4 1.6 324.4 16.5"/></svg>`;
}
