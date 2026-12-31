/**
 * Who faces whom before a fight, read from its snapshot: your side, and what
 * comes, wave by wave, or the Keeper. The pictures (scene.ts) and the words
 * (words.ts) read this one list.
 */
import type { Fighter, Snapshot } from "@arena/shared";
import { isRaider } from "../../../../packages/shared/src/raid";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import {
  SPIRE_FLOORS,
  type SpireFloor,
} from "../../../../packages/shared/src/spire";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import { storyRoomPlan } from "../../../../packages/shared/src/story/room-plan";
import { storySpireFloor } from "../../../../packages/shared/src/story/spire-floor";
import type { SkinLook } from "../creature-design";
import type { ComicSpeaker } from "../story/comic/cast";

export interface Hero {
  champion: Fighter["character"];
  skin: SkinLook | null;
  you: boolean;
}
export interface Foe {
  who: ComicSpeaker;
  /** An Echo wears the violet; a Keeper is itself. */
  echo: boolean;
  /** Bigger than the rest: a captain, a Keeper. */
  big?: "captain" | "keeper";
}
export interface BriefingCast {
  heroes: Hero[];
  /** In the order they come. */
  waves: Foe[][];
}

/** A raid's boss as the story's cast has it. */
const KEEPERS: Readonly<Record<RaidBossId, ComicSpeaker[]>> = {
  grumblecrag: ["cragmuff"],
  tidewyrm: ["tidelotl"],
  gloomshade: ["inkpurr"],
  somnara: ["snoozaku"],
  prismatail: ["prismell"],
  emberwing: ["lumiwick"],
  "storm-twins": ["fizz", "crackle"] as ComicSpeaker[],
};

/** You first, then your party. */
function heroesOf(s: Snapshot, me: string): Hero[] {
  return s.players
    .filter((p) => isRaider(p) && !p.out && !p.echo)
    .sort((a, b) => Number(b.id === me) - Number(a.id === me))
    .map((p) => ({
      champion: p.character,
      skin: p.championLooks?.[p.character] ?? null,
      you: p.id === me,
    }));
}

/** The floor this room plays: a stage's own, or the climb's. */
function floorOf(s: Snapshot, you: Hero["champion"]): SpireFloor | undefined {
  const stage = s.story && storyStage(s.story.stageId)?.stage;
  if (!stage) return SPIRE_FLOORS[s.raid!.spire!.floor];
  return stage.foes.length
    ? storySpireFloor(storyRoomPlan(stage, s.story!.encore, 0, you)).def
    : undefined;
}

function wavesOf(s: Snapshot, you: Hero["champion"]): Foe[][] {
  const floor = s.raid!.spire && floorOf(s, you);
  if (!s.raid!.spire || floor?.kind === "boss")
    return [
      KEEPERS[s.raid!.boss].map((who) => ({ who, echo: false, big: "keeper" })),
    ];
  if (!floor) return [];
  if (floor.elite)
    return [
      [{ who: floor.elite.captain.character, echo: true, big: "captain" }],
      floor.elite.escorts.map((e) => ({ who: e.character, echo: true })),
    ].filter((w) => w.length) as Foe[][];
  return floor.waves.map((w) =>
    w.map((e) => ({ who: e.character, echo: true })),
  );
}

export function briefingCast(s: Snapshot, me: Fighter): BriefingCast {
  return { heroes: heroesOf(s, me.id), waves: wavesOf(s, me.character) };
}
