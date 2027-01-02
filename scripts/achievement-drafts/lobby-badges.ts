import { titleBadge, type BadgeDirection } from "./title-badges";
import "./title-badges.css";
import "./lobby-badges.css";

/** A name's row: the leader's crown, the title's badge, then the name, which
 *  alone gives way when the room is short. */
function dressRow(row: HTMLElement, title: string, direction: BadgeDirection) {
  row.classList.add("lb-row");
  row.querySelector(".title-badge")?.remove();
  if (!row.querySelector(".lb-name")) {
    const words = Array.from(row.childNodes).find(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
    );
    if (!words) return;
    const name = document.createElement("span");
    name.className = "lb-name";
    words.replaceWith(name);
    name.append(words);
  }
  if (title)
    row
      .querySelector(".lb-name")!
      .insertAdjacentHTML("beforebegin", titleBadge(title, direction, true));
}
/** Everybody in the row, left to right; "" wears no title. */
export function wearBadges(direction: BadgeDirection, titles: string[]) {
  const rows = Array.from(
    document.querySelectorAll<HTMLElement>(
      ".lobby-fighter-tag:not(:empty), .lobby-member figcaption",
    ),
  ).sort((a, b) => a.getBoundingClientRect().x - b.getBoundingClientRect().x);
  rows.forEach((row, i) => {
    dressRow(row, titles[i] ?? "", direction);
    // One at a time: each seat's turn is a quarter of the round.
    row.style.setProperty("--turn", String(i));
  });
}
/** Alone no name stands under your fighter: yours is on your card, and the
 *  badge on its picture's corner. */
export function wearAlone(direction: BadgeDirection, title: string) {
  document.querySelector(".lb-alone")?.remove();
  const face = document
      .querySelector("#account-profile .account-avatar")!
      .getBoundingClientRect(),
    at = document.createElement("span");
  at.className = "lb-alone";
  at.style.left = `${face.right - 13}px`;
  at.style.top = `${face.bottom - 15}px`;
  at.innerHTML = titleBadge(title, direction);
  document.body.append(at);
}
/** What is cut, and each row's shape, for the log. */
export const badgeRows = () =>
  Array.from(document.querySelectorAll<HTMLElement>(".lb-row"), (row) => {
    const name = row.querySelector<HTMLElement>(".lb-name")!,
      badge = row.querySelector(".title-badge")?.getBoundingClientRect();
    return {
      name: name.textContent,
      shortened: name.scrollWidth > name.clientWidth,
      badge: badge ? Math.round(badge.width) : 0,
      row: Math.round(row.getBoundingClientRect().width),
    };
  });
/** Every badge at this moment of the round, for the clip. */
export function atMoment(ms: number) {
  for (const a of document.getAnimations())
    if ((a as CSSAnimation).animationName?.startsWith("tb-")) {
      a.pause();
      a.currentTime = ms;
    }
}
/** The rows as the game draws them today, for the picture beside. */
export function takeOff() {
  for (const row of Array.from(
    document.querySelectorAll<HTMLElement>(".lb-row"),
  )) {
    row.querySelector(".title-badge")?.remove();
    const name = row.querySelector(".lb-name");
    name?.replaceWith(...Array.from(name.childNodes));
    row.classList.remove("lb-row");
  }
}
