/**
 * The chat's System tab (docs/system-mail.md): mail from the team, newest
 * first. A row is a title, when it came and how long it lasts, the gift's
 * parts, and one control: CLAIM (gold, the main action), "Claimed" (cream,
 * done) or "Expired" (dim, nothing to press). Tap a row's head to read
 * its message.
 *
 * The team writes the title and body, in English and, if they like, in the
 * other five languages (mailText picks the player's): they go in as
 * textContent, never as markup. Our own words come through t().
 */
import {
  mailState,
  mailText,
  type Mail,
  type MailGiftView,
} from "../../../../packages/shared/src/mail";
import { CHARACTERS } from "../../../../packages/shared/src/characters";
import { price, shardPrice } from "../ui/components";
import { titleName } from "../cosmetic-names";
import { menuIcon } from "../menu-icons";
import { locale, t } from "../i18n";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** "Expires in 3d" / "in 5h" / "in under an hour". */
export function timeLeft(expiresAt: string, now: number): string {
  const left = Date.parse(expiresAt) - now;
  if (left >= 2 * DAY)
    return t("chat.mail.left.days", { n: Math.floor(left / DAY) });
  if (left >= HOUR)
    return t("chat.mail.left.hours", { n: Math.floor(left / HOUR) });
  return t("chat.mail.left.soon");
}

const championName = (id: string) =>
  (CHARACTERS as Record<string, { name: string } | undefined>)[id]?.name ?? id;

/** The gift's parts as chips: coins and shards as prices, names as text. */
export function giftChips(
  gift: MailGiftView,
  /** Mark what the player already has (before a claim; after it, what
   *  they own includes the gift itself). */
  marks = true,
): HTMLElement[] {
  const chips: HTMLElement[] = [];
  const chip = (kind: string, html: string, words?: string, owned = false) => {
    const el = document.createElement("span");
    el.className = `mail-gift-part is-${kind}`;
    el.innerHTML = html;
    if (words) {
      const name = document.createElement("span");
      name.className = "mail-gift-name";
      name.textContent = words;
      el.append(name);
    }
    // Yours already: a claim leaves it as it is (nothing in its place).
    if (owned) {
      el.classList.add("is-owned");
      const note = document.createElement("small");
      note.className = "mail-gift-owned";
      note.textContent = t("chat.mail.owned");
      el.append(note);
    }
    chips.push(el);
  };
  if (gift.coins) chip("coins", price(gift.coins));
  if (gift.shards)
    chip(
      "shards",
      shardPrice(gift.shards.amount),
      championName(gift.shards.champion),
    );
  for (const item of gift.items ?? [])
    chip("item", menuIcon("wardrobe"), item.name, !!item.owned && marks);
  for (const title of gift.titles ?? [])
    chip(
      "title",
      menuIcon("star"),
      titleName(title.name),
      !!title.owned && marks,
    );
  return chips;
}

/** One mail's row. `open`: its message shows. */
export function mailRow(
  mail: Mail,
  now: number,
  open: boolean,
  /** Whose words: the player's language (the team's translation), or
   *  the English (the admin preview picks one). */
  lang: string = locale(),
): HTMLElement {
  const state = mailState(mail, now);
  const words = mailText(mail, lang);
  const li = document.createElement("li");
  li.className = "mail-row";
  li.dataset.mail = String(mail.id);
  li.dataset.state = state;
  if (!mail.read) li.classList.add("is-unread");

  const head = document.createElement("button");
  head.type = "button";
  head.className = "mail-head";
  head.dataset.mailOpen = String(mail.id);
  head.setAttribute("aria-expanded", String(open));
  const title = document.createElement("b");
  title.className = "mail-title";
  title.textContent = words.title;
  const meta = document.createElement("small");
  meta.className = "mail-meta";
  const from = document.createElement("span");
  from.textContent = t("chat.mail.from");
  meta.append(from);
  // How long it lasts: a countdown (the time colour), while it runs.
  if (state === "claimable" || state === "notice") {
    const left = document.createElement("span");
    left.className = "mail-left";
    left.textContent = timeLeft(mail.expiresAt, now);
    meta.append(left);
  }
  head.append(title, meta);
  li.append(head);

  const body = document.createElement("p");
  body.className = "mail-body";
  body.hidden = !open;
  body.textContent = words.body;
  li.append(body);

  const foot = document.createElement("div");
  foot.className = "mail-foot";
  if (mail.gift) {
    const gift = document.createElement("div");
    gift.className = "mail-gift";
    gift.setAttribute("aria-label", t("chat.mail.gift"));
    gift.append(...giftChips(mail.gift, state === "claimable"));
    foot.append(gift);
  }
  if (state === "claimable") {
    const claim = document.createElement("button");
    claim.type = "button";
    claim.className = "ui-btn is-primary mail-claim";
    claim.dataset.mailClaim = String(mail.id);
    const words = document.createElement("span");
    words.textContent = t("chat.mail.claim");
    claim.append(words);
    foot.append(claim);
  } else if (state === "claimed" || (state === "expired" && mail.gift)) {
    // Done (cream) or gone (dim): words, nothing to press.
    const done = document.createElement("span");
    done.className = `mail-done is-${state}`;
    done.textContent = t(
      state === "claimed" ? "chat.mail.claimed" : "chat.mail.expired",
    );
    foot.append(done);
  }
  if (foot.childElementCount) li.append(foot);
  return li;
}

/** Every row, or the empty note. */
export function mailRows(
  mail: readonly Mail[] | null,
  now: number,
  openId: number | null,
): HTMLElement[] {
  if (mail === null || mail.length === 0) {
    const li = document.createElement("li");
    li.className = "mail-empty";
    li.textContent = t(mail === null ? "chat.mail.loading" : "chat.mail.empty");
    return [li];
  }
  return mail.map((m) => mailRow(m, now, m.id === openId));
}
