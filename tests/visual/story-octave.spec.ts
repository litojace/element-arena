import { expect, test, type Page } from "@playwright/test";
import { OCTAVE } from "../../packages/shared/src/story/octave-game";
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
  { name: "844x390 vi", width: 844, height: 390, phone: true, lang: "vi" },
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
/** DO, MI and TI. */
const SPEAKS_LATE = [0, 2, 6];

/** Where a note can be stopped at: its move is on, or its Keeper speaks. */
type Stop = "move" | "line";

/** Dance until note `note` is there; past the last, until the chord hangs. */
async function danceTo(page: Page, note: number, stop: Stop = "move") {
  await page.evaluate(
    async ([note, stop, see]) => {
      const { arena, step } = (window as any).__floor;
      const { barkAt } = await import("/story-floor-demo.ts");
      let since = Infinity;
      for (let i = 0; i < 2400; i++) {
        const told = arena.snapshot().story.octave;
        if (told.note === note && told.step === "see") since = told.since;
        if (told.note === note && told.step === "do") since = told.since - see;
        if (
          note === 7
            ? told.step === "hang"
            : stop === "line"
              ? barkAt(note, arena.time - since).length
              : told.note === note && told.step === "do"
        )
          return;
        step(1 / 30, "dance");
      }
      throw new Error(`the Octave never came to note ${note}'s ${stop}`);
    },
    [note, stop, OCTAVE.see] as const,
  );
  await page.waitForTimeout(CAMERA_MS);
}
/** The camera has turned to the note's Keeper by then. */
const CAMERA_MS = 1200;

/**
 * What covers the Keeper whose note it is, or its line: a touch button, the
 * HUD's line or notes, the screen's edge; and a head its line is over. Its body is taken narrow (half of
 * it a side), from its feet to the top of its head.
 */
const coveredKeeper = (page: Page, note: number) =>
  page.evaluate(async (note) => {
    const { KEEPER_ROWS } = await import("/story-floor-demo.ts");
    const scene = (window as any).__floorGame.scene.getScene("arena");
    const { aimView: view, scale } = scene;
    const game = scale.canvas.getBoundingClientRect();
    const across = (x: number) =>
      game.left + ((x - view.x) * view.zoomX + scale.width / 2) * scale.zoom;
    const down = (y: number) =>
      game.top + ((y - view.y) * view.zoomY + scale.height / 2) * scale.zoom;
    const { homes, tall } = KEEPER_ROWS[note];
    const HALF = 40;
    const seen = homes.map(
      (home: { x: number; y: number }, i: number) =>
        [
          `body ${i}`,
          {
            left: across(home.x - HALF),
            right: across(home.x + HALF),
            top: down(home.y - tall),
            bottom: down(home.y),
          },
        ] as const,
    );
    // The note before's may still be fading: this one's is the last.
    const lines = [
      ...document.querySelectorAll(".story-word.is-bark > b"),
    ].slice(-1);
    const boxes = [
      ...seen,
      ...lines.map(
        (line) =>
          [`line "${line.textContent}"`, line.getBoundingClientRect()] as const,
      ),
    ];
    const over = [
      ...document.querySelectorAll<HTMLElement>(
        ".touch-buttons > button, .touch-buttons > .touch-context, .touch-pad .joystick, #raid-hud [data-line], #raid-hud .story-notes, #battle-menu",
      ),
    ].filter((el) => el.checkVisibility() && el.getBoundingClientRect().width);
    const problems: string[] = [];
    for (const [name, box] of boxes) {
      if (
        box.left < 0 ||
        box.right > innerWidth ||
        box.top < 0 ||
        box.bottom > innerHeight
      )
        problems.push(`${name} is off the screen`);
      for (const el of over) {
        const o = el.getBoundingClientRect();
        if (
          box.left < o.right &&
          box.right > o.left &&
          box.top < o.bottom &&
          box.bottom > o.top
        )
          problems.push(
            `${name} under ${el.id || el.className || el.dataset.line}`,
          );
      }
    }
    for (const line of lines) {
      const said = line.getBoundingClientRect();
      for (const [name, head] of seen)
        if (
          said.left < head.right &&
          said.right > head.left &&
          said.bottom > head.top + 4
        )
          problems.push(`"${line.textContent}" is over the head of ${name}`);
      const { fontSize, lineHeight } = getComputedStyle(line);
      if (parseFloat(fontSize) < 12)
        problems.push(`"${line.textContent}" is ${fontSize}`);
      const rows = (line as HTMLElement).offsetHeight / parseFloat(lineHeight);
      if (rows > 2.9) problems.push(`"${line.textContent}" on ${rows} rows`);
    }
    return { problems, lines: lines.map((line) => line.textContent) };
  }, note);

/** How far the ring round a note, seen while it is played, is from its name. */
const ringToName = (page: Page, index: number) =>
  page.evaluate((index) => {
    const note = document.querySelectorAll(".story-note")[index];
    const words = document.createRange();
    words.selectNodeContents(note.querySelector("b")!);
    return (
      words.getBoundingClientRect().left -
      note.querySelector(".nr-ring circle")!.getBoundingClientRect().right
    );
  }, index);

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
      // Seven notes danced in real steps: 80 s on a desktop, slower on CI.
      test.setTimeout(240_000);
      const errors = await openFloorRoom(page, size, { scene: "octave" });
      const before = await onceQuiet(page);
      const asked = new Set<string>(),
        said = new Set<string>();
      // The row keeps one place and width however many of its names show.
      const rowAtFirst = (await hud(page)).notes;
      for (let note = 0; note < NOTES; note++) {
        // Three say theirs once you moved; the rest while you still watch.
        const stops: Stop[] = SPEAKS_LATE.includes(note)
          ? ["move", "line"]
          : ["line", "move"];
        for (const stop of stops) {
          await danceTo(page, note, stop);
          const { problems, lines } = await coveredKeeper(page, note);
          expect.soft(problems, `note ${note}'s ${stop}`).toEqual([]);
          if (stop === "line") said.add(lines.at(-1)!);
          await snap(page, info, `octave-${note}-${stop}-${size.name}`);
        }
        const { text, cut, line, notes, gear } = await hud(page);
        asked.add(text!);
        expect(text, `note ${note}`).not.toBe("");
        expect(cut, `"${text}" is cut`).toBe(false);
        expect(line.y, `"${text}" under the notes`).toBeGreaterThanOrEqual(
          notes.b,
        );
        expect(notes.r, "the notes clear the gear").toBeLessThan(gear.x);
        expect(notes, `the row at note ${note}`).toEqual(rowAtFirst);
        expect(
          await ringToName(page, note),
          `note ${note}'s ring`,
        ).toBeGreaterThan(3);
      }
      expect(asked.size).toBe(NOTES);
      expect(said.size, "a line from every Keeper").toBe(NOTES);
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
