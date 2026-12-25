/** The sheet a tap on Details opens: the match's table and the slow rewards. */
import { menuIcon } from "../../../apps/client/src/menu-icons";
import { panelHead } from "../../../apps/client/src/ui/components";
import type { Details } from "./views";

const icon = (name: string) => menuIcon(name as never);
const row = (r: Details["table"]["rows"][number], you: string) =>
  `<tr class="${r.you ? "is-you" : ""}"><th scope="row">${r.name}${r.you ? ` <small>${you}</small>` : ""}</th>${r.cells.map((n) => `<td>${n.toLocaleString("en-US")}</td>`).join("")}</tr>`;
const tile = (t: Details["tiles"][number]) =>
  `<li style="--own:${t.color}"><span class="rx-icon">${icon(t.icon)}</span><small>${t.label}</small><b>${t.value}</b><i>${t.gain}</i><span class="rx-bar" style="--from:${t.bar.from};--to:${t.bar.to}"><i></i></span><p>${t.note}</p></li>`;

export const detailsSheet = (d: Details, you: string) =>
  `<section class="ui-panel ui-sheet rx-sheet" role="dialog" aria-label="${d.title}">${panelHead(d.title)}<div class="rx-sheet-body"><table><thead><tr><th></th>${d.table.head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${d.table.rows.map((r) => row(r, you)).join("")}</tbody></table><ul>${d.tiles.map(tile).join("")}</ul>${d.lines.map((l) => `<p>${l}</p>`).join("")}<div class="rx-sheet-foot">${d.buttons.map((b) => `<button type="button" class="ui-btn">${icon(b.icon)}<span>${b.label}</span></button>`).join("")}</div></div></section>`;
