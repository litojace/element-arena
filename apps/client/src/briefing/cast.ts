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
import {
  STORY_YOU,
  type StoryStage,
} from "../../../../packages/shared/src/story/types";
import type { SkinLook } from "../creature-design";
import type { ComicSpeaker } from "../story/comic/cast";
import { challengeFloor } from "../spire/weekly/briefing";
import { challengeOf } from "../spire/weekly/challenge";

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
  /** In the order they come; a foe nobody named is left out. */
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

/** You first, then your party. (A body is no champion: Fawnfare, a mortar.) */
function heroesOf(s: Snapshot, me: string): Hero[] {
  return s.players
    .filter((p) => isRaider(p) && !p.out && !p.echo && !p.body)
    .sort((a, b) => Number(b.id === me) - Number(a.id === me))
    .map((p) => ({
      champion: p.character,
      skin: p.championLooks?.[p.character] ?? null,
      you: p.id === me,
    }));
}

/** Who comes in a stage's Spire room: only those its row or its server names. */
function stageWaves(s: Snapshot, stage: StoryStage, you: Hero["champion"]) {
  const coming = stage.foes.map((foe, i) => ({
    foe,
    who:
      s.story!.foes?.[i] ?? (foe.champion === STORY_YOU ? you : foe.champion),
  }));
  const captain = coming.find(({ foe }) => foe.borrows);
  const last = Math.max(-1, ...stage.foes.map((f) => f.wave ?? 0));
  const groups = captain
    ? [[captain], coming.filter((c) => c !== captain)]
    : Array.from({ length: last + 1 }, (_, wave) =>
        coming.filter(({ foe }) => (foe.wave ?? 0) === wave),
      );
  return groups.map((group) =>
    group.flatMap(({ foe, who }): Foe[] =>
      who
        ? [{ who, echo: true, ...(foe.borrows && { big: "captain" as const }) }]
        : [],
    ),
  );
}

/** Who a climb's floor sends (the week's challenge changes it). */
function floorWaves(floor: SpireFloor): Foe[][] {
  if (!floor.elite)
    return floor.waves.map((w) =>
      w.map((e) => ({ who: e.character, echo: true })),
    );
  const { captain, escorts } = floor.elite;
  return [
    [{ who: captain.character, echo: true, big: "captain" }],
    escorts.map((e) => ({ who: e.character, echo: true })),
  ];
}

function wavesOf(s: Snapshot, you: Hero["champion"]): Foe[][] {
  const spire = s.raid!.spire;
  const stage = s.story && storyStage(s.story.stageId)?.stage;
  if (spire && stage) return stageWaves(s, stage, you);
  const challenge = spire && challengeOf(spire);
  const floor = spire && SPIRE_FLOORS[spire.floor];
  if (floor && floor.kind !== "boss")
    return floorWaves((challenge && challengeFloor(challenge, floor)) ?? floor);
  return [
    KEEPERS[s.raid!.boss].map((who) => ({ who, echo: false, big: "keeper" })),
  ];
}

export function briefingCast(s: Snapshot, me: Fighter): BriefingCast {
  const waves = wavesOf(s, me.character).filter((w) => w.length);
  return { heroes: heroesOf(s, me.id), waves };
}
