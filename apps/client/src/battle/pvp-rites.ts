/**
 * PvP's rites between rounds: the screen that offers them (the raid's
 * whole-screen choice, screens/raid-rites.css, with ui/choice-card.ts's
 * cards) and, for who has none to pick, the rites everyone holds.
 */
import {
  type Fighter,
  type Rite,
  RITE_BY_ID,
  RITE_RULES,
} from "../../../../packages/shared/src/index";
import { locale, t } from "../i18n";
import { LIVE_NUMBER, LIVE_SECONDS } from "../overlay";
import { riteChange } from "../rite-change";
import {
  RITE_EFFECTS,
  riteAbility,
  riteEffect,
  riteEffectLabel,
  riteIcon,
} from "../rite-icons";
import { riteName, riteText, skillName } from "../skill-words";
import { skillTile } from "../skill-tiles";
import { choiceCards } from "../ui/choice-card";
import { esc } from "../ui/components";

const figures = (rite: Rite) =>
  riteChange(rite, (value) =>
    new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(value),
  );

function riteCard(rite: Rite, wordy: boolean, key?: string) {
  const effect = riteEffect(rite);
  const ability = riteAbility(rite)!;
  const figure = figures(rite);
  return {
    data: `data-rite="${rite.id}"`,
    art: skillTile(ability.name) ?? "",
    name: riteName(rite),
    of: `${skillName(ability)} · ${riteEffectLabel(effect)}`,
    badge: `<svg viewBox="0 0 16 16" aria-hidden="true">${RITE_EFFECTS[effect].glyph}</svg>`,
    figure,
    // A whole change's figure already says all of it.
    text: wordy && !figure?.whole ? esc(riteText(rite)) : undefined,
    ribbon: rite.tier === "major" ? t("match.rite.major") : undefined,
    key,
  };
}

const chips = (ids: readonly string[] = []) =>
  ids
    .map((id) => RITE_BY_ID[id])
    .filter(Boolean)
    .map(
      (rite) =>
        `<span class="rite-chip ${rite.tier}" title="${esc(riteText(rite))}">${riteIcon(rite)}${esc(riteName(rite))}</span>`,
    )
    .join("");
const owned = (whose: string, ids: readonly string[] | undefined, more = "") =>
  ids?.length
    ? `<div class="rite-owned${more}"><em>${whose}</em>${chips(ids)}</div>`
    : "";

/** The rites offered to `me`; `result` says who took the round. `keys` are
 * those that pick a card, where there is a keyboard. */
export function riteChoiceScreen(
  me: Fighter,
  result: string,
  keys: readonly string[] = [],
) {
  const rites = (me.riteOffer ?? []).map((id) => RITE_BY_ID[id]);
  // One rite needs words beside its figure: then every card keeps room for
  // them, so that their figures stand level.
  const wordy = rites.some((rite) => !figures(rite)?.whole);
  const comeback = rites.length > RITE_RULES.choices;
  return `<div class="rites-screen is-choice" role="dialog" aria-label="${esc(t("match.rite.pick"))}"><header class="rites-head"><div class="rites-lead"><span class="rites-kicker">${result}</span><h2 class="rites-title">${esc(t("match.rite.pick"))}</h2></div><span class="raid-choice-timer" role="timer" aria-label="${esc(t("raid.rites.timer"))}">${LIVE_NUMBER}</span></header>${choiceCards(
    rites.map((rite, i) => riteCard(rite, wordy, keys[i])),
    "row",
  )}<footer class="rites-foot"><span class="rites-note">${esc(t(comeback ? "match.rite.comeback" : "match.rite.keep"))}</span>${owned(esc(t("match.rite.yours")), me.rites)}</footer></div>`;
}

/** The break's own card with nothing to pick: what everyone holds, and when
 * the next round starts. */
export function ritesHeld(
  me: Fighter,
  players: readonly Fighter[],
  roulette: boolean,
) {
  const rivals = players.filter((p) => p.id !== me.id);
  const next = players.some((p) => p.riteOffer)
    ? t("match.rite.waiting", { seconds: LIVE_SECONDS })
    : t("match.nextRound", { seconds: LIVE_SECONDS });
  return `${roulette ? `<p class="rite-intro">${esc(t("match.rite.roulette"))}</p>` : ""}${owned(esc(t("match.rite.yours")), me.rites)}${rivals
    .map((p) => owned(esc(p.name), p.rites, " rival"))
    .join("")}<p class="rite-timer">${next}</p>`;
}
