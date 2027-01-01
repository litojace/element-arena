import { expect, test } from "@playwright/test";
import { ARENA_WAIT_TOTAL_MAX_MS } from "../../apps/client/src/arena-wait";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { settle, snap } from "./helpers";
import { openStageRoom } from "./story-stage-open";
import { layoutProblems } from "./ui-measure";

/*
 * Chapter 6's stages in their briefings on the smallest phone, in every
 * language: the first line ("Story · Chapter 6 · Stage 2 · Ember Rain")
 * stands on one row, an Encore's too, with the stage's own reason under it,
 * and the Keeper's says what wins it. A briefing with a page of its own
 * (briefing/page.ts) has the name as its title, under that line.
 */
const STAGES = STORY_CHAPTERS.find((c) => c.id === "c6")!.stages;
const FIRST_LINE = "#arena-overlay :is(.match-reveal > .eyebrow, .bf-kicker)";

for (const { id: lang } of LOCALES)
  for (const stage of STAGES)
    test(`${stage.id}'s briefing names it on one row (${lang})`, async ({
      browser,
    }, info) => {
      const words = MESSAGES[lang] as Record<string, string>;
      const page = await browser.newPage({
        viewport: { width: 667, height: 375 },
        isMobile: true,
        hasTouch: true,
      });
      const errors = await openStageRoom(page, stage.id, lang);
      await expect(
        page.locator("#arena-overlay :is(.story-why, .bf-why)"),
      ).toHaveText(words[`story.why.${stage.id}`]!);
      await expect(
        page.locator("#instructions-ready, #raid-instructions"),
      ).toHaveAttribute("data-ready-state", "ready", {
        timeout: ARENA_WAIT_TOTAL_MAX_MS + 10_000,
      });
      await settle(page);
      await snap(page, info, `c6-briefing-${stage.id}-${lang}`);
      const name = words[`story.name.${stage.id}`]!;
      const line = page.locator(FIRST_LINE);
      const title = page.locator("#arena-overlay .bf-head .bf-title");
      const titled = (await title.count()) > 0;
      if (titled) await expect(title).toHaveText(name);
      const ending = titled ? "" : ` · ${name}`;
      await expect(line).toHaveText(new RegExp(`\\S${ending}$`));
      const rows = await line.evaluate(
        (e, [ending, encore]) => {
          const count = () => {
            const range = document.createRange();
            range.selectNodeContents(e);
            const tops = [...range.getClientRects()].map((r) => r.top | 0);
            return new Set(tops).size;
          };
          const said = e.textContent!;
          const plain = count();
          const label = said.slice(0, said.length - ending!.length);
          // The stage's own label ends the line before its name.
          const at = label.lastIndexOf(" · ") + 3;
          e.textContent = `${label.slice(0, at)}${encore!.replace("{stage}", label.slice(at))}${ending}`;
          const longer = count();
          e.textContent = said;
          return { plain, encore: longer };
        },
        [ending, words["story.stage.encore"]!],
      );
      expect(rows, `${stage.id}: ${name}`).toEqual({ plain: 1, encore: 1 });
      if (stage.kind === "keeper")
        await expect(page.locator(".bf-aim")).toHaveText(
          words[`story.win.${stage.id}`]!,
        );
      expect(await layoutProblems(page, { phone: true }), stage.id).toEqual([]);
      expect(errors).toEqual([]);
      await page.close();
    });
