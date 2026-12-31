/**
 * The end of a match between fighters (1v1, a bot, 2v2, free-for-all,
 * Roulette, the arcade): gathers what is known of it for the results screen,
 * and does what a finished match sets off.
 */
import type { Fighter, Snapshot } from "../../../../packages/shared/src/index";
import { friendIds, masteryCounts, myId } from "../app/app-state";
import { recordBotOutcome } from "../bot-ladder";
import { masteryMatches } from "../fighter-selection";
import { goneAtTheEnd } from "../results/end/left-early";
import { pvpEnd } from "../results/end/pvp-end";
import { bindEndActions } from "../results/screen/end-actions";
import { showResults } from "../results/screen/results-screen";
import { storyNoteFor } from "../story/intro/my-moment";
import { t } from "../i18n";
import { seatTeam } from "../room/pick-room-data";
import type { BattleHudDeps as Deps } from "../main";
import { resultSerial } from "./battle-state";

// main.ts's part, bound once with the overlays (match-overlays.ts).
let deps: Deps;
export function bindMatchEnd(d: Deps) {
  deps = d;
  bindEndActions(d);
}

const matchKey = (s: Snapshot) => s.matchId ?? `${s.code}:${s.time}`;
function outcome(s: Snapshot, me: Fighter): "win" | "loss" | "draw" {
  const teams = s.mode === "teams",
    decided = teams ? s.winnerTeam != null : !!s.winner;
  if (!decided) return "draw";
  return (teams ? s.winnerTeam === seatTeam(s, me) : s.winner === me.id)
    ? "win"
    : "loss";
}
/** Getting started's first step, and your losses in a row against bots. */
function noteBotMatch(s: Snapshot, me: Fighter) {
  if (!s.vsBot) return;
  deps.guide.mark("bot");
  return recordBotOutcome(matchKey(s), outcome(s, me));
}
/** Your matches with this fighter, once your records have this one. */
function masteryNow(s: Snapshot, me: Fighter) {
  const record = s.matchId ? deps.matchRecords.get(s.matchId) : undefined,
    counted =
      record?.status === "done" &&
      record.reply.confirmed &&
      masteryCounts === s.matchId;
  return counted && !s.arcade ? masteryMatches(me.character) : undefined;
}

export function renderMatchEnd(overlay: HTMLElement, s: Snapshot, me: Fighter) {
  const key = `${s.code}:${resultSerial}`,
    botLosses = noteBotMatch(s, me);
  deps.chaseMatchXp();
  showResults(
    overlay,
    pvpEnd({
      state: s,
      myId,
      journey: deps.accountsUI().economy?.journey,
      record: s.matchId ? deps.matchRecords.get(s.matchId) : undefined,
      friendIds,
      masteryMatches: masteryNow(s, me),
      coins: deps.matchCoins(),
      gift: deps.giftNote() || undefined,
      story: storyNoteFor(key) ? t("storyintro.results") : undefined,
      botLosses,
      gone: goneAtTheEnd(s, key),
    }),
    { key, state: s, myId },
  );
  deps.revealWon(me.character);
}
