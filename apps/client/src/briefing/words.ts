/**
 * What a briefing says, short: where it is, why, what comes, what wins and
 * its stars. Both designs draw the same words.
 */
import type { Fighter, Snapshot } from "@arena/shared";
import { SPIRE_FLOORS } from "../../../../packages/shared/src/spire";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import { t, translated } from "../i18n";
import { bossBriefing } from "../raid-briefing";
import { bossName } from "../raid-words";
import { floorName } from "../spire-climb";
import { goalText } from "../story/story-goal-words";
import { stageKicker } from "../story/stage-label";
import { stageWin } from "../story/stage-win";
import { storyFloor, storyFloorAim } from "../story/story-floor";
import type { BriefingCast } from "./cast";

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
  /** The rest, a tap away. */
  more?: string;
  reward?: { coins?: number; shards?: number };
}

export function briefingWords(
  s: Snapshot,
  _me: Fighter,
  cast: BriefingCast,
): BriefingWords {
  const r = s.raid!;
  const found = s.story && storyStage(s.story.stageId);
  const keeper = cast.waves[0]?.[0]?.big === "keeper";
  const guide = keeper ? bossBriefing(r.boss, r.partySize === 1) : undefined;
  const waves =
    keeper || cast.waves[0]?.[0]?.big ? [] : cast.waves.map((w) => w.length);
  if (found) {
    const { stage } = found;
    const floor = storyFloor(s);
    return {
      kicker: stageKicker(stage.id, s.story!.encore),
      title: translated(`story.name.${stage.id}`, "") || bossName(r.boss),
      why: translated(`story.why.${stage.id}`, ""),
      aim:
        stageWin(stage.id) ||
        (floor ? storyFloorAim(floor) : (guide?.goal ?? "")),
      told: keeper,
      stars: stage.goals.map((goal) => ({
        line: goalText(goal, stage),
        won: false,
      })),
      waves,
      more: guide && t("spire.how.title"),
      reward: stage.firstClear,
    };
  }
  const floor = r.spire && SPIRE_FLOORS[r.spire.floor];
  return {
    kicker: t("spire.kicker", { floor: r.spire?.floor ?? 1 }),
    title: floorName(floor),
    why: "",
    aim: t("story.hud.beat"),
    told: false,
    stars: [],
    waves,
    more: t("spire.how.title"),
  };
}
