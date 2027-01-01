/**
 * Prints the whole story in playing order, one file a language, and every
 * way through every comic that asks something:
 *
 *   npx tsx scripts/story-read/print.ts <folder> [language …]
 *
 * <folder>/<language>.md      the story: comics, choices, stages, prizes
 * <folder>/ways-<language>.md each choice with what is read after each answer
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_LINES_BY_CHAPTER } from "../../packages/shared/src/story/lines";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { setLocale, t, translated } from "../../apps/client/src/i18n";
import { LOCALES } from "../../apps/client/src/i18n/lines";
import { comicById } from "../../apps/client/src/story/comic/comics";
import {
  chapterLabel,
  chapterName,
} from "../../apps/client/src/story/world/chapter-label";
import { storyLine } from "../../apps/client/src/story/story-lines";
import { trailStops } from "../../apps/client/src/story/world/world-model";
import { describePage } from "./describe";
import { describeStage } from "./describe-stage";
import { everyWay } from "./walk";

/** Everything won, so every stop of every chapter is listed. */
const WON = buildStoryState(
  {
    stages: STORY_CHAPTERS.flatMap((c) =>
      c.stages.map(({ id }) => ({
        id,
        stars: 7,
        bestSeconds: null,
        clears: 1,
        encore: false,
      })),
    ),
    claims: [],
  },
  STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
  STORY_CONTENT,
  STORY_CHAPTERS,
);

/** A chapter's comics and stages, in the order its trail plays them. */
const stopsOf = (chapter: (typeof STORY_CHAPTERS)[number]) =>
  trailStops(
    chapter,
    WON.chapters.find((c) => c.id === chapter.id)!,
    new Set<string>(),
  );

function chapterLines(chapter: (typeof STORY_CHAPTERS)[number]): string[] {
  const out = [`\n# ${chapterLabel(chapter)} · ${chapterName(chapter)}`];
  for (const stop of stopsOf(chapter)) {
    out.push("");
    if (stop.kind === "stage") {
      out.push(...describeStage(stop.stage));
      if (stop.stage.kind === "keeper" || chapter.id === "finale")
        out.push(...linesInTheFight(chapter, stop.stage.id));
      continue;
    }
    const comic = comicById(stop.id)!;
    const { place } = comic;
    out.push(
      `### 📖 ${comic.id} · ${t(comic.title)} · ${"before" in place ? `before ${place.before}` : `after ${place.after}`}  {${comic.title}}`,
      ...comic.pages.flatMap(describePage),
    );
  }
  for (const n of ["one", "two"]) {
    const line = translated(`story.sofar.${chapter.id}.${n}`, "");
    if (line) out.push(`- NOTEBOOK “So far”: ${line}`);
  }
  return out;
}

/** What the chapter's rooms say as they play, listed once. */
function linesInTheFight(
  chapter: (typeof STORY_CHAPTERS)[number],
  stageId: string,
): string[] {
  if (stageId !== chapter.finale) return [];
  return Object.entries(STORY_LINES_BY_CHAPTER[chapter.order - 1]).map(
    ([key, words]) => `- said in the fights: ${storyLine(words)}  {${key}}`,
  );
}

/** The comics that ask, each way through them, from the asking page on. */
function waysLines(): string[] {
  const out: string[] = [];
  for (const chapter of STORY_CHAPTERS)
    for (const stop of stopsOf(chapter)) {
      if (stop.kind !== "comic") continue;
      const comic = comicById(stop.id)!;
      if (!comic.pages.some((p) => p.replies?.length)) continue;
      out.push(`\n# ${comic.id} · ${t(comic.title)}`);
      for (const { picks, pages } of everyWay(comic)) {
        const asks = pages.findIndex((p) => p.replies?.length);
        out.push(
          `\n## picking ${picks.join(" → ")}`,
          ...pages.slice(asks).flatMap(describePage),
        );
      }
    }
  return out;
}

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("print.ts: name a folder to print into");
mkdirSync(folder, { recursive: true });
for (const { id } of LOCALES) {
  if (asked.length && !asked.includes(id)) continue;
  await setLocale(id);
  writeFileSync(
    join(folder, `${id}.md`),
    STORY_CHAPTERS.flatMap(chapterLines).join("\n") + "\n",
  );
  writeFileSync(join(folder, `ways-${id}.md`), waysLines().join("\n") + "\n");
}
