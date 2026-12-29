/**
 * The weekly challenge's tab on the Spire's page (screens/spire-view.ts):
 * the rule, its five floors with what each pays, the weeks you finished and
 * the difficulty. Markup only; which week it is comes from the calendar
 * (spireWeekly), what you cleared from the server.
 */
import {
  SPIRE_FLOORS,
  SPIRE_SEATS,
  SPIRE_ZONES,
} from "../../../../../packages/shared/src/spire";
import type { SpireSetDifficulty } from "../../../../../packages/shared/src/spire-floor-set";
import {
  SPIRE_WEEKLY_HARD_FROM,
  SPIRE_WEEKLY_REWARDS,
  nextWeeklyPrize,
  spireWeekly,
  type SpireWeekly,
  type SpireWeeklyProgress,
} from "../../../../../packages/shared/src/spire-weekly";
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import {
  spireStanding,
  type SpireData,
  type SpireView,
} from "../../screens/spire-model";
import { spireFloorName, spireZoneName } from "../../spire-words";
import { titleColorOf } from "../../title-colors";
import { titleTag } from "../../title-tag";
import { esc, price, segmented, shardPrice, tag } from "../../ui/components";
import { weeklyLevelName, weeklyRuleLine, weeklyRuleName } from "./words";

const counted = (
  key: "weekly.weeksDone" | "weekly.next" | "weekly.hard.weeks",
  n: number,
) => t(`${key}.${n === 1 ? "one" : "other"}`, { n });

export interface WeeklyModel {
  weekly: SpireWeekly;
  /** Places cleared this week, by the server's word. */
  places: ReadonlySet<number>;
  progress?: SpireWeeklyProgress;
  level: SpireSetDifficulty;
  hardOpen: boolean;
}
export function weeklyModel(
  view: Pick<SpireView, "weeklyLevel">,
  d: Pick<SpireData, "spire">,
  weekly = spireWeekly(),
): WeeklyModel {
  const progress = d.spire?.weekly,
    hardOpen = spireStanding(d).highest >= SPIRE_WEEKLY_HARD_FROM;
  return {
    weekly,
    // A copy from last week (the page open over Monday) says nothing of this one.
    places: new Set(progress?.week === weekly.week ? progress.places : []),
    progress,
    level: hardOpen ? (view.weeklyLevel ?? "normal") : "normal",
    hardOpen,
  };
}

function floors({ weekly, places }: WeeklyModel) {
  const next = weekly.floors.findIndex((_, i) => !places.has(i + 1));
  const items = weekly.floors.map((n, i) => {
    const floor = SPIRE_FLOORS[n],
      place = i + 1,
      done = places.has(place),
      pays = SPIRE_WEEKLY_REWARDS.find((r) => r.place === place);
    const label = t("weekly.placeLabel", {
      place,
      of: weekly.floors.length,
      name: spireFloorName(floor, SPIRE_ZONES[floor.zone]),
      state: done
        ? t("spire.state.cleared")
        : floor.kind === "elite"
          ? t("weekly.captain")
          : t("weekly.place", { place }),
    });
    const prize = pays
      ? `<span class="wk-pays">${price(pays.coins)}${pays.shards ? shardPrice(pays.shards) : ""}</span>`
      : "";
    return `<li class="wk-floor is-${done ? "done" : i === next ? "next" : "ahead"} is-${floor.kind}" aria-label="${esc(label)}"><span class="wk-node" aria-hidden="true">${done ? menuIcon("check") : place}</span><small class="wk-caption" aria-hidden="true">${floor.kind === "elite" ? t("weekly.captain") : "&nbsp;"}</small>${prize}</li>`;
  });
  return `<ol class="wk-floors">${items.join("")}</ol>`;
}
/** What playing more weeks gives, beside the rule: in sight on every phone. */
function goal({ progress }: WeeklyModel) {
  const done = progress?.weeks ?? 0,
    prize = nextWeeklyPrize(done);
  return prize
    ? `<p class="wk-goal">${prize.kind === "title" ? titleTag(prize.item, titleColorOf(prize.item)) : ""}<span>${counted("weekly.next", prize.weeks - done)}</span></p>`
    : "";
}
/** Weeks finished, and how far the next few of them have got. */
function weeks({ progress }: WeeklyModel) {
  const done = progress?.weeks ?? 0,
    prize = nextWeeklyPrize(done),
    hard = progress?.hardWeeks ?? 0;
  const bar = prize
    ? `<progress max="${prize.weeks}" value="${done}" aria-label="${esc(t("weekly.weeks"))}"></progress>`
    : "";
  return `<section class="wk-weeks"><b class="wk-count">${counted("weekly.weeksDone", done)}${hard ? ` · ${counted("weekly.hard.weeks", hard)}` : ""}</b>${bar}</section>`;
}
function level({ level: picked, hardOpen, progress, weekly }: WeeklyModel) {
  const beaten = progress?.week === weekly.week && progress.hard;
  const levels = segmented(
    (["normal", "hard"] as const).map((id) => ({
      id,
      label: weeklyLevelName(id),
      selected: id === picked,
      attrs: id === "hard" && !hardOpen ? { disabled: true } : {},
    })),
    t("weekly.level"),
    "weekly-level",
  );
  const note = hardOpen
    ? t("weekly.hard.how")
    : t("weekly.hard.locked", { floor: SPIRE_WEEKLY_HARD_FROM });
  return `<section class="wk-level">${levels}<small class="ui-note">${esc(note)}</small>${beaten ? tag(t("weekly.hard.done"), "ok") : ""}</section>`;
}
export function weeklyTab(m: WeeklyModel) {
  const { rule, zone, floors: list } = m.weekly;
  const all = list.every((_, i) => m.places.has(i + 1));
  return `<section class="wk-rule" data-weekly-rule="${rule}"><span class="ui-kicker">${t("weekly.kicker")} · ${t("weekly.every")}</span><h3 class="wk-name">${esc(weeklyRuleName(rule))}</h3>${goal(m)}<p class="wk-line">${esc(weeklyRuleLine(rule))}</p></section><section class="wk-run"><p class="wk-run-head"><b>${esc(t("weekly.floors", { zone: spireZoneName(SPIRE_ZONES[zone]) }))}</b><small class="ui-note">${t(all ? "weekly.allDone" : "weekly.once")}</small></p>${floors(m)}</section>${level(m)}${weeks(m)}`;
}

/** The footer's line and button for this tab. */
export function weeklyStart(play: "solo" | "party", size: number) {
  const seats = SPIRE_SEATS;
  return {
    note:
      play === "solo"
        ? t("weekly.note.solo")
        : size > 1
          ? t("weekly.note.seats", { size, seats })
          : t("weekly.note.room", { seats }),
    button: t(play === "solo" ? "weekly.start.solo" : "weekly.start.party"),
  };
}
