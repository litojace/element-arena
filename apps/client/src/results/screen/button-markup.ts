/** A button of the results: its id is what end-actions.ts finds it by. */
import { iconLabel } from "../../menu-icons";
import { esc } from "../../ui/components";
import type { EndButton } from "../end/view";

export const endButton = (b: EndButton, look = "") =>
  `<button type="button" class="ui-btn${look && ` ${look}`}" id="${esc(b.id)}"${b.value === undefined ? "" : ` data-value="${esc(b.value)}"`}${b.aria ? ` aria-label="${esc(b.aria)}"` : ""}${b.disabled ? " disabled" : ""}>${b.icon ? iconLabel(b.icon, esc(b.label)) : `<span>${esc(b.label)}</span>`}</button>`;
