/**
 * Who hears the notes you play (docs/keeper-notes.md, "Who hears them"):
 * your party, or the whole Plaza. Picked on the keys' tray, remembered on
 * this device, your party first. The server does the choosing who is sent
 * the sound; this only says what you picked.
 */
import {
  noteAudience,
  type NoteAudience,
} from "../../../../../packages/shared/src/keeper-notes";
import { t } from "../../i18n";
import { segmented } from "../../ui/components";

const KEY = "ea-note-hearers";
let picked: NoteAudience = "party";
try {
  picked = noteAudience(localStorage.getItem(KEY) ?? "party");
} catch {
  // No storage: your party, each visit.
}
export const hearers = () => picked;
export function pickHearers(who: NoteAudience) {
  picked = who;
  try {
    localStorage.setItem(KEY, who);
  } catch {
    // Private mode: for this visit.
  }
}
/** The choice, as it stands on the tray. */
export const hearersMarkup = () =>
  `<div class="pz-hearers"><span aria-hidden="true">${t("storynotes.hearers")}</span>${segmented(
    [
      {
        id: "party",
        label: t("storynotes.hearers.party"),
        selected: picked === "party",
      },
      {
        id: "plaza",
        label: t("storynotes.hearers.plaza"),
        selected: picked === "plaza",
      },
    ],
    t("storynotes.hearers"),
    "hearers",
  )}</div>`;
