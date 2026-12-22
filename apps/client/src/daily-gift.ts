/**
 * The daily gift's dialog (rules: packages/shared/src/daily-gifts.ts). Seven
 * days in a row, today's lit; Claim takes it, and the dialog then shows what
 * it gave and what tomorrow's is, so the last thing a player sees before
 * they leave is a reason to come back.
 *
 * Markup and the dialog's own behaviour; main.ts decides when it shows and
 * talks to the server. No layout is read here.
 */
import {
  DAILY_GIFTS,
  DAILY_GIFT_DAYS,
  giftOn,
  type DailyGiftClaim,
  type DailyGiftState,
} from "../../../packages/shared/src/daily-gifts";
import { LOOK_ITEM_BY_ID } from "../../../packages/shared/src/shop";
import type { RevealItem } from "./reward-reveal";
import { actions, button, esc } from "./ui/components";
import { menuIcon } from "./menu-icons";
import { enter, fadeIn, leave } from "./ui/motion";
import { t } from "./i18n";
import { lookName } from "./cosmetic-names";
import "./daily-gift.css";

/** Confetti bits in the burst when today's gift is taken. */
const BURST = 12;
type Given = { coins: number; xp: number; item: string | null };
const itemName = (id: string) =>
  LOOK_ITEM_BY_ID[id]
    ? lookName(LOOK_ITEM_BY_ID[id])
    : t("results.gift.cosmetic");
/** A gift in words: "75 coins", "150 XP", "Firefly aura". */
export function giftLabel(g: Given) {
  if (g.item) return itemName(g.item);
  if (g.xp) return t("results.gift.xp", { n: g.xp });
  return t("results.coins", { n: g.coins });
}
/** The day after `day` in the calendar (7 is followed by 1). */
export const dayAfter = (day: number) => (day >= DAILY_GIFT_DAYS ? 1 : day + 1);
/**
 * Tomorrow's gift, if the row goes on: the day after today's, in the week
 * that day falls in (a first week's day 7 taken today makes tomorrow day 1
 * of the second).
 */
export function tomorrowGift(s: DailyGiftState) {
  const day = dayAfter(s.day);
  return { day, ...giftOn(day, s) };
}

/**
 * A cosmetic just taken, as the reward reveal hands it over (the card a raid
 * reward gets, with Equip now): undefined for coins and XP.
 */
export function giftReveal(
  item: string | null | undefined,
  day: number,
): RevealItem | undefined {
  const look = item ? LOOK_ITEM_BY_ID[item] : undefined;
  if (!look) return undefined;
  return {
    id: look.id,
    slot: look.slot,
    name: lookName(look),
    source: t("results.gift.source", { day }),
  };
}

/** One day's tile: its number, a picture of what it gives, and how much. */
function dayTile(day: number, s: DailyGiftState, given?: Given) {
  // Today's tile, just taken, shows what it gave (the first week's aura,
  // which the calendar after it would show as next week's coins).
  const g = given && day === s.day ? given : giftOn(day, s);
  const taken = day < s.day || (day === s.day && s.claimed);
  const today = day === s.day;
  const picture = g.item ? "sparkle" : g.xp ? "star" : "coin";
  const amount = g.item
    ? t("results.gift.aura")
    : g.xp
      ? t("results.gift.xp", { n: g.xp })
      : String(g.coins);
  // Its kind (coins, XP, a cosmetic) sets the tile's colour in the theme;
  // --i staggers the row's entrance.
  const kind = g.item ? "is-item" : g.xp ? "is-xp" : "is-coins";
  const label = t(
    taken
      ? "results.gift.dayAria.taken"
      : today
        ? "results.gift.dayAria.today"
        : "results.gift.dayAria",
    { day, gift: giftLabel(g) },
  );
  return `<li class="gift-day ${kind}${taken ? " is-taken" : ""}${today ? " is-today" : ""}" style="--i:${day - 1}" aria-label="${esc(label)}"${today ? ' aria-current="date"' : ""}><small>${esc(t("results.gift.day", { day }))}</small><span class="gift-day-art" aria-hidden="true">${menuIcon(taken ? "check" : picture)}</span><b>${esc(amount)}</b></li>`;
}

/** The dialog for a calendar: waiting to be claimed, or already taken today. */
export function giftMarkup(s: DailyGiftState, given?: Given) {
  const today = giftOn(s.day, s);
  const next = tomorrowGift(s);
  const last = DAILY_GIFTS[DAILY_GIFT_DAYS - 1];
  const week = giftOn(DAILY_GIFT_DAYS, s);
  const title = s.claimed
    ? given
      ? t("results.gift.title.given", { day: s.day, gift: giftLabel(given) })
      : t("results.gift.title.claimed")
    : t("results.gift.title.waiting", { gift: giftLabel(today) });
  const sub = s.claimed
    ? t("results.gift.tomorrow", { gift: giftLabel(next) })
    : week.item
      ? t("results.gift.comeBack.item", {
          day: DAILY_GIFT_DAYS,
          item: itemName(week.item),
        })
      : t("results.gift.comeBack.coins", {
          day: DAILY_GIFT_DAYS,
          n: String(last.coins),
        });
  const days = Array.from({ length: DAILY_GIFT_DAYS }, (_, i) =>
    dayTile(i + 1, s, given),
  ).join("");
  const buttons = s.claimed
    ? actions(
        button(t("results.gift.gotIt"), {
          kind: "primary",
          attrs: { "data-gift-close": true },
        }),
      )
    : actions(
        button(t("results.gift.later"), { attrs: { "data-gift-close": true } }),
        button(t("results.gift.claim"), {
          kind: "primary",
          icon: "check",
          attrs: { "data-gift-claim": true },
        }),
      );
  return `<div class="ui-modal gift-modal${s.claimed ? " is-claimed" : ""}" role="dialog" aria-modal="true" aria-label="${esc(t("results.gift.aria"))}"><div class="ui-modal-body"><span class="ui-kicker">${esc(t("results.gift.kicker", { day: s.day, days: DAILY_GIFT_DAYS }))}</span><b class="ui-title">${esc(title)}</b><span class="ui-modal-sub gift-sub">${esc(sub)}</span><ol class="gift-days">${days}</ol><small class="gift-rule">${esc(t("results.gift.rule"))}</small></div>${buttons}</div>`;
}

export interface GiftDialogOptions {
  state: DailyGiftState;
  /** Take today's gift: the calendar after it, or a message when refused. */
  claim(): Promise<DailyGiftClaim | string>;
  /** Closed (by Later, Got it, Escape or a tap outside). */
  onClose(state: DailyGiftState): void;
  /**
   * Claim as it opens (Missions' Claim): the calendar comes up showing what
   * today gave and what tomorrow's is, one tap instead of two.
   */
  claimNow?: boolean;
  /**
   * Hand over a cosmetic just taken (the first week's day 7) on the reward
   * reveal, with Equip now; the calendar waits under it.
   */
  reveal?(item: RevealItem): Promise<void>;
}
export interface GiftDialog {
  readonly open: boolean;
  close(): void;
}
/** Show the calendar over the hub. One at a time. */
export function openGiftDialog(o: GiftDialogOptions): GiftDialog {
  let state = o.state;
  let open = true;
  let busy = false;
  let revealing = false;
  const returnFocus = document.activeElement as HTMLElement | null;
  const scrim = document.createElement("div");
  // data-ui-confirm: the hub treats it as a dialog in front (the tour and
  // the Unlocked dialog wait for it).
  scrim.className = "ui-scrim gift-scrim";
  scrim.setAttribute("data-ui-confirm", "");
  scrim.setAttribute("data-gift", "");
  const draw = (given?: Given, note = "") => {
    scrim.innerHTML = giftMarkup(state, given);
    if (note)
      scrim
        .querySelector(".gift-rule")!
        .insertAdjacentHTML(
          "beforebegin",
          `<p class="gift-problem" role="alert">${esc(note)}</p>`,
        );
    // The main button: Claim while it waits, Got it once taken.
    (
      scrim.querySelector<HTMLElement>("[data-gift-claim]") ??
      scrim.querySelector<HTMLElement>("[data-gift-close]")
    )?.focus({ preventScroll: true });
  };
  const close = () => {
    if (!open) return;
    open = false;
    document.removeEventListener("keydown", onKey, true);
    scrim.removeAttribute("data-ui-confirm");
    scrim.style.pointerEvents = "none";
    const modal = scrim.querySelector(".ui-modal");
    void Promise.all([
      leave(scrim, { opacity: 0 }),
      modal &&
        leave(modal, { opacity: 0, transform: "translateY(10px) scale(.97)" }),
    ]).then(() => scrim.remove());
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    o.onClose(state);
  };
  const claim = async () => {
    if (busy || state.claimed) return;
    busy = true;
    scrim
      .querySelectorAll<HTMLButtonElement>("button")
      .forEach((b) => (b.disabled = true));
    const result = await o.claim().catch(() => t("results.gift.offline"));
    busy = false;
    if (!open) return;
    if (typeof result === "string") return draw(undefined, result);
    state = result;
    draw(result.given);
    const fresh = scrim.querySelector(".gift-day.is-today");
    fresh?.classList.add("is-fresh");
    // A burst of confetti from the tile just taken (CSS draws and moves it;
    // the theme hides it under Reduce motion).
    fresh?.insertAdjacentHTML(
      "beforeend",
      `<span class="gift-burst" aria-hidden="true">${Array.from(
        { length: BURST },
        (_, i) => `<i style="--a:${(360 / BURST) * i}deg"></i>`,
      ).join("")}</span>`,
    );
    // A cosmetic: the reward card, after the tile's pop and its confetti.
    const item = giftReveal(result.given.item, result.day);
    if (item && o.reveal) {
      revealing = true;
      await new Promise((r) => setTimeout(r, 700));
      if (open) await o.reveal(item).catch(() => {});
      revealing = false;
      if (open)
        scrim
          .querySelector<HTMLElement>("[data-gift-close]")
          ?.focus({ preventScroll: true });
    }
  };
  const onKey = (event: KeyboardEvent) => {
    // The reward reveal is in front: Escape isn't the calendar's.
    if (event.key !== "Escape" || revealing) return;
    event.preventDefault();
    event.stopPropagation();
    close();
  };
  scrim.addEventListener("click", (event) => {
    const t = event.target as Element;
    if (t.closest("[data-gift-claim]")) void claim();
    else if (t === scrim || t.closest("[data-gift-close]")) close();
  });
  document.addEventListener("keydown", onKey, true);
  document.body.append(scrim);
  draw();
  if (o.claimNow) void claim();
  fadeIn([scrim]);
  const modal = scrim.querySelector(".ui-modal");
  if (modal)
    enter(modal, { opacity: 0, transform: "translateY(14px) scale(.95)" });
  return {
    get open() {
      return open;
    },
    close,
  };
}
