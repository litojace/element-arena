/**
 * Every story chapter, in order, and lookups on a catalog. Adding a
 * chapter is a new file in chapters/ and one line here; nothing else names
 * a chapter. `storyCatalogProblems` is what the tests hold every catalog
 * to (tests/unit/story-catalog.test.ts).
 */
import { FIGHTER_IDS, ARENAS, MUTATORS } from "../index.js";
import { RAID_BOSSES } from "../raid-roster.js";
import { CHAPTER_1 } from "./chapters/c1.js";
import { CHAPTER_2 } from "./chapters/c2.js";
import { CHAPTER_3 } from "./chapters/c3.js";
import { CHAPTER_4 } from "./chapters/c4.js";
import { CHAPTER_5 } from "./chapters/c5.js";
import { CHAPTER_6 } from "./chapters/c6.js";
import { CHAPTER_7 } from "./chapters/c7.js";
import { FINALE_CHAPTER } from "./chapters/finale.js";
import { goalProblems } from "./goal-fit.js";
import {
  STORY_YOU,
  type StoryCatalog,
  type StoryChapter,
  type StoryChapterId,
  type StoryStage,
  type StoryStageId,
} from "./types.js";

export const STORY_CHAPTERS: StoryCatalog = [
  CHAPTER_1,
  CHAPTER_2,
  CHAPTER_3,
  CHAPTER_4,
  CHAPTER_5,
  CHAPTER_6,
  CHAPTER_7,
  FINALE_CHAPTER,
];

/** A chapter by id, or undefined. */
export const storyChapter = (
  id: StoryChapterId,
  catalog: StoryCatalog = STORY_CHAPTERS,
): StoryChapter | undefined => catalog.find((c) => c.id === id);

/** A stage by id with its chapter, or undefined. */
export function storyStage(
  id: StoryStageId,
  catalog: StoryCatalog = STORY_CHAPTERS,
): { chapter: StoryChapter; stage: StoryStage } | undefined {
  for (const chapter of catalog) {
    const stage = chapter.stages.find((s) => s.id === id);
    if (stage) return { chapter, stage };
  }
  return undefined;
}

/** Ids saved progress may hold: lower-case words joined by hyphens, at most 32. */
export const STORY_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Side stages listed after one that comes later on the trail. A stage's
 * number on screen is its place in the list, so the trail would show side
 * stage 2 before side stage 1.
 */
function sidesOutOfOrder({ stages }: StoryChapter): StoryStage[] {
  const at = (s: StoryStage) => stages.findIndex((x) => x.id === s.follows);
  const sides = stages.filter((s) => s.trail === "side");
  return sides.filter((s, i) => i > 0 && at(s) < at(sides[i - 1]));
}

/**
 * What is wrong with a catalog, one line each (empty when it is sound):
 * ids well formed and unique, every stage named for its chapter, every
 * prerequisite an earlier stage of the same chapter, each side stage listed
 * after an earlier trail stage and in the trail's order, room rules that exist, the finale a stage of
 * the chapter, three goals with "clear" first that its room can count
 * (goal-fit.ts), courts, champions and
 * bosses that exist, chests in rising order within the chapter's stars,
 * friendship deeds named once each, in a stage of their own where the
 * champion fights, with both of a lead's by the end of its chapter, and versions an older
 * app can follow (releases.ts): nothing older than
 * what holds it, no stage opening after a newer one, the finale with its
 * chapter, chapters in rising versions.
 */
export function storyCatalogProblems(catalog: StoryCatalog): string[] {
  const out: string[] = [];
  const chapterIds = new Set<string>();
  const stageIds = new Set<string>();
  const champions = new Set<string>(FIGHTER_IDS);
  const deeds = new Map<string, string>();
  const id = (what: string, v: string) => {
    if (!STORY_ID.test(v) || v.length > 32)
      out.push(`${what} "${v}" is not a stable id`);
  };
  catalog.forEach((chapter, i) => {
    const c = `chapter ${chapter.id}`;
    id("chapter", chapter.id);
    if (chapterIds.has(chapter.id)) out.push(`${c} appears twice`);
    chapterIds.add(chapter.id);
    if (chapter.order !== i + 1)
      out.push(`${c} has order ${chapter.order}, not ${i + 1}`);
    if (chapter.after !== (i === 0 ? null : catalog[i - 1].id))
      out.push(`${c} does not open after the chapter before it`);
    if (chapter.keeper && !RAID_BOSSES[chapter.keeper])
      out.push(`${c} has no such Keeper: ${chapter.keeper}`);
    for (const lead of chapter.leads)
      if (!champions.has(lead)) out.push(`${c} has no such lead: ${lead}`);
    const finale = chapter.stages.find((s) => s.id === chapter.finale);
    if (!finale)
      out.push(`${c}'s finale ${chapter.finale} is not one of its stages`);
    else if (finale.since !== chapter.since)
      out.push(
        `${c}'s finale must come with the chapter (since ${chapter.since})`,
      );
    if (i > 0 && chapter.since < catalog[i - 1].since)
      out.push(
        `${c} is older (since ${chapter.since}) than the chapter before it`,
      );
    for (const late of sidesOutOfOrder(chapter))
      out.push(
        `stage ${late.id} is listed after a side stage further on the trail, so the numbers players see run backwards`,
      );
    const earlier = new Map<string, number>();
    for (const stage of chapter.stages) {
      const s = `stage ${stage.id}`;
      id("stage", stage.id);
      if (!stage.id.startsWith(`${chapter.id}-`))
        out.push(`${s} is not named for ${c}`);
      if (stageIds.has(stage.id)) out.push(`${s} appears twice`);
      stageIds.add(stage.id);
      for (const before of stage.after) {
        const since = earlier.get(before);
        if (since === undefined)
          out.push(
            `${s} opens after ${before}, which is not an earlier stage of ${c}`,
          );
        else if (since > stage.since)
          out.push(`${s} opens after ${before}, which is newer than it`);
      }
      if (
        stage.trail === "main"
          ? stage.follows !== null
          : !earlier.has(stage.follows ?? "") ||
            chapter.stages.find((x) => x.id === stage.follows)?.trail !== "main"
      )
        out.push(
          `${s} must follow a trail stage before it if it is a side stage, and nothing if not`,
        );
      for (const rule of stage.rules ?? [])
        if (rule.kind === "mutator" && !(rule.id in MUTATORS))
          out.push(`${s} has no such room rule: ${rule.id}`);
      if (stage.goals.length !== 3 || stage.goals[0].kind !== "clear")
        out.push(`${s} needs three goals, "clear" first`);
      out.push(...goalProblems(stage));
      if ("court" in stage.place && !ARENAS[stage.place.court])
        out.push(`${s} has no such court: ${stage.place.court}`);
      if ("raid" in stage.place && !RAID_BOSSES[stage.place.raid])
        out.push(`${s} has no such raid: ${stage.place.raid}`);
      for (const who of [
        ...stage.foes.map((f) => f.champion),
        ...(stage.allies ?? []),
      ])
        if (who && who !== STORY_YOU && !champions.has(who))
          out.push(`${s} has no such champion: ${who}`);
      if (stage.since < chapter.since)
        out.push(`${s} is older (since ${stage.since}) than ${c}`);
      for (const thing of [
        ...(stage.firstClear.titles ?? []),
        ...(stage.firstClear.items ?? []),
      ])
        if (thing.since < stage.since)
          out.push(`${s}'s reward ${thing.id} is older than the stage`);
      earlier.set(stage.id, stage.since);
    }
    const most = chapter.stages.length * 3;
    let last = 0;
    for (const chest of chapter.chests) {
      if (
        !Number.isInteger(chest.stars) ||
        chest.stars <= last ||
        chest.stars > most
      )
        out.push(
          `${c}'s chest at ${chest.stars} stars is out of order or out of reach`,
        );
      last = chest.stars;
      for (const thing of [
        ...(chest.reward.titles ?? []),
        ...(chest.reward.items ?? []),
      ])
        if (thing.since < chapter.since)
          out.push(`${c}'s chest reward ${thing.id} is older than the chapter`);
    }
    for (const row of chapter.friends) {
      const f = `${c}'s friendship deed ${row.deed} with ${row.champion}`;
      const stage = chapter.stages.find((s) => s.id === row.stage);
      if (!stage) out.push(`${f} names ${row.stage}, not one of its stages`);
      else if (
        ![
          ...(stage.allies ?? []),
          ...stage.foes.map((x) => x.champion),
        ].includes(row.champion)
      )
        out.push(`${f} names ${row.stage}, where it does not fight`);
      const deed = `${row.champion}:${row.deed}`;
      if (deeds.has(deed)) out.push(`${f} appears twice`);
      if (deeds.get(`${row.champion}:${row.deed === 1 ? 2 : 1}`) === row.stage)
        out.push(`${f} names ${row.stage}, its other deed's stage`);
      deeds.set(deed, row.stage);
    }
    for (const lead of chapter.leads)
      for (const deed of [1, 2])
        if (!deeds.has(`${lead}:${deed}`))
          out.push(`${c}'s lead ${lead} has no friendship deed ${deed}`);
  });
  return out;
}
