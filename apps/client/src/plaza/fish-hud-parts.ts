/**
 * Pieces of the fishing screen's HUD that are shown in more than one place:
 * the HUD itself (plaza-markup.ts, plaza-scene.ts) and the fishing guide's
 * pictures of it (fishing-guide/guide-view.ts).
 */
import { PLAZA_FISHING } from "../../../../packages/shared/src/plaza";
import { t } from "../i18n";

/** The rod on the round button (Cast, Reel). */
export const ROD_ICON = `<svg class="ico-rod" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 27 25 5" stroke="#8a5a32" stroke-width="3" stroke-linecap="round"/><circle cx="9" cy="23" r="3.2" fill="#3a2a1a"/><path d="M25 5q4 9 0 17" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="25" cy="23.5" r="2.6" fill="#ef4f61" stroke="#fff" stroke-width="1"/></svg>`;

/** The day's count: `n` of the most that count, over "today". */
export const todayCount = (n: number) =>
  `<b>${n}<i>/${PLAZA_FISHING.perDay}</i></b><small>${t("plaza.fish.today")}</small>`;
