/** The end of a story stage: a match, a raid floor or a Keeper's phase. */
import type { Fighter, Snapshot } from "@arena/shared";
import { storyStage } from "../../../../../packages/shared/src/story/catalog";
import { escortLostLine } from "../../../../../packages/shared/src/story/escort";
import { storyLineKey } from "../../../../../packages/shared/src/story/lines";
import type { StoryResultMessage } from "../../../../../packages/shared/src/story/result";
import {
  stageRef,
  type StoryPayout,
} from "../../../../../packages/shared/src/story/rewards";
import { floorGameOf } from "../../../../../packages/shared/src/story/types";
import type { Journey } from "../../../../../packages/shared/src/journey";
import { titleName } from "../../cosmetic-names";
import { t } from "../../i18n";
import { seatTeam } from "../../room/pick-room-data";
import { friendUps } from "../../story/friend-ups";
import { keeperHolding } from "../../story/keeper-phase";
import { stageKicker } from "../../story/stage-label";
import { goalText } from "../../story/story-goal-words";
import { storyLine } from "../../story/story-lines";
import { heldStars, stageWon } from "../../story/story-result-store";
import { raidCast, sideCast } from "./cast";
import { levelUpLines, momentsOf } from "./moments";
import { meIn } from "./party";
import { coinsProgress, num, xpProgress } from "./progress";
import type {
  EndButton,
  EndView,
  Note,
  Progress,
  Status,
  StoryPart,
} from "./view";
import { clock } from "./words";
import { xpAward, type XpAward } from "./xp-award";

export interface StoryFacts {
  state: Snapshot;
  myId: string;
  /** What the server saved, once it has said (story-result-store.ts). */
  result?: StoryResultMessage;
  /** The account's XP, which the stage's own row in it is read from. */
  journey?: Journey;
}

const paidFor = (paid: readonly StoryPayout[], kind: "stage" | "chest") =>
  paid.filter((p) => p.ref.startsWith(`${kind}:`));
/** A chest's stars, from its payout's ref (rewards.ts chestRef). */
const chestStars = (ref: string) => Number(ref.split(":")[2]);

/** What the first clear paid, as the rewards row says it; its XP with your
 *  level once the account has it (`award`), as every match says it. */
function firstClear(
  paid: readonly StoryPayout[],
  award: XpAward | null,
): Progress[] {
  const sum = (of: "coins" | "shards" | "xp") =>
      paidFor(paid, "stage").reduce((n, p) => n + (p[of] ?? 0), 0),
    coins = sum("coins"),
    shards = sum("shards"),
    xp = sum("xp");
  return [
    ...(coins ? [coinsProgress(coins, t("story.result.firstClear"))] : []),
    ...(shards
      ? [
          {
            id: "shards" as const,
            label: t("misc.price.shards"),
            gain: `+${num(shards)}`,
          },
        ]
      : []),
    ...(award
      ? [xpProgress(award)]
      : xp
        ? [
            {
              id: "xp" as const,
              label: "",
              gain: t("results.xp.gain", { n: num(xp) }),
            },
          ]
        : []),
  ];
}

/** The stage's three goals and what its chests gave. */
function storyPart(
  stageId: string,
  held: number,
  added: number,
  paid: readonly StoryPayout[],
): StoryPart {
  const at = storyStage(stageId),
    stage = at?.stage,
    has = (stars: number, i: number) => ((stars >> i) & 1) === 1;
  return {
    goals: (stage?.goals ?? []).map((goal, i) => ({
      text: goalText(goal, stage!),
      lit: has(held, i),
      isNew: has(added, i),
    })),
    items: paidFor(paid, "stage").flatMap((p) => p.items),
    firstClearOf: paidFor(paid, "stage").length ? stageId : undefined,
    friends: friendUps(paid),
    chapter: at?.chapter,
    chests: paidFor(paid, "chest").map((p) => ({
      stars: chestStars(p.ref),
      paid: p,
      titles: p.titles.map(titleName),
    })),
  };
}

/** Whether a win's stars are kept. A chest opens only once they are, so with
 *  one on show nothing more is said. */
function saveStatus(
  result: StoryResultMessage | undefined,
  chests: number,
): Status | undefined {
  if (chests) return undefined;
  if (result?.status === "saved")
    return { tone: "saved", text: t("story.result.saved") };
  return result?.status === "unavailable"
    ? { tone: "error", text: t("story.result.unavailable") }
    : { tone: "busy", text: t("story.result.saving") };
}

/** The story line the room ended on; any other message is none of ours. */
const lastLine = (s: Snapshot) => {
  const said = s.raid?.message ?? "";
  return storyLineKey(said) ? storyLine(said) : undefined;
};
/** How it ended; a floor game won says so itself ("Tussle: a draw."). */
function titleOf(s: Snapshot, stageId: string, won: boolean) {
  if (!won) return t("story.result.lost");
  const kind = storyStage(stageId)?.stage.kind;
  return (
    (kind && floorGameOf(kind) && lastLine(s)) || t("story.result.cleared")
  );
}
/** Lost: nothing is, or what a friend said as the stage was. Won: a
 *  Keeper's own line ("Cragmuff sits down."). */
function noteOf(s: Snapshot, won: boolean): Note | undefined {
  if (!won) {
    const friend = escortLostLine(s.raid?.message);
    return { text: friend ? storyLine(friend) : t("story.result.lostNote") };
  }
  const said = keeperHolding(s.raid) ? lastLine(s) : undefined;
  return said ? { text: said } : undefined;
}
const castOf = (s: Snapshot, me: Fighter, won: boolean) =>
  s.raid
    ? raidCast(s, me.id)
    : sideCast(s, seatTeam(s, me), me.id, won ? "win" : "loss");

/**
 * Won, the way on is the road: Continue opens the map on its next stop, and
 * the same stage again comes second. Lost, trying again is what to do.
 */
function buttonsOf(won: boolean): Pick<EndView, "main" | "second" | "leave"> {
  const again: EndButton = {
    id: "story-again",
    label: t("story.result.again"),
  };
  return won
    ? {
        main: {
          id: "story-continue",
          icon: "enter",
          label: t("storymap.continue"),
        },
        second: again,
      }
    : {
        main: { ...again, icon: "again" },
        leave: { id: "story-leave", label: t("story.result.leave") },
      };
}

export function storyEnd({
  state: s,
  myId,
  result,
  journey,
}: StoryFacts): EndView {
  const story = s.story;
  if (!story) throw new Error(`storyEnd: room ${s.code} is not a story stage`);
  const me = meIn(s, myId, "storyEnd"),
    won = stageWon(s, me, result),
    paid = result?.recorded?.paid ?? [],
    // A stage pays its XP once: on a replay its old row is no news.
    award = paidFor(paid, "stage").some((p) => p.xp)
      ? xpAward(journey, stageRef(story.stageId))
      : null;
  return {
    mood: won ? "win" : "loss",
    mode: {
      token: "story",
      word: stageKicker(story.stageId, story.encore),
      place: "",
    },
    title: titleOf(s, story.stageId, won),
    line: t("story.result.time", {
      time: clock(result?.seconds ?? s.raid?.elapsed ?? s.time),
    }),
    cast: castOf(s, me, won),
    story: storyPart(
      story.stageId,
      heldStars(won, result),
      result?.recorded?.added ?? 0,
      paid,
    ),
    moments: momentsOf({
      titles: paidFor(paid, "stage")
        .flatMap((p) => p.titles)
        .map((name) => ({
          name,
          note: t("story.result.firstClear"),
        })),
    }),
    rewards: firstClear(paid, award),
    status: won ? saveStatus(result, paidFor(paid, "chest").length) : undefined,
    note: noteOf(s, won),
    ...buttonsOf(won),
    // The three goals are what a stage's end is about: a level the first
    // clear reached stands under its XP, and what it brought in Details.
    details: {
      facts: [],
      progress: [],
      lines: levelUpLines(award),
      buttons: [],
    },
  };
}
