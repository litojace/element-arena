import { titleTag } from "../../apps/client/src/title-tag";
import { titleLine } from "./lobby-titles";
import { TITLE_DESIGNS } from "./title-designs";
import { pickFonts } from "./titles";

/** One title a tier: [name, its color today]. */
const TIERS: readonly (readonly [string, string])[] = [
  ["First Victory", "#9ee6a8"],
  ["Cragbreaker", "#e5bc73"],
  ["Mountain Conqueror", "#ffcf66"],
  ["Boss Hunter", "#ffd65b"],
  ["Legendary Grandmaster", "#ff8be0"],
];
/** The beach's boards, a dark court, a green one. */
const FLOORS = ["#dfa75c", "#33343c", "#7fa35a"];

function sheet(columns: string) {
  document.querySelector("#title-fonts")?.remove();
  const host = document.createElement("div");
  host.id = "title-fonts";
  host.style.cssText = `position:fixed;inset:0;z-index:99999;display:grid;grid-template-columns:${columns};background:#dfa75c`;
  document.body.append(host);
  return host;
}
/** A title at `size` px: as the game draws it today, or dressed. */
function title(name: string, color: string, size: number, dressed: boolean) {
  let line: HTMLElement;
  if (dressed) {
    line = titleLine({ title: name, color, rank: -1 }, "b", "is-alone");
    line.style.cssText = `--edge:${Math.max(1.4, size * 0.13)}px;--lt-size:${size}px;--icon:${size > 15 ? 2 : 2.3}`;
  } else {
    line = document.createElement("span");
    line.innerHTML = titleTag(name, color, { scene: true, still: true });
    const tag = line.firstElementChild as HTMLElement;
    tag.style.cssText += `;font-size:${size}px!important;line-height:1.6`;
  }
  return line;
}
function cell(host: HTMLElement, ground: string, line: HTMLElement) {
  const at = document.createElement("div");
  at.style.cssText = `display:grid;place-items:center;background:${ground}`;
  at.append(line);
  host.append(at);
}
/** Each tier, large and at a fighter's real size on the three floors.
 *  `fonts` 0: as the game draws it today. */
export async function tiers(fonts: 0 | 1 | 2) {
  await pickFonts(fonts);
  const host = sheet("400px repeat(3, 1fr)");
  for (const [name, color] of TIERS) {
    cell(host, FLOORS[0], title(name, color, 19, fonts > 0));
    for (const floor of FLOORS)
      cell(host, floor, title(name, color, 11, fonts > 0));
  }
}
/** Every title with a design of its own, at a row's size. */
export async function designs(fonts: 1 | 2) {
  await pickFonts(fonts);
  const host = sheet("repeat(3, 1fr)");
  for (const name of Object.keys(TITLE_DESIGNS))
    cell(host, "#dfa75c", title(name, "#fff", 12, true));
}
