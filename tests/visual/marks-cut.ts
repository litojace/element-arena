import { expect, type Page } from "@playwright/test";
import { expectClearance } from "./clearance";
import { expectNoFontFallback } from "./font-fallback";
import { panelMarkRoom } from "./panel-mark-room";
import { STRIP_HEIGHT, marksClip } from "./marks-clip";
import { judgeMarks, type JudgedStrip } from "./marks-judge";
import { decodePng } from "./png";

/**
 * Vietnamese marks cut off by their box (owner, 4 Dec 2026: "CHẶNG KẾ TIẾP"
 * read "CHẠNG KE TIEP"). A capital with two marks reaches about 1.2 em over
 * its baseline, above a tight line, and a box that cuts its overflow (for
 * its "…", a line clamp, a band) cut the marks with it. The ink is outside
 * the box, so scrollHeight never sees it: this looks at the pixels.
 *
 * The boxes that cut and hold Vietnamese words with little room above them
 * have their cut lifted upward only (sides and foot stay cut, so nothing
 * spills sideways into a neighbour's strip). The screen is captured as it
 * is, lifted (twice), lifted with those boxes' words made clear, and as it
 * is again (a strip that changes on its own, something moving such as the
 * Lobby fighter's canvas, is skipped). Ink in
 * the 7 px strip (STRIP_HEIGHT) above a box that shows once lifted and goes once its
 * words clear is what the cut took, unless it is on the edge of ink that
 * was there all along (a neighbour's letter, drawn a pixel aside). A box
 * behind something solid, or scrolled out of its list, is not judged: its
 * words don't show. Five
 * screenshots a screen, however many boxes (CI's renderer is slow), each
 * clipped to the one rectangle round every strip and the pixels judged
 * next to it (`marksClip`): the rest of the screen is never looked at, so
 * it isn't encoded, sent or decoded. The pixels are
 * judged in Node (marks-judge.ts). Returns "box: words" for each cut,
 * and the pictures it judged.
 */
export async function marksCut(
  page: Page,
): Promise<{ found: string[]; seen: string[] }> {
  const strips = await page.evaluate((strip) => {
    const MARKED = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/;
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const boxes = new Set<HTMLElement>();
    // Behind something solid (a comic or a panel over the Lobby): the
    // player can't see the box's words, and the pixels over it are that
    // thing's. A live comic panel lay over the Lobby's open seat ("Mời")
    // and its moving art read as cut ink (main's full run 51064847902,
    // 22 Dec). Solid is a plain background colour with no see-through, on
    // something that spans the box and its strip and is drawn over them. A
    // dimming scrim is not: the words behind it still show. A box that
    // takes no taps (a HUD label over the court) is never in the hit
    // test's list, so it is always judged.
    const solid = (e: Element) => {
      // "rgba(0, 0, 0, 0.5)", or "oklch(0.2 0.1 30 / 0.5)" and its kin.
      const alpha = (colour: string) => {
        const slash = colour.split("/")[1];
        if (slash) return parseFloat(slash);
        const m = colour.match(/[\d.]+/g) ?? [];
        return colour.startsWith("rgba") ? Number(m[3]) : 1;
      };
      if (alpha(getComputedStyle(e).backgroundColor) < 0.99) return false;
      for (let a: Element | null = e; a; a = a.parentElement)
        if (Number(getComputedStyle(a).opacity) < 0.99) return false;
      return true;
    };
    const covered = (box: HTMLElement, strip: number) => {
      const r = box.getBoundingClientRect();
      const over = document.elementsFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
      const own = over.findIndex((e) => box.contains(e) || e.contains(box));
      if (own < 0) return false;
      return over.slice(0, own).some((e) => {
        const c = e.getBoundingClientRect();
        return (
          c.left <= r.left &&
          c.right >= r.right &&
          c.top <= r.top - strip &&
          c.bottom >= r.bottom &&
          solid(e)
        );
      });
    };
    // Scrolled out of its list: the box's top edge, where a cut mark would
    // show, is past the list's, so the pixels there are whatever lies
    // outside it. Tiles under the Wardrobe's fold sat over the Plaza's grass,
    // and a butterfly flying by read as cut ink (#1690, 24 Dec).
    const scrolledAway = (box: HTMLElement) => {
      const { top } = box.getBoundingClientRect();
      for (let a = box.parentElement; a; a = a.parentElement) {
        if (!/auto|scroll/.test(getComputedStyle(a).overflowY)) continue;
        const list = a.getBoundingClientRect();
        if (top <= list.top || top >= list.bottom) return true;
      }
      return false;
    };
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!MARKED.test(t.textContent ?? "")) continue;
      const el = t.parentElement;
      if (!el || el.closest("[hidden], .sr-only")) continue;
      for (let a: HTMLElement | null = el; a && a !== document.body;) {
        const s = getComputedStyle(a);
        // A scroller's words are cut where it scrolls them, not by a box.
        if (/auto|scroll/.test(s.overflowY)) break;
        if (
          s.overflowY !== "visible" ||
          s.overflowX !== "visible" ||
          s.clipPath !== "none"
        ) {
          const r = a.getBoundingClientRect();
          // Only boxes of a line or two, with a strip above them on screen.
          if (r.width < 2 || r.height < 2 || r.height > 80) break;
          if (r.top < 8 || r.top > innerHeight) break;
          // Room between the cut and the words' first line: a mark rises
          // at most ~0.35 em over a line's top (Archivo; Oswald and Anton
          // less), so a box with more room cannot cut one.
          const range = document.createRange();
          range.selectNodeContents(t);
          const line = Array.from(range.getClientRects()).find(
            (x) => x.width > 0,
          );
          if (!line) break;
          const size = parseFloat(getComputedStyle(el).fontSize);
          if (line.top - (r.top + a.clientTop) < 0.35 * size + 1) boxes.add(a);
          break;
        }
        a = a.parentElement;
      }
    }
    const out: JudgedStrip[] = [];
    for (const b of boxes) {
      const r = b.getBoundingClientRect();
      const x = Math.max(0, Math.round(r.left));
      const w = Math.min(innerWidth, Math.round(r.right)) - x;
      if (w < 1 || covered(b, strip) || scrolledAway(b)) continue;
      b.dataset.marksBox = "";
      out.push({
        x,
        y: Math.round(r.top) - strip,
        w,
        box: [r.left, r.top, r.right, r.bottom],
        words: `${b.tagName.toLowerCase()}.${String(b.className).trim().replace(/\s+/g, ".")}: ${(b.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40)}`,
      });
    }
    return out;
  }, STRIP_HEIGHT);
  if (!strips.length) return { found: [], seen: [] };
  const clip = marksClip(
    strips,
    await page.evaluate(() => ({ width: innerWidth, height: innerHeight })),
  );
  const lifted = "[data-marks-lift]";
  const clear = `:root[data-marks-clear] ${lifted}`;
  const style = await page.addStyleTag({
    content: `${lifted} { overflow: visible !important; clip-path: inset(-1em 0 0 0) !important; }
      ${clear}, ${clear} *, ${clear}::before, ${clear}::after, ${clear} *::before, ${clear} *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }`,
  });
  const shot = async () =>
    decodePng(await page.screenshot({ animations: "disabled", clip }));
  const lift = (on: boolean) =>
    page.evaluate((on) => {
      for (const e of document.querySelectorAll<HTMLElement>(
        "[data-marks-box]",
      ))
        if (on) e.dataset.marksLift = "";
        else delete e.dataset.marksLift;
    }, on);
  const cut = await shot();
  await lift(true);
  const inked = await shot();
  const inkedAgain = await shot();
  await page.evaluate(() => (document.documentElement.dataset.marksClear = ""));
  const cleared = await shot();
  await page.evaluate(() => delete document.documentElement.dataset.marksClear);
  await lift(false);
  const cutAgain = await shot();
  await page.evaluate(() =>
    document
      .querySelectorAll<HTMLElement>("[data-marks-box]")
      .forEach((e) => delete e.dataset.marksBox),
  );
  await style.evaluate((e) => e.remove());
  return judgeMarks(
    { cut, inked, inkedAgain, cleared, cutAgain },
    strips,
    clip,
    STRIP_HEIGHT,
  );
}

/**
 * In a Vietnamese game, no mark cut off on this screen (a soft check, so
 * the spec goes on to its other screens). In every language: headings keep
 * their clearance and no text falls back to a system font.
 */
export async function expectMarksWhole(page: Page, name: string) {
  // Every language: a heading's marks and descenders stay clear of the
  // words above and below it (clearance.ts).
  await expectClearance(page, name);
  // Every language: no word drawn in a font the theme didn't name (a
  // Vietnamese mark or a Spanish ñ in the system's sans; font-fallback.ts).
  await expectNoFontFallback(page, name);
  const lang = await page.evaluate(() => document.documentElement.lang);
  if (lang !== "vi") return;
  // A tall box, which marksCut leaves out: a masthead cut by its panel.
  expect
    .soft(
      (await panelMarkRoom(page)).filter(({ room }) => room < 0),
      `${name}: marks cut by the panel's top edge`,
    )
    .toEqual([]);
  const { found, seen } = await marksCut(page);
  // On CI, where the screens can't be opened, each finding's pictures (as
  // it is, lifted, lifted with its words clear) go to the log as PNG data.
  if (process.env.CI)
    found.forEach((f, i) => console.log(`MARKS ${name} ${f} ${seen[i]}`));
  expect.soft(found, `${name}: Vietnamese marks cut`).toEqual([]);
}
