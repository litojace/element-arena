import { titleTag } from "../../apps/client/src/title-tag";
import { dressAll, type TitleDirection } from "./titles";
import "./titles-page.css";
import "./places.css";

/**
 * Puts a title where the draft proposes one and the game has none yet: over
 * your fighter in the Lobby, on the cards before a fight, and over the
 * fighter on the results. The Profile and the nameplates already have one.
 */
export type Worn = [title: string, color: string];
export interface Spot {
  selector: string;
  kind: "lobby" | "card" | "results";
}
let direction: TitleDirection | 0 = 0;

export function start(d: TitleDirection | 0) {
  direction = d;
  if (d) dressAll(d);
}
const markup = ([title, color]: Worn, still: boolean) =>
  titleTag(title, color, { scene: true, still });

/** A title line of ours at `selector` (again: in place of the last one). */
export function put(
  at: Element,
  where: InsertPosition,
  kind: Spot["kind"],
  worn: Worn,
) {
  const scope = where === "beforebegin" ? at.parentElement! : at;
  scope.querySelector(`:scope > .tp-${kind}`)?.remove();
  const line = document.createElement("span");
  line.className = `tp-${kind}`;
  line.dataset.direction = String(direction);
  line.innerHTML = markup(worn, true);
  at.insertAdjacentElement(where, line);
}
/** The Profile card's own title, as if this one were worn. */
export function wearInProfile(worn: Worn) {
  const tag = document.querySelector<HTMLElement>(".pf-card-title .title-tag");
  if (!tag) throw Error("The Profile shows no title to change");
  tag.outerHTML = titleTag(worn[0], worn[1], { still: true });
}
