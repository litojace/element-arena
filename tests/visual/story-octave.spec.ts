import { expect, test, type Page } from "@playwright/test";
import { snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { madeAndFetched, onceQuiet, openFloorRoom } from "./story-floor-room";

/*
 * The Octave (docs/story/finale.md, "T4") in the real battle scene, on the
 * real story room, danced clean from DO to the chord that hangs: every line
 * fits, nobody's face is under your name, nothing is made or fetched while
 * it runs, and all seven notes stand on the floor at its end.
 */
const SIZES = [
  { name: "667x375 vi", width: 667, height: 375, phone: true, lang: "vi" },
  { name: "667x375 es", width: 667, height: 375, phone: true, lang: "es" },
  {
    name: "852x393 ja",
    width: 852,
    height: 393,
    phone: true,
    lang: "ja",
    island: true,
  },
  { name: "desktop en", width: 1440, height: 900, phone: false, lang: "en" },
] as const;
const NOTES = 7;

/** Dance until note `note`'s move is on; past the last, until the chord hangs. */
async function danceTo(page: Page, note: number) {
  await page.evaluate((note) => {
    const { arena, step } = (window as any).__floor;
    for (let i = 0; i < 2400; i++) {
      const told = arena.snapshot().story.octave;
      if (
        note === 7
          ? told.step === "hang"
          : told.note === note && told.step === "do"
      )
        return;
      step(1 / 30, "dance");
    }
    throw new Error(`the Octave never came to note ${note}`);
  }, note);
  await page.waitForTimeout(350);
}

/** The HUD: its line, the row of notes and the gear, as boxes. */
const hud = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => {
      const r = document.querySelector(selector)!.getBoundingClientRect();
      return { x: r.x, y: r.y, r: r.right, b: r.bottom };
    };
    const line = document.querySelector<HTMLElement>("#raid-hud [data-line]")!;
    return {
      text: line.textContent,
      cut: line.scrollWidth > line.clientWidth + 1,
      line: box("#raid-hud [data-line]"),
      notes: box("#raid-hud .story-notes"),
      gear: box("#battle-menu"),
    };
  });

for (const size of SIZES)
  test.describe(size.name, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      hasTouch: size.phone,
      isMobile: size.phone,
    });
    test("seven notes, one after another, and the chord", async ({
      page,
    }, info) => {
      const errors = await openFloorRoom(page, size, { scene: "octave" });
      const before = await onceQuiet(page);
      const asked = new Set<string>();
      for (let note = 0; note < NOTES; note++) {
        await danceTo(page, note);
        const { text, cut, line, notes, gear } = await hud(page);
        asked.add(text!);
        expect(text, `note ${note}`).not.toBe("");
        expect(cut, `"${text}" is cut`).toBe(false);
        expect(line.y, `"${text}" under the notes`).toBeGreaterThanOrEqual(
          notes.b,
        );
        expect(notes.r, "the notes clear the gear").toBeLessThan(gear.x);
        await snap(page, info, `octave-${note}-${size.name}`);
      }
      expect(asked.size).toBe(NOTES);
      await expect(page.locator(".battle-nameplate.is-mine")).toBeHidden();
      await danceTo(page, NOTES);
      await expect(
        page.locator('#raid-hud .story-note[data-lit="yes"]'),
      ).toHaveCount(NOTES);
      await expect(page.locator("#raid-hud .story-note").last()).toHaveText(
        "?",
      );
      const standing = await page.evaluate(
        () =>
          (window as any).__floorGame.scene
            .getScenes(true)
            .flatMap((s: any) => s.children.list)
            .filter((o: any) => o.texture?.key === "story-notes" && o.visible)
            .length,
      );
      expect(standing).toBe(NOTES);
      await snap(page, info, `octave-hang-${size.name}`);
      await expectMarksWhole(page, `The Octave ${size.name}`);
      expect(await madeAndFetched(page)).toEqual(before);
      expect(errors).toEqual([]);
    });
  });
