/**
 * The player card's Avatar tab (docs/hidden-picks.md, "Avatars"): your own
 * picture, and the avatar library one style at a time. Markup only;
 * screens/profile.ts wires it up.
 */
import {
  AVATARS,
  AVATAR_STYLES,
  DEFAULT_AVATAR,
  photoIdOf,
} from "../../../../packages/shared/src/avatars";
import { t, translated } from "../i18n";
import { avatarImage } from "../portraits";
import { button, esc } from "../ui/components";
import type { ProfileData, ProfileView } from "./profile-view";

/**
 * The avatar library: every avatar of one style (Soft 3D or Anime 2D), a
 * tap wears it, saved at once (as titles are).
 */
export function avatarPicker(d: ProfileData, view: ProfileView) {
  const current = d.avatar ?? DEFAULT_AVATAR;
  const styles = `<div class="ui-seg pf-avatar-styles" role="group" aria-label="${t("players.avatar.style")}">${AVATAR_STYLES.map(
    (s) =>
      `<button type="button" aria-pressed="${view.avatarStyle === s.id}" data-profile-avatar-style="${s.id}">${esc(translated(`players.avatar.style.${s.id}`, s.name))}</button>`,
  ).join("")}</div>`;
  const tiles = AVATARS.filter((a) => a.style === view.avatarStyle)
    .map((a) => {
      const on = a.id === current;
      const busy = view.avatarBusy === a.id;
      return `<button type="button" class="pf-avatar${on ? " is-on" : ""}" aria-pressed="${on}" aria-label="${esc(a.name)}" title="${esc(a.name)}" data-profile-avatar="${a.id}"${view.avatarBusy !== null ? " disabled" : ""}${busy ? ' aria-busy="true"' : ""}>${avatarImage(a.id)}</button>`;
    })
    .join("");
  return `${photoRow(d, view)}${styles}<div class="pf-avatars" role="group" aria-labelledby="pf-avatar-h">${tiles}</div><p class="ui-note pf-avatar-status" role="status">${esc(view.avatarStatus)}</p>`;
}

/**
 * Your own picture: a photo from your device (up to 10 MB, made small on
 * it), worn at once and seen by everyone, so the rules are said here.
 */
function photoRow(d: ProfileData, view: ProfileView) {
  const mine = photoIdOf(d.avatar);
  if (!d.canUsePhoto)
    return `<p class="ui-note pf-photo-note">${t("players.photo.needAccount")}</p>`;
  const busy = view.avatarBusy === "photo";
  return `<div class="pf-photo">${mine ? `<span class="pf-avatar is-on pf-photo-now" aria-label="${t("players.photo.worn")}">${avatarImage(d.avatar)}</span>` : ""}<span class="pf-photo-text"><b>${t("players.photo.title")}</b><small class="ui-note">${t("players.photo.note")}</small></span>${button(mine ? t("players.photo.change") : t("players.photo.use"), { size: "s", icon: "add-friend", disabled: view.avatarBusy !== null, attrs: { "data-profile-photo": true, "aria-busy": busy ? "true" : undefined } })}<input type="file" accept="image/*" hidden data-profile-photo-input aria-label="${t("players.photo.choose")}"></div>`;
}
