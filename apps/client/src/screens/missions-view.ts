/**
 * Daily missions (UI remodel step 4, docs/ui-remodel/PLAN.md): the hub's
 * first *sheet*, so the Lobby fighter and PLAY stay in view beside it.
 * Markup and rules only (no DOM); screens/missions.ts wires it up.
 *
 * A top line with done / six, the all-six bonus and the changes left; one
 * row per mission (difficulty, progress, coins and XP, then Paid or a change
 * button); the 7-day streak. Payouts are automatic (decision 11): "Paid" is
 * a state, never a Claim button. The countdown is the server's clock.
 */
import {
  COINS,
  DAILY_MISSION_COUNT,
  MISSION_BY_ID,
  type Economy,
} from "../../../../packages/shared/src/shop";
import {
  DAILY_GIFT_DAYS,
  giftOn,
  type DailyGiftState,
} from "../../../../packages/shared/src/daily-gifts";
import type { PartyProgress } from "../../../../packages/shared/src/party-wins";
import { CHARACTERS } from "@arena/shared";
import { giftLabel, tomorrowGift } from "../daily-gift";
import { missionFeatExamples, missionHelp } from "../mission-help";
import { locale, t, translated } from "../i18n";
import { menuIcon } from "../menu-icons";
import { partyCard } from "../party/party-card";
import { picksCountdown } from "../shop-ui";
import { retryButton } from "../ui/retry-button";
import {
  bar,
  emptyState,
  esc,
  iconButton,
  panelHead,
  price,
  tag,
} from "../ui/components";

/** Days in a streak that pay the streak bonus. */
export const STREAK_DAYS = 7;
/** XP each finished mission adds (the server's mission XP). */
export const MISSION_XP = 50;

/**
 * A mission's title in the player's language, by its id. The server words
 * it; a title this build doesn't know (an older day's wording) stays the
 * server's own. English is always the server's.
 */
export function missionText(m: { id: string; text: string }) {
  return locale() !== "en" && MISSION_BY_ID[m.id]?.text === m.text
    ? translated(`progress.mission.${m.id}`, m.text)
    : m.text;
}
/** How to complete a mission (mission-help.ts), in the player's language. */
export function missionGuide(id: string) {
  const english = missionHelp(id);
  if (locale() === "en") return english;
  const mission = MISSION_BY_ID[id];
  if (!mission) return t("progress.missionHelp.unknown");
  const names = mission.champions?.map((c) => CHARACTERS[c].name);
  const champions = names?.length
    ? names.reduce((a, b) => t("progress.missionHelp.or", { a, b }))
    : undefined;
  if (mission.metric === "wins-with" && !champions) return english;
  const key =
    mission.metric === "raid-clear" && champions
      ? "progress.missionHelp.raid-clear.as"
      : `progress.missionHelp.${mission.metric}`;
  return translated(key, english, champions ? { champions } : undefined);
}

export interface MissionsData {
  economy: Economy | null;
  /** Why missions couldn't load (shown instead of the list). */
  problem?: string;
  /** Not loaded yet. */
  loading?: boolean;
  /** Where this account is in the daily gift's calendar (once loaded). */
  gift?: DailyGiftState | null;
  /** Wins beside friends (once loaded; none on a server without them). */
  party?: PartyProgress | null;
}
export interface MissionsView {
  /** The mission whose "how to complete" is open (its slot), if any. */
  help: number | null;
  /** What wins with friends give is open (party-card.ts). */
  party: boolean;
  /** A change on its way (its slot): every change button waits. */
  busy: number | null;
  /** The last change's answer ("Fresh mission ready!" or the server's reason). */
  status: string;
}
export const missionsView = (): MissionsView => ({
  help: null,
  party: false,
  busy: null,
  status: "",
});

/** Older databases keep their one-change limit until migration 023 is applied. */
export function changesLeft(e: Economy) {
  return Math.max(
    0,
    (e.rerollLimit ?? 1) - (e.rerollsUsed ?? (e.rerolled ? 1 : 0)),
  );
}
/**
 * Days lit on the streak track. The streak counts today once every mission
 * is done; until then it runs to yesterday, and a finished week starts the
 * track again.
 */
export function streakLit(e: Economy) {
  const all = e.missions.length > 0 && e.missions.every((m) => m.done);
  return all
    ? e.streak % STREAK_DAYS || (e.streak > 0 ? STREAK_DAYS : 0)
    : e.streak % STREAK_DAYS;
}

function missionRow(
  m: Economy["missions"][number],
  e: Economy,
  view: MissionsView,
) {
  const together = MISSION_BY_ID[m.id]?.solo === false;
  const text = missionText(m);
  const n = Math.min(m.progress, m.target);
  const open = view.help === m.slot;
  const left = changesLeft(e);
  const side = m.done
    ? `<span class="missions-paid">${menuIcon("check")}<span>${t("progress.missions.paid")}</span></span>`
    : left > 0
      ? iconButton(
          "shuffle",
          together
            ? t("progress.missions.swap", { mission: text })
            : t("progress.missions.change", { mission: text }),
          {
            class: "missions-change",
            "data-mission-change": m.slot,
            disabled: view.busy !== null,
            "aria-busy": view.busy === m.slot ? "true" : undefined,
          },
        )
      : "<span></span>";
  const examples = missionFeatExamples(m.id);
  // Always in the markup (hidden when closed), so opening it changes one
  // attribute and the row's button keeps focus.
  const guide = `<div class="missions-guide" id="mission-guide-${m.slot}" role="region" aria-label="${esc(t("progress.missions.howTo", { mission: text }))}"${open ? "" : " hidden"}><p>${esc(missionGuide(m.id))}</p>${examples.length ? `<ul>${examples.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>` : ""}<p class="ui-note">${t("progress.missions.saveNote")}</p></div>`;
  return `<li class="missions-row${m.done ? " is-done" : ""}" data-tier="${m.tier}" data-mission-slot="${m.slot}"><button type="button" class="missions-main" data-mission-help="${m.slot}" aria-expanded="${open}" aria-controls="mission-guide-${m.slot}" aria-label="${esc(t("progress.missions.rowLabel", { mission: text, n, target: m.target }))}"><span class="missions-top"><b>${esc(text)}</b><span class="ui-num">${n}/${m.target}</span></span>${bar(n, m.target, { label: t("progress.missions.progress", { mission: text }), color: m.done ? "var(--ui-ok)" : "var(--tier)" })}<span class="missions-pay"><span class="missions-diff">${t(`progress.missions.tier.${m.tier}`)}</span>${price(m.coins)}<span>+${MISSION_XP} XP</span>${together ? tag(t("progress.missions.withOthers")) : ""}</span></button>${side}${guide}</li>`;
}

function streak(e: Economy) {
  const lit = streakLit(e);
  const days = Array.from(
    { length: STREAK_DAYS },
    (_, i) =>
      `<i class="${i < lit ? "is-on" : ""}${i === STREAK_DAYS - 1 ? " is-pay" : ""}">${i === STREAK_DAYS - 1 ? `+${COINS.streakBonus}` : ""}</i>`,
  ).join("");
  return `<div class="missions-streak-row"><span class="missions-streak-text"><b>${t("progress.missions.streak")}</b> · ${t(e.streak === 1 ? "progress.missions.streakDays.one" : "progress.missions.streakDays.other", { n: e.streak })}</span><span class="missions-streak-days" role="img" aria-label="${t("progress.missions.streakLabel", { lit, days: STREAK_DAYS, bonus: COINS.streakBonus })}">${days}</span></div>`;
}

function list(e: Economy, view: MissionsView) {
  const total = e.missions.length;
  const done = e.missions.filter((m) => m.done).length;
  const all = total > 0 && done === total;
  const left = changesLeft(e);
  const limit = e.rerollLimit ?? 1;
  const together = e.missions.some((m) => MISSION_BY_ID[m.id]?.solo === false);
  const summary = `<div class="missions-sum"><span>${t(all ? "progress.missions.sumAll" : "progress.missions.sum", { count: `<b class="ui-num">${done}/${total}</b>`, total, price: price(COINS.allMissionsBonus) })}</span><span class="ui-note">${t(left === 1 ? "progress.missions.changesLeft.one" : "progress.missions.changesLeft.other", { n: left })}</span></div>`;
  const rows = `<ul class="missions-list">${e.missions.map((m) => missionRow(m, e, view)).join("")}</ul>`;
  const caps = t("progress.missions.caps", {
    raids: Math.min(e.today.raidClears, COINS.raidClearsPaidPerDay),
    raidCap: COINS.raidClearsPaidPerDay,
    pvp: Math.min(e.today.pvpMatches, COINS.pvpMatchesPaidPerDay),
    pvpCap: COINS.pvpMatchesPaidPerDay,
    win: COINS.quickBotWin,
    cap: COINS.quickBotPerDay,
  });
  const pay = t(
    all ? "progress.missions.payAllDone" : "progress.missions.pay",
    {
      total,
      days: STREAK_DAYS,
      bonus: COINS.streakBonus,
    },
  );
  const changes = t(
    limit === 1
      ? "progress.missions.changes.one"
      : "progress.missions.changes.other",
    { n: limit },
  );
  const hint = t(
    together ? "progress.missions.together" : "progress.missions.tapHint",
  );
  const notes = `<p class="ui-note">${pay}</p><p class="ui-note">${changes} ${hint}</p><p class="ui-note">${caps}</p>`;
  return `${summary}${rows}${streak(e)}<p class="ui-note missions-status" role="status">${esc(view.status)}</p>${notes}`;
}

/**
 * The daily gift, on top of Missions (owner, 28 Nov 2026: it left the
 * gear's menu): the day of seven, today's gift with Claim, or what tomorrow
 * brings once it is taken. Its seven days as a track; Claim and Calendar
 * open the whole calendar (daily-gift.ts), Claim taking it as it opens.
 */
export function giftCard(s: DailyGiftState) {
  const today = giftOn(s.day, s);
  const days = Array.from({ length: DAILY_GIFT_DAYS }, (_, i) => {
    const day = i + 1;
    const taken = day < s.day || (day === s.day && s.claimed);
    return `<li class="${taken ? "is-taken" : ""}${day === s.day ? " is-today" : ""}"></li>`;
  }).join("");
  const line = s.claimed
    ? `<b>${t("progress.gift.taken", { gift: esc(giftLabel(today)) })}</b><small>${t("progress.gift.tomorrow", { gift: esc(giftLabel(tomorrowGift(s))) })}</small>`
    : `<b>${t("progress.gift.today", { gift: esc(giftLabel(today)) })}</b><small>${t("progress.gift.comeBack")}</small>`;
  const action = s.claimed
    ? `<button type="button" class="ui-btn missions-gift-open" data-gift-open>${menuIcon("star")}<span>${t("progress.gift.calendar")}</span></button>`
    : `<button type="button" class="ui-btn is-primary missions-gift-open" data-gift-open>${menuIcon("check")}<span>${t("progress.gift.claim")}</span></button>`;
  return `<section class="missions-gift${s.claimed ? " is-taken" : " is-waiting"}" aria-label="${t("progress.gift.label")}"><div class="missions-gift-text"><span class="ui-kicker">${t("progress.gift.kicker", { day: s.day, days: DAILY_GIFT_DAYS })}</span>${line}</div><ol class="missions-gift-days" aria-hidden="true">${days}</ol>${action}</section>`;
}

export function missionsMarkup(view: MissionsView, d: MissionsData) {
  const e = d.economy;
  const body = e
    ? e.missions.length
      ? list(e, view)
      : emptyState(
          t("progress.missions.empty.title"),
          t("progress.missions.empty.text"),
        )
    : d.loading
      ? emptyState(
          t("progress.missions.loading.title"),
          t("progress.missions.loading.text"),
        )
      : emptyState(
          d.problem
            ? t("progress.missions.problem.title")
            : t("progress.missions.guest.title"),
          d.problem ||
            t("progress.missions.guest.text", { n: DAILY_MISSION_COUNT }),
          d.problem ? retryButton("data-missions-retry") : "",
        );
  const gift = d.gift ? giftCard(d.gift) : "";
  const party = d.party ? partyCard(d.party, view.party) : "";
  const title = t("progress.missions.title");
  return `<section class="ui-panel ui-sheet missions-sheet" role="dialog" aria-label="${title}">${panelHead(title, t("progress.missions.kicker", { time: picksCountdown() }))}<div class="ui-panel-body missions-body" data-missions-region="body">${gift}${party}${body}</div></section>`;
}
