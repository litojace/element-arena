/**
 * The story panel's designs measured in the real Lobby: clear of INVITE,
 * PLAY and the star, 44 px or more to touch, its words whole, in the game's
 * own fonts, inside their places, and readable over the picture.
 */
import { expect, test } from "@playwright/test";
import { layoutProblems } from "../../tests/visual/ui-measure";
import { settle } from "../../tests/visual/helpers";
import { expectMarksWhole } from "../../tests/visual/marks-cut";
import { lobby, PANELS, SIZES, STATES, type Shot } from "./lobby";

const CASES: Shot[] = (["en", "vi", "es"] as const).flatMap((lang) =>
  (Object.keys(SIZES) as Shot["size"][])
    .filter((size) => lang === "en" || size === "667x375")
    .flatMap((size) => [
      ...(Object.keys(STATES) as Shot["state"][]).map((state) => ({
        size,
        state,
        lang,
      })),
      { size, state: "mid" as const, lang, party: true },
      { size, state: "before" as const, lang, party: true },
    ]),
);

for (const panel of PANELS.filter((p) => p !== "now"))
  for (const shot of CASES) {
    const { width, height } = SIZES[shot.size];
    const phone = width < 1000;
    const name = `${panel} ${shot.size} ${shot.lang} ${shot.state}${shot.party ? " party" : ""}`;
    test.describe(name, () => {
      test.use({
        viewport: { width, height },
        isMobile: phone,
        hasTouch: phone,
      });
      test("fits", async ({ page }) => {
        await lobby(page, shot, panel);
        await settle(page);
        const found = await page.evaluate(() => {
          const box = (s: string) => {
            const e = document.querySelector<HTMLElement>(s);
            const r = e?.getBoundingClientRect();
            return e?.checkVisibility() && r?.width ? r : undefined;
          };
          const card = box(".story-card")!;
          const out: string[] = [];
          if (Math.min(card.width, card.height) < 44) out.push("under 44 px");
          for (const other of [
            "#lobby-invite .lobby-slot > span",
            "#lobby-play",
            ".lobby-star",
          ]) {
            const r = box(other);
            if (!r) continue;
            const x = Math.max(card.left - r.right, r.left - card.right);
            const y = Math.max(card.top - r.bottom, r.top - card.bottom);
            const gap = Math.max(x, y);
            if (gap < 5) out.push(`${other}: ${gap.toFixed(1)} px`);
          }
          for (const e of document.querySelectorAll<HTMLElement>(
            ".story-card :is(b, em, i, .item-new)",
          )) {
            if (!e.checkVisibility()) continue;
            const words = document.createRange();
            words.selectNodeContents(e);
            const size = parseFloat(getComputedStyle(e).fontSize);
            if (size < 10) out.push(`"${e.textContent}" ${size} px letters`);
            // The tags hang off the card on purpose.
            if (e.closest(".item-new, .stp-stars")) continue;
            for (const r of words.getClientRects())
              if (r.left < card.left + 2)
                out.push(`"${e.textContent}" off the left`);
              else if (r.right > card.right - 2)
                out.push(`"${e.textContent}" off the right`);
          }
          return out;
        });
        expect.soft(found).toEqual([]);
        expect.soft(await layoutProblems(page, { width, height })).toEqual([]);
        await expectMarksWhole(page, name);
      });
    });
  }
