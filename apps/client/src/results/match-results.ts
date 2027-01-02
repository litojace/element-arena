import {
  matchReportReplySchema,
  progressSchema,
  type Rating,
} from "../../../../packages/shared/src/accounts";
import type {
  CharacterId,
  Snapshot,
} from "../../../../packages/shared/src/index";
import type { RaidSlot } from "../../../../packages/shared/src/raid";
import { xpAward } from "./end/xp-award";
import {
  myId,
  setFriendIds,
  setMasteryCounts,
  setScreen,
  state,
} from "../app/app-state";
import { renderBattle } from "../battle/battle-hud";
import { nextResultSerial, resultSerial } from "../battle/battle-state";
import { setMastery } from "../fighter-selection";
import { t } from "../i18n";
import type { RecordState } from "./end/match-record";
import { problemLine } from "../net/api-problem";
import { rankChip, rankChipKey, rankNews } from "../rank-chip";
import { showRewardReveal } from "../reward-reveal";
import type { MatchResultsDeps as Deps } from "../main";
import { wonReveal } from "./won-cosmetics";

/*
 * A match's results (docs/code-health-plan.md, step C6): the coins it paid
 * (markMatchStart, matchCoins) and the cosmetics it handed over (revealWon);
 * your records, mastery and rating, read from the server once a match is
 * counted (loadMastery, matchRecords); the XP a result waits for
 * (chaseMatchXp); and the match report sent once each (reportMatch). Moved
 * out of main.ts as they were. What they use of main.ts is handed over once
 * by main.ts (bindMatchResults), under the names they always used;
 * accountsUI, lobby and rosterScreen, which main.ts sets later and again,
 * are read through getters.
 */

// main.ts's part, bound once by bindMatchResults.
let toast!: Deps["toast"],
  request!: Deps["request"],
  syncLobby!: Deps["syncLobby"],
  renderMenu!: Deps["renderMenu"],
  syncFlair!: Deps["syncFlair"],
  accountsUI!: Deps["accountsUI"],
  lobby!: Deps["lobby"],
  rosterScreen!: Deps["rosterScreen"];
export function bindMatchResults(deps: Deps) {
  ({
    toast,
    request,
    syncLobby,
    renderMenu,
    syncFlair,
    accountsUI,
    lobby,
    rosterScreen,
  } = deps);
}

/**
 * Your coins as a match began, to show what it paid on the result sheet
 * (results/end/earned.ts): the balance moves once the server has saved the
 * match, its missions and any level it reached.
 */
let coinsAtStart: { key: string; balance: number } | undefined;
let resultShowing = false;
/**
 * Cosmetics a result reached (a level milestone, a season tier's piece)
 * are handed over on the reward reveal, once per result (won-cosmetics.ts,
 * reward-reveal.ts): the key of the result already shown.
 */
let revealedFor = "";
export function revealWon(champion: CharacterId) {
  if (!state?.matchId || state.arcade || !accountsUI().account) return;
  const key = `${state.code}:${resultSerial}`;
  if (revealedFor === key) return;
  const journey = accountsUI().economy?.journey;
  const award = xpAward(journey, `match:${state.matchId}`);
  // The XP isn't saved yet: a later drawing of the sheet tries again.
  if (!journey || !award) return;
  revealedFor = key;
  const items = wonReveal(journey, award);
  // Let the result sheet land first, as after a raid clear.
  if (items.length)
    setTimeout(
      () =>
        void showRewardReveal(items, champion, document.body, (r) =>
          accountsUI().wearLook(r.slot as RaidSlot, r.id),
        ),
      1800,
    );
}
export function markMatchStart() {
  if (!state || !myId) return;
  const finished = state.phase === "finished";
  if (finished && !resultShowing) nextResultSerial();
  resultShowing = finished;
  // Once per match, while it is being played (a rematch is a new one).
  const balance = accountsUI().economy?.balance,
    key = `${state.code}:${resultSerial}`;
  if (
    !finished &&
    state.phase !== "lobby" &&
    balance !== undefined &&
    coinsAtStart?.key !== key
  )
    coinsAtStart = { key, balance };
}
/** Coins the match just finished in this room has paid (undefined: not known). */
export function matchCoins() {
  const balance = accountsUI().economy?.balance;
  if (
    !state ||
    balance === undefined ||
    coinsAtStart?.key !== `${state.code}:${resultSerial - 1}`
  )
    return undefined;
  return Math.max(0, balance - coinsAtStart.balance);
}
/** Fighter mastery badges on the roster: matches you've played with each. */
let masteryFor = "";
/** Matches this account has finished and won (undefined until they load). */
// Live binding: written only here (match-results.ts); main.ts reads it live.
export let matchRecord: { matches: number; wins: number } | undefined;
/**
 * Your rating and rank, for the Lobby's rank chip (rank-chip.ts): from your
 * records, then from each match's report.
 */
// Live binding: written only here (match-results.ts); main.ts reads it live.
export let myRating: Rating | undefined;
/**
 * The match your records were last read for; masteryCounts (app-state.ts)
 * is the one they now count (the result's mastery tile shows the count
 * with that match in it).
 */
let masteryWaits: string | undefined;
export function loadMastery(force = false) {
  const id = accountsUI()?.account?.id ?? "";
  if (!id) {
    if (masteryFor) setMastery({});
    masteryFor = "";
    matchRecord = undefined;
    myRating = undefined;
    return;
  }
  if (id === masteryFor && !force) return;
  // First load for this account: mention any waiting friend requests.
  if (id !== masteryFor) matchRecord = undefined;
  if (id !== masteryFor) myRating = undefined;
  if (id !== masteryFor)
    void accountsUI()
      .checkFriendRequests()
      .then((list) => {
        if (list) setFriendIds(new Set(list.friends.map((f) => f.id)));
      });
  masteryFor = id;
  const waited = masteryWaits;
  void accountsUI()
    .api("/api/progress")
    .then((value) => {
      const progress = progressSchema.parse(value);
      setMastery(progress.fighters);
      if (waited) setMasteryCounts(waited);
      // A new player's short first matches (INTRO_ROUNDS): the Lobby says so.
      const rankMoved =
        rankChipKey(rankChip(progress.rating, false)) !==
        rankChipKey(rankChip(myRating, false));
      myRating = progress.rating;
      if (matchRecord?.matches !== progress.matches || rankMoved) {
        matchRecord = { matches: progress.matches, wins: progress.wins };
        syncLobby(!!lobby());
      }
      rosterScreen()?.refresh();
      const me = state?.players.find((p) => p.id === myId);
      if (me && state?.phase === "lobby") syncFlair(me);
      if (!state || state.phase === "lobby") {
        setScreen("");
        renderMenu();
      } else if (state.phase === "finished") renderBattle();
    })
    .catch(() => {
      // Records not set up yet (migration 004): no badges.
    });
}
/** Records for finished matches, by match id (reported once each). */
export const matchRecords = new Map<string, RecordState>();
/**
 * Save a finished match to your records. A match counts once every player's
 * game has saved it, so if ours was first, check again shortly.
 */
/**
 * Ask the server that ran the match to file it. Over the game connection
 * first: during a deploy it stays with that server until the results are
 * left, while HTTP already reaches the new one, which never saw the match
 * ("Couldn't save this match to your records", 25 Nov 2026). HTTP is the
 * fallback (not connected, or a server without the event).
 */
/**
 * The result's XP, asked for again while it says "Updating your XP…" after
 * the server saved the match. Its only word was one "economy-changed", and
 * a game that wasn't connected at that moment (an iPhone back from the
 * background on a new connection) never heard it: the line stayed for good
 * (owner, 10 Dec 2026). Asked a few times, further apart, then left.
 */
const XP_CHASE_MS = [1500, 4000, 8000, 15000, 30000];
let xpChase: { match: string; tries: number } | undefined;
function xpWaiting(s: Snapshot | undefined, match: string) {
  const journey = accountsUI().economy?.journey;
  return (
    !!s &&
    !!accountsUI().account &&
    !!journey &&
    s.phase === "finished" &&
    s.matchId === match &&
    s.activityStatus === "saved" &&
    (s.activityEligible?.includes(myId) ?? true) &&
    !xpAward(journey, `match:${match}`)
  );
}
export function chaseMatchXp() {
  const match = state?.matchId;
  if (!match || xpChase?.match === match || !xpWaiting(state, match)) return;
  const chase = { match, tries: 0 };
  xpChase = chase;
  const next = () => {
    const wait = XP_CHASE_MS[chase.tries++];
    if (wait === undefined) return;
    setTimeout(() => {
      if (xpChase !== chase || !xpWaiting(state, match)) return;
      void accountsUI().loadEconomy().finally(next);
    }, wait);
  };
  next();
}
async function sendMatchReport(matchId: string): Promise<unknown> {
  const reply = await request("match-report", { matchId }, true);
  if (reply.ok && reply.report !== undefined) return reply.report;
  return accountsUI().api("/api/matches/report", { matchId });
}
/** That match's results are on the screen. */
const onResultsOf = (matchId: string) =>
  state?.phase === "finished" && state.matchId === matchId;
export async function reportMatch(matchId: string, attempt = 0) {
  if (!accountsUI().account) return;
  if (attempt === 0) {
    if (matchRecords.has(matchId)) return;
    matchRecords.set(matchId, { status: "pending" });
  }
  try {
    const reply = matchReportReplySchema.parse(await sendMatchReport(matchId));
    const before = matchRecords.get(matchId);
    const seen =
      before?.status === "done" ? before.reply.achievements : ([] as string[]);
    matchRecords.set(matchId, { status: "done", reply });
    if (
      reply.confirmed &&
      !(before?.status === "done" && before.reply.confirmed)
    ) {
      // Your records now have this match: the result's mastery tile shows
      // once they are read again (results/end/pvp-end.ts).
      masteryWaits = matchId;
      loadMastery(true);
    }
    // On its results, a medal says each of these (results/end/moments.ts).
    const news = (line: string, kind?: "ok") => {
      if (!onResultsOf(matchId)) toast(line, kind);
    };
    for (const name of reply.achievements)
      if (!seen.includes(name)) news(t("hub.achievement", { name }), "ok");
    // Rank up: say so once, when the rating change first arrives.
    const rating = reply.rating;
    const wasRated =
      before?.status === "done" && before.reply.rating?.before !== undefined;
    if (rating) myRating = rating;
    const ranked =
      rating?.before !== undefined && !wasRated ? rankNews(rating) : "";
    if (ranked) news(ranked);
    if (!reply.confirmed && attempt < 3)
      setTimeout(
        () => {
          if (state?.matchId === matchId)
            void reportMatch(matchId, attempt + 1);
        },
        3000 + attempt * 3000,
      );
  } catch (error) {
    // A later check (has the other player filed it too?) that failed: the
    // match is saved, so keep what the first report said. After a deploy the
    // server that ran it may be gone, and the new one never saw it.
    if (attempt > 0 && matchRecords.get(matchId)?.status === "done") return;
    matchRecords.set(matchId, {
      status: "unavailable",
      message: problemLine(
        error,
        "reporting a match",
        t("misc.records.failed"),
      ),
    });
  }
  if (state?.phase === "finished") renderBattle();
}
