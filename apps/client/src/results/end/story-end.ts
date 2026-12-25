/** The end of a story stage: a match, a raid floor or a Keeper's phase. */
import type { Fighter, Snapshot } from "@arena/shared";
import { storyStage } from "../../../../../packages/shared/src/story/catalog";
import { storyLineKey } from "../../../../../packages/shared/src/story/lines";
import type { StoryResultMessage } from "../../../../../packages/shared/src/story/result";
import type { StoryPayout } from "../../../../../packages/shared/src/story/rewards";
import { titleName } from "../../cosmetic-names";
import { t } from "../../i18n";
import { seatTeam } from "../../room/pick-room-data";
import { keeperHolding } from "../../story/keeper-phase";
import { stageKicker } from "../../story/stage-label";
import { goalText } from "../../story/story-goal-words";
import { storyLine } from "../../story/story-lines";
import { heldStars, stageWon } from "../../story/story-result-store";
import { raidCast, sideCast } from "./cast";
import { momentsOf } from "./moments";
import { meIn } from "./party";
import { coinsProgress, num } from "./progress";
import type {
  EndButton,
  EndView,
  Note,
  Progress,
  Status,
  StoryPart,
} from "./view";
import { clock } from "./words";

export interface StoryFacts {
  state: Snapshot;
  myId: string;
  /** What the server saved, once it has said (story-result-store.ts). */
  result?: StoryResultMessage;
}

const paidFor = (paid: readonly StoryPayout[], kind: "stage" | "chest") =>
  paid.filter((p) => p.ref.startsWith(`${kind}:`));
/** A chest's stars, from its payout's ref (rewards.ts chestRef). */
const chestStars = (ref: string) => Number(ref.split(":")[2]);

/** What the first clear paid, as the rewards row says it. */
function firstClear(paid: readonly StoryPayout[]): Progress[] {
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
    ...(xp
      ? [
          {
            id: "xp" as const,
            label: t("results.xp.label"),
            gain: `+${num(xp)}`,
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
  const stage = storyStage(stageId)?.stage,
    has = (stars: number, i: number) => ((stars >> i) & 1) === 1;
  return {
    goals: (stage?.goals ?? []).map((goal, i) => ({
      text: goalText(goal, stage!),
      lit: has(held, i),
      isNew: has(added, i),
    })),
    items: paidFor(paid, "stage").flatMap((p) => p.items),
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

/** Lost: nothing is. Won: a Keeper's own line ("Cragmuff sits down."). */
function noteOf(s: Snapshot, won: boolean): Note | undefined {
  if (!won) return { text: t("story.result.lostNote") };
  const said = s.raid?.message ?? "";
  return keeperHolding(s.raid) && storyLineKey(said)
    ? { text: storyLine(said) }
    : undefined;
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

export function storyEnd({ state: s, myId, result }: StoryFacts): EndView {
  const story = s.story;
  if (!story) throw new Error(`storyEnd: room ${s.code} is not a story stage`);
  const me = meIn(s, myId, "storyEnd"),
    won = stageWon(s, me, result),
    paid = result?.recorded?.paid ?? [];
  return {
    mood: won ? "win" : "loss",
    mode: {
      token: "story",
      word: stageKicker(story.stageId, story.encore),
      place: "",
    },
    title: t(won ? "story.result.cleared" : "story.result.lost"),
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
          name: titleName(name),
          note: t("story.result.firstClear"),
        })),
    }),
    rewards: firstClear(paid),
    status: won ? saveStatus(result, paidFor(paid, "chest").length) : undefined,
    note: noteOf(s, won),
    ...buttonsOf(won),
    details: { facts: [], progress: [], lines: [], buttons: [] },
  };
}
