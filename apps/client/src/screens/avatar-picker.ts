/**
 * The player card's Avatar tab (docs/hidden-picks.md, "Avatars"), one page:
 * your own picture, then the avatar library, a shelf for each style. Markup
 * only; screens/profile.ts wires it up. Styles: themes/poster/avatar-tab.css.
 */
import {
  AVATARS,
  AVATAR_STYLES,
  FRIEND_AVATAR_HEARTS,
  knownAvatar,
  photoIdOf,
  type Avatar,
  type AvatarStyle,
} from "../../../../packages/shared/src/avatars";
import { shownBossWords } from "../../../../packages/shared/src/boss-shown-names";
import { t, translated } from "../i18n";
import { menuIcon } from "../menu-icons";
import { avatarImage } from "../portraits";
import { button, esc } from "../ui/components";
import type { ProfileData, ProfileView } from "./profile-view";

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
  const on = a.id === knownAvatar(d.avatar);
  const busy = view.avatarBusy === a.id;
  const name = esc(shownBossWords(a.name));
  return `<button type="button" class="pf-avatar${on ? " is-on" : ""}" aria-pressed="${on}" aria-label="${name}" title="${name}" data-profile-avatar="${a.id}"${view.avatarBusy !== null ? " disabled" : ""}${busy ? ' aria-busy="true"' : ""}>${avatarImage(a.id)}${on ? `<span class="pf-avatar-worn" aria-hidden="true">${menuIcon("check")}</span>` : ""}</button>`;
}

/** What a shelf's heading says beside its name until a tap has an answer. */
const SHELF_NOTE: Record<AvatarStyle, () => string> = {
  expressions: () => t("players.avatar.tap"),
  comic: () => t("storymap.friend.avatarRule", { all: FRIEND_AVATAR_HEARTS }),
};

/** One style: its name, what it asks or answers, and its avatars. A Comic
 * portrait shows once the story has introduced its champion. */
function shelf(
  style: (typeof AVATAR_STYLES)[number],
  d: ProfileData,
  view: ProfileView,
) {
  const avatars = AVATARS.filter(
    (a) => a.style === style.id && (!a.friendOf || d.friends?.has(a.friendOf)),
  );
  if (!avatars.length) return "";
  const heading = `pf-avatar-h-${style.id}`;
  const said =
    view.avatarStatus?.at === style.id
      ? view.avatarStatus.text
      : SHELF_NOTE[style.id]();
  return `<section class="pf-shelf" data-avatar-shelf="${style.id}" aria-labelledby="${heading}"><div class="pf-shelf-head"><h3 class="ui-h" id="${heading}">${esc(translated(`players.avatar.style.${style.id}`, style.name))}</h3><small class="ui-note" role="status">${esc(said)}</small></div><div class="pf-avatars">${avatars.map((a) => avatarTile(a, d, view)).join("")}</div></section>`;
}

/**
 * The whole tab: a tap wears an avatar, saved at once (as titles are). A
 * champion's Comic portrait is locked until it has given you two hearts;
 * the database checks it again.
 */
export const avatarPicker = (d: ProfileData, view: ProfileView) =>
  `${photoRow(d, view)}${AVATAR_STYLES.map((s) => shelf(s, d, view)).join("")}`;

/**
 * Your own picture: a photo from your device (up to 10 MB, made small on
 * it), worn at once and seen by everyone, so the rules are said here.
 */
function photoRow(d: ProfileData, view: ProfileView) {
  const mine = photoIdOf(d.avatar);
  if (!d.canUsePhoto)
    return `<p class="ui-note pf-photo-note">${t("players.photo.needAccount")}</p>`;
  const busy = view.avatarBusy === "photo";
  const said =
    view.avatarStatus?.at === "photo"
      ? view.avatarStatus.text
      : t("players.photo.note");
  return `<div class="pf-photo">${mine ? `<span class="pf-avatar is-on pf-photo-now" aria-label="${t("players.photo.worn")}">${avatarImage(d.avatar)}</span>` : ""}<span class="pf-photo-text"><b>${t("players.photo.title")}</b><small class="ui-note" role="status">${esc(said)}</small></span>${button(mine ? t("players.photo.change") : t("players.photo.use"), { size: "s", icon: "camera", disabled: view.avatarBusy !== null, attrs: { "data-profile-photo": true, "aria-busy": busy ? "true" : undefined } })}<input type="file" accept="image/*" hidden data-profile-photo-input aria-label="${t("players.photo.choose")}"></div>`;
}
