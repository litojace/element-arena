/**
 * The end of a match between fighters: 1v1, a bot, 2v2, free-for-all,
 * Roulette and the weekly arcade.
 */
import {
  CHARACTERS,
  INTRO_ROUNDS,
  RULES,
  type Fighter,
  type Snapshot,
} from "@arena/shared";
import type {
  MatchReportReply,
  Rating,
} from "../../../../../packages/shared/src/accounts";
import type { Journey } from "../../../../../packages/shared/src/journey";
import { easierBot, LOSS_STREAK_HINT } from "../../bot-ladder";
import { arcadeName } from "../../cosmetic-names";
import { arenaName } from "../../court-names";
import { t, type MessageKey } from "../../i18n";
import { serverText } from "../../i18n/server-text";
import type { RecordState } from "./match-record";
import { seatTeam } from "../../room/pick-room-data";
import { podiumCast, sideCast, standings } from "./cast";
import { earned } from "./earned";
import { meIn } from "./party";
import { placementNote } from "./progress";
import { foremost } from "./status";
import { count } from "./words";
import { matchTable } from "./match-table";
import type { EndButton, EndView, ModeToken, Mood, Note, Status } from "./view";

export interface PvpFacts {
  state: Snapshot;
  myId: string;
  journey?: Journey;
  /** The match in your records: being saved, saved, or not. */
  record?: RecordState;
  friendIds: ReadonlySet<string>;
  /** Your matches with this fighter, once your records have this one. */
  masteryMatches?: number;
  coins?: number;
  /** The daily gift, in a line. */
  gift?: string;
  /** Word of the story mode, on one match's results only (story/intro/). */
  story?: string;
  /** Losses in a row against bots, this one counted. */
  botLosses?: number;
  /** Who was gone as the match ended (left-early.ts). */
  gone: ReadonlySet<string>;
}

const teamName = (team: number) =>
  t(team === 1 ? "hub.room.team.red" : "hub.room.team.blue");

/** Which kind of match it was, by its first true test. */
const KINDS: {
  is: (s: Snapshot) => boolean;
  token: ModeToken;
  word: MessageKey;
}[] = [
  {
    is: (s) => s.mode === "ffa" && !!s.mutators?.includes("random"),
    token: "roulette",
    word: "hub.modes.roulette",
  },
  { is: (s) => s.mode === "ffa", token: "ffa", word: "hub.mode.ffa" },
  { is: (s) => s.mode === "teams", token: "teams", word: "hub.mode.teams" },
  { is: (s) => !!s.vsBot, token: "bots", word: "match.mode.bot" },
  { is: () => true, token: "duel", word: "hub.mode.duel" },
];
/** The mode's own color and name, and where it was played. */
export function pvpMode(s: Snapshot): EndView["mode"] {
  const { token, word } = KINDS.find((k) => k.is(s))!;
  return {
    token,
    word: t(word),
    place: s.arcade ? arcadeName(s.arcade.id) : arenaName(s.arena),
  };
}

/** A duel's or a 2v2's score as `p`'s side reads it: "3 – 1 against Kai". */
export function scoreLine(s: Snapshot, p: Fighter) {
  const mine = seatTeam(s, p),
    rival = s.players.find((o) => seatTeam(s, o) !== mine),
    teams = s.mode === "teams";
  const [a, b] = teams
    ? [s.teamScores?.[mine] ?? 0, s.teamScores?.[1 - mine] ?? 0]
    : [s.scores[p.id] ?? 0, rival ? (s.scores[rival.id] ?? 0) : 0];
  return t("results.end.score", {
    a,
    b,
    name: teams
      ? teamName(1 - mine)
      : (rival?.name ?? t("match.result.opponent")),
  });
}

/** How it ended for you, and the two lines that say so. */
function outcome(
  f: PvpFacts,
  me: Fighter,
): Pick<EndView, "mood" | "title" | "line"> {
  const { state: s } = f,
    rivals = s.players.filter((p) => seatTeam(s, p) !== seatTeam(s, me)),
    left = rivals.length > 0 && rivals.every((p) => f.gone.has(p.id)),
    leftLine = left
      ? rivals.length === 1
        ? t("results.end.left", { name: rivals[0].name })
        : t("results.end.leftAll")
      : "";
  if (s.mode === "ffa") {
    const order = standings(s),
      place = order.indexOf(me) + 1,
      first = order[0],
      n = s.scores[first.id] ?? 0;
    return {
      mood: place === 1 ? "win" : "fine",
      title: t(`results.end.place.${place}` as MessageKey),
      line:
        leftLine ||
        (place === 1
          ? count("results.end.ffa.you", n)
          : count("results.end.ffa.winner", n, { name: first.name })),
    };
  }
  const won =
    s.mode === "teams" ? s.winnerTeam === seatTeam(s, me) : s.winner === me.id;
  return {
    mood: won ? "win" : "loss",
    title: t(won ? "results.end.win" : "results.end.loss"),
    line: leftLine || scoreLine(s, me),
  };
}

/** Three losses to a bot in a row: a way to practice, or an easier one. */
function coach(f: PvpFacts, me: Fighter, mood: Mood): Note | undefined {
  const { vsBot, arcade } = f.state,
    losses = f.botLosses ?? 0;
  if (mood !== "loss" || !vsBot || arcade || losses < LOSS_STREAK_HINT) return;
  const easier = easierBot(vsBot);
  return {
    text: `${t("match.coach.streak", { n: losses })} ${t(easier ? "match.coach.easier" : "match.coach.practice")}`,
    offers: [
      {
        id: "coach-practice",
        icon: "target",
        label: t("match.coach.practiceButton", {
          fighter: CHARACTERS[me.character].name,
        }),
      },
      ...(easier
        ? [
            {
              id: "coach-easier",
              icon: "bot" as const,
              label: t("match.coach.tryLevel", {
                level: t(`hub.ai.${easier}`),
              }),
              value: easier,
            },
          ]
        : []),
    ],
  };
}
/** The next rank, the first one while placing, or the top one. */
function rankAhead(r: Rating | undefined): Note | undefined {
  if (r?.before === undefined) return;
  if (r.placementLeft) return { text: placementNote(r.placementLeft) };
  if (!r.next) return { text: t("results.rank.top") };
  return {
    text: count("results.end.rankIn", r.next.at - r.rating, {
      next: r.next.name,
    }),
  };
}
/** In a free-for-all: how far the one ahead of you was. */
function placeAhead(s: Snapshot, me: Fighter): Note | undefined {
  if (s.mode !== "ffa") return;
  const order = standings(s),
    ahead = order[order.indexOf(me) - 1],
    by = ahead ? (s.scores[ahead.id] ?? 0) - (s.scores[me.id] ?? 0) : 0;
  return by > 0
    ? { text: count("results.end.behind", by, { name: ahead.name }) }
    : undefined;
}

/** Your record against each opponent, and with each partner. */
const recordLines = (reply: MatchReportReply) =>
  reply.records.map((r) =>
    !r.wins && !r.losses && r.together
      ? count("results.records.together", r.together, { name: r.name })
      : t("results.records.vs", {
          name: r.name,
          score: `${r.wins}–${r.losses}`,
        }),
  );
function recordStatus(record: RecordState | undefined): Status | undefined {
  if (record?.status === "pending")
    return { tone: "busy", text: t("results.records.saving") };
  if (record?.status === "unavailable")
    return { tone: "error", text: serverText(record.message) };
  return record && !record.reply.confirmed
    ? { tone: "busy", text: t("results.records.unconfirmed") }
    : undefined;
}

const SHARE = (): EndButton => ({
  id: "share-result",
  icon: "share",
  label: t("match.result.share"),
});
/** What stands in Details: your friends to be, another fighter, a picture. */
function sideButtons(
  f: PvpFacts,
  me: Fighter,
  saved: MatchReportReply | undefined,
): EndButton[] {
  const { vsBot, arcade } = f.state,
    strangers = (saved?.records ?? []).filter((r) => !f.friendIds.has(r.id));
  return [
    ...strangers.map((r): EndButton => ({
      id: `add-friend-${r.id}`,
      icon: "add-friend",
      label:
        strangers.length === 1
          ? t("match.result.addFriend")
          : t("results.records.addFriend", { name: r.name }),
      aria: t("match.result.addFriend.aria", { name: r.name }),
      value: r.id,
    })),
    // Not in PvP, where picks stay secret until a match starts.
    ...(vsBot && !arcade && !me.ready
      ? [
          {
            id: "change-fighter",
            icon: "swap" as const,
            label: t("match.result.changeFighter"),
          },
        ]
      : []),
    SHARE(),
  ];
}

/** A new player's next match, said before they press Play again. */
function nextLength(s: Snapshot, won: boolean) {
  if (!s.introRounds) return undefined;
  const at = INTRO_ROUNDS.indexOf(s.introRounds) + (won ? 1 : 0),
    rounds = INTRO_ROUNDS[at] ?? RULES.roundsToWin;
  return {
    text:
      rounds === 1
        ? t("results.end.nextOne")
        : t("results.end.nextRounds", { n: rounds }),
  };
}

export function pvpEnd(f: PvpFacts): EndView {
  const { state: s, myId } = f,
    me = meIn(s, myId, "pvpEnd");
  const record = s.arcade ? undefined : f.record,
    saved = record?.status === "done" ? record.reply : undefined,
    rating = saved?.rating?.before === undefined ? undefined : saved.rating,
    how = outcome(f, me),
    got = earned({
      journey: f.journey,
      ref: s.matchId ? `match:${s.matchId}` : undefined,
      saving: s.activityStatus,
      eligible: s.activityEligible?.includes(myId) ?? true,
      coins: f.coins,
      rating,
      mastery:
        f.masteryMatches === undefined
          ? undefined
          : {
              fighter: CHARACTERS[me.character].name,
              matches: f.masteryMatches,
              counted: s.vsBot !== "easy",
            },
      achievements: saved?.achievements,
    }),
    notSaved = recordStatus(record);
  return {
    ...how,
    mode: pvpMode(s),
    cast:
      s.mode === "ffa"
        ? podiumCast(s, myId)
        : sideCast(s, seatTeam(s, me), myId, how.mood),
    moments: got.moments,
    rewards: got.rewards,
    status: foremost(
      got.status,
      notSaved?.tone === "error" ? notSaved : undefined,
    ),
    note:
      nextLength(s, how.mood === "win") ??
      (f.story ? { text: f.story } : undefined) ??
      coach(f, me, how.mood) ??
      rankAhead(rating) ??
      placeAhead(s, me) ??
      (f.gift ? { text: f.gift } : undefined),
    ready: s.vsBot
      ? undefined
      : t("results.end.ready", {
          n: s.players.filter((p) => p.ready).length,
          total: s.players.length,
        }),
    main: {
      id: "rematch",
      icon: me.ready ? undefined : "again",
      label: t(
        me.ready
          ? "results.end.waiting"
          : s.vsBot
            ? "match.result.again"
            : "match.result.rematch",
      ),
      aria: me.ready ? t("match.result.waiting") : undefined,
    },
    // A bot room has no lobby to return to.
    leave: s.vsBot
      ? {
          id: "return",
          label: t("results.end.lobby"),
          aria: t("lobby.ui.back"),
        }
      : {
          id: "return",
          label: t("results.end.room"),
          aria: t("match.result.backLobby"),
        },
    details: {
      table: matchTable(s, myId),
      facts: [],
      progress: got.slow,
      lines: [
        ...got.lines,
        ...(saved ? recordLines(saved) : []),
        ...(notSaved ? [notSaved.text] : []),
        ...(s.arcade ? [t("match.result.arcade")] : []),
        ...(f.gift ? [f.gift] : []),
      ],
      buttons: sideButtons(f, me, saved),
    },
  };
}
