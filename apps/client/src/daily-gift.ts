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
import type { RaidSlot } from "../../../packages/shared/src/raid";
import { actions, button, esc } from "./ui/components";
import { menuIcon } from "./menu-icons";
import { enter, fadeIn, leave } from "./ui/motion";
import "./daily-gift.css";

/** Confetti bits in the burst when today's gift is taken. */
const BURST = 12;
type Given = { coins: number; xp: number; item: string | null };
const itemName = (id: string) => LOOK_ITEM_BY_ID[id]?.name ?? "A cosmetic";
/** A gift in words: "75 coins", "150 XP", "Firefly aura". */
export function giftLabel(g: Given) {
  if (g.item) return itemName(g.item);
  if (g.xp) return `${g.xp} XP`;
  return `${g.coins} coins`;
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

/** One day's tile: its number, a picture of what it gives, and how much. */
function dayTile(day: number, s: DailyGiftState, given?: Given) {
  // Today's tile, just taken, shows what it gave (the first week's aura,
  // which the calendar after it would show as next week's coins).
  const g = given && day === s.day ? given : giftOn(day, s);
  const taken = day < s.day || (day === s.day && s.claimed);
  const today = day === s.day;
  const picture = g.item ? "sparkle" : g.xp ? "star" : "coin";
  const amount = g.item ? "Aura" : g.xp ? `${g.xp} XP` : String(g.coins);
  // Its kind (coins, XP, a cosmetic) sets the tile's colour in the theme;
  // --i staggers the row's entrance.
  const kind = g.item ? "is-item" : g.xp ? "is-xp" : "is-coins";
  return `<li class="gift-day ${kind}${taken ? " is-taken" : ""}${today ? " is-today" : ""}" style="--i:${day - 1}" aria-label="Day ${day}: ${esc(giftLabel(g))}${taken ? ", taken" : today ? ", today" : ""}"${today ? ' aria-current="date"' : ""}><small>Day ${day}</small><span class="gift-day-art" aria-hidden="true">${menuIcon(taken ? "check" : picture)}</span><b>${esc(amount)}</b></li>`;
}

/** The appearance slot a gift's cosmetic goes in, if it is one. */
export const giftSlot = (item: string | null | undefined) =>
  item ? LOOK_ITEM_BY_ID[item]?.slot : undefined;

/**
 * The dialog for a calendar: waiting to be claimed, or already taken today.
 * With `wearable`, a cosmetic just taken offers Equip now beside Got it;
 * `picture` is its picture (markup), shown top right so the player sees
 * what Equip now puts on before pressing it.
 */
export function giftMarkup(
  s: DailyGiftState,
  given?: Given,
  wearable = false,
  picture = "",
) {
  const today = giftOn(s.day, s);
  const next = tomorrowGift(s);
  const last = DAILY_GIFTS[DAILY_GIFT_DAYS - 1];
  const week = giftOn(DAILY_GIFT_DAYS, s);
  const title = s.claimed
    ? given
      ? `Day ${s.day}: +${giftLabel(given)}`
      : "Today's gift is yours"
    : `Today's gift: ${giftLabel(today)}`;
  const sub = s.claimed
    ? `Tomorrow: ${giftLabel(next)}`
    : `Come back every day. Day ${DAILY_GIFT_DAYS}: ${week.item ? `the ${itemName(week.item)}` : `${last.coins} coins`}.`;
  const days = Array.from({ length: DAILY_GIFT_DAYS }, (_, i) =>
    dayTile(i + 1, s, given),
  ).join("");
  const equip = s.claimed && wearable && !!giftSlot(given?.item);
  const prize =
    s.claimed && given?.item && picture
      ? `<span class="gift-prize" aria-hidden="true">${picture}</span>`
      : "";
  const buttons = equip
    ? actions(
        button("Got it", { attrs: { "data-gift-close": true } }),
        button("Equip now", {
          kind: "primary",
          icon: "wardrobe",
          attrs: { "data-gift-wear": true },
        }),
      )
    : s.claimed
      ? actions(
          button("Got it", {
            kind: "primary",
            attrs: { "data-gift-close": true },
          }),
        )
      : actions(
          button("Later", { attrs: { "data-gift-close": true } }),
          button("Claim", {
            kind: "primary",
            icon: "check",
            attrs: { "data-gift-claim": true },
          }),
        );
  return `<div class="ui-modal gift-modal${s.claimed ? " is-claimed" : ""}${prize ? " has-prize" : ""}" role="dialog" aria-modal="true" aria-label="Daily gift">${prize}<div class="ui-modal-body"><span class="ui-kicker">Daily gift · Day ${s.day} of ${DAILY_GIFT_DAYS}</span><b class="ui-title">${esc(title)}</b><span class="ui-modal-sub gift-sub">${esc(sub)}</span><ol class="gift-days">${days}</ol><small class="gift-rule">Miss a day and your row still goes on. Miss two and it starts again.</small></div>${buttons}</div>`;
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
   * Wear a cosmetic just taken (the first week's day 7) in its slot; the
   * server checks it is yours. Without it there is no Equip now.
   */
  wear?(slot: RaidSlot, item: string): Promise<void>;
  /** A cosmetic's picture (markup), on the fighter in the Lobby. */
  picture?(item: string): string;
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
  const returnFocus = document.activeElement as HTMLElement | null;
  const scrim = document.createElement("div");
  // data-ui-confirm: the hub treats it as a dialog in front (the tour and
  // the Unlocked dialog wait for it).
  scrim.className = "ui-scrim gift-scrim";
  scrim.setAttribute("data-ui-confirm", "");
  scrim.setAttribute("data-gift", "");
  let taken: Given | undefined;
  const draw = (given?: Given, note = "") => {
    scrim.innerHTML = giftMarkup(
      state,
      given,
      !!o.wear,
      given?.item && o.picture ? o.picture(given.item) : "",
    );
    if (note)
      scrim
        .querySelector(".gift-rule")!
        .insertAdjacentHTML(
          "beforebegin",
          `<p class="gift-problem" role="alert">${esc(note)}</p>`,
        );
    // The main button: Claim while it waits, Equip now for a cosmetic just
    // taken, Got it otherwise.
    (
      scrim.querySelector<HTMLElement>("[data-gift-claim]") ??
      scrim.querySelector<HTMLElement>("[data-gift-wear]") ??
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
    const result = await o
      .claim()
      .catch(() => "Couldn't reach the server. Try again.");
    busy = false;
    if (!open) return;
    if (typeof result === "string") return draw(undefined, result);
    state = result;
    taken = result.given;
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
  };
  // Equip now: wear it, then Got it is the one button left.
  let wearing = false;
  const wear = async (b: HTMLButtonElement) => {
    const item = taken?.item;
    const slot = giftSlot(item);
    if (wearing || !o.wear || !item || !slot) return;
    wearing = true;
    b.disabled = true;
    scrim.querySelector(".gift-problem")?.remove();
    const label = b.querySelector("span");
    if (label) label.textContent = "Equipping…";
    try {
      await o.wear(slot, item);
      if (!open) return;
      b.remove();
      const got = scrim.querySelector<HTMLElement>("[data-gift-close]");
      got?.classList.add("is-primary");
      got?.focus({ preventScroll: true });
      scrim
        .querySelector(".gift-rule")
        ?.insertAdjacentHTML(
          "beforebegin",
          `<p class="gift-worn" role="status">${menuIcon("check")}<span>Equipped: it shows on all your fighters.</span></p>`,
        );
    } catch {
      if (!open) return;
      b.disabled = false;
      if (label) label.textContent = "Equip now";
      scrim
        .querySelector(".gift-rule")
        ?.insertAdjacentHTML(
          "beforebegin",
          `<p class="gift-problem" role="alert">Couldn't equip it right now. Try again, or use the Wardrobe.</p>`,
        );
    } finally {
      wearing = false;
    }
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    close();
  };
  scrim.addEventListener("click", (event) => {
    const t = event.target as Element;
    const wearButton = t.closest<HTMLButtonElement>("[data-gift-wear]");
    if (wearButton) void wear(wearButton);
    else if (t.closest("[data-gift-claim]")) void claim();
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
