/**
 * What a briefing says, short: where it is, why, what comes, what wins and
 * its stars.
 */
import type { Fighter, Snapshot } from "@arena/shared";
import {
  SPIRE_FLOORS,
  type SpireEliteMechanic,
} from "../../../../packages/shared/src/spire";
import { CLEAR_STAR } from "../../../../packages/shared/src/story/star-goals";
import type { StoryStage } from "../../../../packages/shared/src/story/types";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import { t, translated } from "../i18n";
import { bossBriefing } from "../raid-briefing";
import { bossName, raidBossTitle, traitName } from "../raid-words";
import { ascendantOf, floorName, zoneOf } from "../spire-climb";
import { challengeFloor } from "../spire/weekly/briefing";
import { challengeOf } from "../spire/weekly/challenge";
import {
  weeklyLevelName,
  weeklyRuleLine,
  weeklyRuleName,
} from "../spire/weekly/words";
import {
  spireBossReads,
  spireEliteName,
  spireMechanicBorrowed,
  spireMechanicHint,
} from "../spire-words";
import { starsHeld } from "../story/stars-held";
import { stageRuleLines } from "../story/story-rules";
import { goalText } from "../story/story-goal-words";
import { stageKicker } from "../story/stage-label";
import { stageWin } from "../story/stage-win";
import {
  storyCaptainName,
  storyFloor,
  storyFloorAim,
} from "../story/story-floor";

export interface BriefingWords {
  kicker: string;
  title: string;
  /** Why it happens, one line. */
  why: string;
  /** What to do. */
  aim: string;
  /** It takes a sentence or two (a Keeper), not a call. */
  told: boolean;
  stars: { line: string; won: boolean }[];
  /** How many come in each wave. */
  waves: number[];
  /** What is special about it: a captain's borrowed move, a rule. */
  notes: string[];
  /** Its first clear's, while that is still to win. */
  reward?: { coins?: number; shards?: number };
}

/** An elite's captain: whose Echo it is, and the move it borrows. */
const captainLine = (name: string, id: SpireEliteMechanic) =>
  t("spire.plan.captainLine", {
    captain: name,
    borrowed: spireMechanicBorrowed(id),
    hint: spireMechanicHint(id),
  });

function stageWords(s: Snapshot, me: Fighter, stage: StoryStage) {
  const r = s.raid!;
  const floor = storyFloor(s);
  const captain = floor && storyCaptainName(floor, me.character);
  const held = starsHeld(stage.id);
  return {
    kicker: stageKicker(stage.id, s.story!.encore),
    title: translated(`story.name.${stage.id}`, "") || bossName(r.boss),
    why: translated(`story.why.${stage.id}`, ""),
    aim:
      stageWin(stage.id) ||
      (floor
        ? storyFloorAim(floor)
        : bossBriefing(r.boss, r.partySize === 1).goal),
    told: !floor,
    notes: [
      ...(captain ? [captainLine(captain, floor.captain!.borrows)] : []),
      ...(floor ? stageRuleLines(stage) : []),
    ],
    stars: stage.goals.map((goal, i) => ({
      line: goalText(goal, stage),
      won: (held & (1 << i)) !== 0,
    })),
    waves: [...(floor?.waves ?? [])],
    reward: s.story!.encore || held & CLEAR_STAR ? undefined : stage.firstClear,
  };
}

type Climb = NonNullable<NonNullable<Snapshot["raid"]>["spire"]>;

/** What this climb gives after a floor (or, catching up, before it). */
const blessingLine = ({ catchUp }: Climb) =>
  catchUp
    ? t("spire.brief.catchUp", {
        picks: t("spire.brief.catchUpPicks", { n: catchUp.of }),
      })
    : t("spire.brief.blessingAfter", {
        blessing: t("spire.brief.blessingWord"),
      });

function climbWords(spire: Climb): BriefingWords {
  const challenge = challengeOf(spire);
  const own = SPIRE_FLOORS[spire.floor];
  const floor = challenge ? challengeFloor(challenge, own) : own;
  const boss = floor?.kind === "boss";
  return {
    kicker: challenge
      ? `${t("weekly.kicker")} · ${weeklyLevelName(challenge.level)}`
      : t("spire.kicker", { floor: spire.floor }),
    title: challenge
      ? weeklyRuleName(challenge.rule)
      : boss
        ? ascendantOf(floor)
        : floorName(floor),
    why: challenge ? weeklyRuleLine(challenge.rule) : "",
    aim: boss ? spireBossReads(zoneOf(floor)) : t("story.hud.beat"),
    told: boss,
    notes: [
      ...(floor?.elite
        ? [captainLine(spireEliteName(floor.elite), floor.elite.mechanic)]
        : []),
      ...(boss || challenge ? [] : [blessingLine(spire)]),
    ],
    stars: [],
    waves: floor?.kind === "wave" ? floor.waves.map((w) => w.length) : [],
  };
}

/** An ordinary raid's: its boss, with the run's trait ("Ancient Cragmuff"),
 *  and how to beat it. */
function raidWords(r: NonNullable<Snapshot["raid"]>): BriefingWords {
  return {
    kicker: t("raid.brief.kicker"),
    title: r.trait
      ? t("raid.brief.name", {
          trait: traitName(r.trait),
          boss: raidBossTitle(r),
        })
      : raidBossTitle(r),
    why: "",
    aim: bossBriefing(r.boss, r.partySize === 1).goal,
    told: true,
    notes: [],
    stars: [],
    waves: [],
  };
}

export function briefingWords(s: Snapshot, me: Fighter): BriefingWords {
  const stage = s.story && storyStage(s.story.stageId)?.stage;
  if (stage) return stageWords(s, me, stage);
  return s.raid!.spire ? climbWords(s.raid!.spire) : raidWords(s.raid!);
}
