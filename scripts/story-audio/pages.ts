/**
 * What one comic says and plays, page by page, for whoever writes its music:
 *
 *   npx tsx --import ./scripts/story-audio/asset-names.mjs \
 *     scripts/story-audio/pages.ts ch1.opening
 */
import { panelCaption } from "../../apps/client/src/story/comic/comic-caption";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import { panelMs } from "../../apps/client/src/story/comic/comic-timing";
import { comicById } from "../../apps/client/src/story/comic/comics";
import { placeOf } from "../../apps/client/src/story/comic/soundscapes";
import { MESSAGES } from "../../apps/client/src/i18n/all";

const words = (key: string) =>
  (MESSAGES.en as Record<string, string>)[key] ?? key;

for (const id of process.argv.slice(2)) {
  const comic = comicById(id);
  if (!comic) throw new Error(`pages: no comic "${id}"`);
  for (const page of comic.pages)
    page.panels.forEach((panel, i) => {
      console.log(
        `\n## ${id} ${page.id}${i ? `/${i}` : ""} ${panelMs(panel, words)} ms, ${placeOf(panel) ?? "silent"}${page.after ? ` (after ${page.after})` : ""}`,
      );
      const caption = panelCaption(panel, words);
      if (caption) console.log(`  [${panel.captionAt ?? 0}] ${caption.text}`);
      for (const c of panel.captionThen ?? [])
        console.log(`  [${c.at}] ${words(c.line)}`);
      for (const b of panel.bubbles ?? [])
        console.log(`  ${b.at ?? 0} ${b.who}: ${words(b.line)}`);
      for (const s of panel.sounds ?? [])
        console.log(
          `  ${s.at ?? 0} lettered ${typeof s.text === "string" ? s.text : words(s.text.line)}`,
        );
      console.log(
        "  plays",
        panelCues(panel)
          .filter(([, cue]) => cue !== "pop")
          .map(([at, cue]) => `${cue}@${at}`)
          .join(" "),
      );
      if (page.replies && i === page.panels.length - 1)
        console.log(
          "  asks",
          page.replies.map((r) => words(r.line)).join(" / "),
        );
    });
}
