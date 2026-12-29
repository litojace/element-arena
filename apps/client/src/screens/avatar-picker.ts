/**
 * The player card's Avatar tab (docs/hidden-picks.md, "Avatars"): your own
 * picture, and the avatar library one style at a time. Markup only;
 * screens/profile.ts wires it up.
 */
import {
  AVATARS,
  AVATAR_STYLES,
  DEFAULT_AVATAR,
  FRIEND_AVATAR_HEARTS,
  photoIdOf,
  type Avatar,
} from "../../../../packages/shared/src/avatars";
import { shownBossWords } from "../../../../packages/shared/src/boss-shown-names";
import { t, translated } from "../i18n";
import { menuIcon } from "../menu-icons";
import { avatarImage } from "../portraits";
import { button, esc } from "../ui/components";
import type { ProfileData, ProfileView } from "./profile-view";

/** The styles you can choose from: Comic once the story has introduced someone. */
const stylesFor = (d: ProfileData) =>
  AVATAR_STYLES.filter((s) => s.id !== "comic" || d.friends?.size);

/** The hearts still missing before you can wear it; none: it's yours. */
const heartsMissing = (a: Avatar, d: ProfileData) =>
  a.friendOf
    ? Math.max(0, FRIEND_AVATAR_HEARTS - (d.friends?.get(a.friendOf) ?? 0))
    : 0;

/** What a tap on a friend's portrait says before it is yours. */
export const friendAvatarLocked = (a: Avatar, d: ProfileData) =>
  t("storymap.friend.avatarLocked", {
    name: a.name,
    n: FRIEND_AVATAR_HEARTS - heartsMissing(a, d),
    all: FRIEND_AVATAR_HEARTS,
  });

function avatarTile(a: Avatar, d: ProfileData, view: ProfileView) {
  if (heartsMissing(a, d)) {
    const why = esc(friendAvatarLocked(a, d));
    return `<button type="button" class="pf-avatar is-locked" aria-label="${why}" title="${why}" data-profile-avatar-locked="${a.id}">${avatarImage(a.id)}<span class="pf-avatar-lock" aria-hidden="true">${menuIcon("lock")}</span></button>`;
  }
  const on = a.id === (d.avatar ?? DEFAULT_AVATAR);
  const busy = view.avatarBusy === a.id;
  const name = esc(shownBossWords(a.name));
  return `<button type="button" class="pf-avatar${on ? " is-on" : ""}" aria-pressed="${on}" aria-label="${name}" title="${name}" data-profile-avatar="${a.id}"${view.avatarBusy !== null ? " disabled" : ""}${busy ? ' aria-busy="true"' : ""}>${avatarImage(a.id)}</button>`;
}

/**
 * The avatar library, one style at a time: a tap wears an avatar, saved at
 * once (as titles are). A champion's Comic portrait is locked until it has
 * given you two hearts; the database checks it again.
 */
export function avatarPicker(d: ProfileData, view: ProfileView) {
  const styles = `<div class="ui-seg pf-avatar-styles" role="group" aria-label="${t("players.avatar.style")}">${stylesFor(
    d,
  )
    .map(
      (s) =>
        `<button type="button" aria-pressed="${view.avatarStyle === s.id}" data-profile-avatar-style="${s.id}">${esc(translated(`players.avatar.style.${s.id}`, s.name))}</button>`,
    )
    .join("")}</div>`;
  const tiles = AVATARS.filter(
    (a) =>
      a.style === view.avatarStyle &&
      (!a.friendOf || d.friends?.has(a.friendOf)),
  )
    .map((a) => avatarTile(a, d, view))
    .join("");
  const status = `<p class="ui-note pf-avatar-status" role="status">${esc(view.avatarStatus)}</p>`;
  // A lock's reason is said above the tiles, in the place of the rule.
  if (view.avatarStyle === "comic")
    return `${photoRow(d, view)}${styles}<p class="ui-note pf-avatar-rule" role="status">${esc(view.avatarStatus || t("storymap.friend.avatarRule", { all: FRIEND_AVATAR_HEARTS }))}</p><div class="pf-avatars" role="group" aria-labelledby="pf-avatar-h">${tiles}</div>`;
  return `${photoRow(d, view)}${styles}<div class="pf-avatars" role="group" aria-labelledby="pf-avatar-h">${tiles}</div>${status}`;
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
