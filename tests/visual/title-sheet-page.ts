import { titleTag } from "../../apps/client/src/title-tag";

/** One title of each tier, a limited one, and the longest: [name, color]. */
export const SHOWN: readonly (readonly [string, string])[] = [
  ["First Victory", "#9ee6a8"],
  ["Cragbreaker", "#e5bc73"],
  ["Mountain Conqueror", "#ffcf66"],
  ["Lone Mountain", "#c9a46a"],
  ["Stormbreaker of the Spire", "#8edfff"],
  ["Founder", "#8c9bff"],
];
/** A light den's boards, a dark court, a green one. */
const FLOORS = ["#dfa75c", "#33343c", "#7fa35a"];

/** The titles on their own, large and at the sizes players see. */
export function showTitles(still: boolean) {
  document.querySelector("#title-sheet")?.remove();
  const host = document.createElement("div");
  host.id = "title-sheet";
  host.style.cssText =
    "position:fixed;inset:0;z-index:99999;display:grid;grid-template-columns:460px 1fr 1fr 220px;color:#fff";
  const cell = (ground: string, size: number, html: string) =>
    `<div style="display:grid;place-items:center;background:${ground};font-size:${size}px">${html}</div>`;
  host.innerHTML = SHOWN.map(
    ([name, color]) =>
      cell(FLOORS[0], 20, titleTag(name, color, { fit: true, still })) +
      cell(FLOORS[1], 12, titleTag(name, color, { still })) +
      cell(FLOORS[2], 11, titleTag(name, color, { fit: true, scene: true })) +
      cell(FLOORS[0], 12, titleTag(name, color, { wrap: true, still })),
  ).join("");
  document.body.append(host);
}
