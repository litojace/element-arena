import { expect, type Page } from "@playwright/test";
import { expectClearance } from "./clearance";
import { expectNoFontFallback } from "./font-fallback";
import { panelMarkRoom } from "./panel-mark-room";
import { STRIP_HEIGHT, marksClip } from "./marks-clip";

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
 * it isn't encoded, sent or decoded. Returns "box: words" for each cut,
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
    const out: {
      x: number;
      y: number;
      w: number;
      box: [number, number, number, number];
      words: string;
    }[] = [];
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
    (await page.screenshot({ animations: "disabled", clip })).toString(
      "base64",
    );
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
  return page.evaluate(
    async ({ shots, strips, clip, strip }) => {
      const pixels = async (src: string) => {
        const img = new Image();
        img.src = `data:image/png;base64,${src}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0);
        return {
          canvas: c,
          data: g.getImageData(0, 0, c.width, c.height).data,
          w: c.width,
          h: c.height,
          scale: img.width / clip.width,
        };
      };
      const [cut, inked, inkedAgain, cleared, cutAgain] = await Promise.all(
        shots.map(pixels),
      );
      // How far apart two pixels are, in their furthest channel.
      const gap = (
        p: Uint8ClampedArray,
        q: Uint8ClampedArray,
        i: number,
        j = i,
      ) =>
        Math.max(
          Math.abs(p[i] - q[j]),
          Math.abs(p[i + 1] - q[j + 1]),
          Math.abs(p[i + 2] - q[j + 2]),
        );
      // Pixels apart by more than a quarter of the scale in some channel
      // (smoothing alone moves a pixel by less).
      const apart = (
        p: Uint8ClampedArray,
        q: Uint8ClampedArray,
        i: number,
        j = i,
      ) => gap(p, q, i, j) > 64;
      // Apart by half the scale: solid ink, not an edge's smoothing. It
      // weighs two: at 10 px on a plain screen the whole acute of Ế is one
      // solid pixel ("CHẾ" read "CHÊ" in the Lobby's status card, 23 Dec).
      const SOLID = 128;
      const k = cut.scale;
      // Screen pixels (at its scale) to the clipped pictures' index, or -1
      // outside them.
      const [ox, oy] = [Math.round(clip.x * k), Math.round(clip.y * k)];
      const at = (x: number, y: number) => {
        const [cx, cy] = [x - ox, y - oy];
        if (cx < 0 || cy < 0 || cx >= cut.w || cy >= cut.h) return -1;
        return (cy * cut.w + cx) * 4;
      };
      const found: string[] = [];
      const seen: string[] = [];
      // A box's own words, shown all along (ink that clearing the words
      // takes away), inside another lifted box: that box's.
      const shown = (i: number) => apart(cut.data, cleared.data, i);
      const inOther = (x: number, y: number, own: number) =>
        strips.some(
          (o, j) =>
            j !== own &&
            x >= o.box[0] * k &&
            x < o.box[2] * k &&
            y >= o.box[1] * k &&
            y < o.box[3] * k,
        );
      // Two px (at the screen's scale) around a pixel.
      const reach = Math.max(1, Math.round(2 * k));
      const nearOthersInk = (x: number, y: number, own: number) => {
        for (let dy = -reach; dy <= reach; dy++)
          for (let dx = -reach; dx <= reach; dx++) {
            const [nx, ny] = [x + dx, y + dy];
            const j = at(nx, ny);
            if (j < 0) continue;
            if (shown(j) && inOther(nx, ny, own)) return true;
          }
        return false;
      };
      // The box's own words are no neighbour's: Ế's acute, cut off, stands
      // on the circumflex that still shows just under the cut.
      const ownWords = (x: number, y: number, own: number) => {
        const [left, top, right, bottom] = strips[own].box;
        return (
          x >= Math.floor(left * k) &&
          x < right * k &&
          y >= Math.floor(top * k) &&
          y < bottom * k &&
          shown(at(x, y))
        );
      };
      // On the edge of ink that is there with the cut on: a pixel whose
      // neighbour, one screen pixel away, is another colour. The strip is
      // outside the box, so with the cut on none of the box's own words
      // are in it: that ink is a neighbour's. CI's Chromium can draw one
      // letter of a neighbour one screen pixel aside once the box below it
      // is lifted (the Á of the missions card's heading, over its note:
      // #1050), which changes only pixels on that letter's edge. A mark
      // the cut took shows over what was flat, or on its own letter
      // (ownWords).
      const onEdge = (x: number, y: number, own: number) => {
        const i = at(x, y);
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const [nx, ny] = [x + dx, y + dy];
            const j = at(nx, ny);
            if (j < 0 || ownWords(nx, ny, own)) continue;
            if (apart(cut.data, cut.data.subarray(j, j + 4), i, 0)) return true;
          }
        return false;
      };
      for (const [own, s] of strips.entries()) {
        let moving = false;
        let ink = 0;
        const [x0, x1] = [Math.round(s.x * k), Math.round((s.x + s.w) * k)];
        const [y0, y1] = [
          Math.round(Math.max(0, s.y) * k),
          Math.round((s.y + strip) * k),
        ];
        for (let y = y0; y < y1; y++)
          for (let x = x0; x < x1; x++) {
            const i = at(x, y);
            if (
              apart(cut.data, cutAgain.data, i) ||
              apart(inked.data, inkedAgain.data, i)
            )
              moving = true;
            // Shown once the cut lifts, gone again once the words clear:
            // words' ink the cut took. A neighbour's words, there all
            // along, don't count, nor their edges: CI's Chromium smooths a
            // lifted box's letters a little differently, so the edge of
            // the name over the Lobby mode's hint moved into its strip.
            // Nor the edge of any ink there with the cut on (onEdge).
            if (
              apart(cut.data, inked.data, i) &&
              !apart(cut.data, cleared.data, i) &&
              !nearOthersInk(x, y, own) &&
              !onEdge(x, y, own)
            )
              ink += gap(cut.data, inked.data, i) > SOLID ? 2 : 1;
          }
        if (moving || ink < 2 * k * k) continue;
        found.push(`${s.words} (ink ${ink} over ${s.w}x${strip})`);
        seen.push(
          [cut, inked, cleared]
            .map(({ canvas }) => {
              // The box and the strip over it, to look at in a log.
              const out = document.createElement("canvas");
              out.width = Math.min(x1 - x0 + 8, 400);
              out.height = y1 - y0 + 40;
              out
                .getContext("2d")!
                .drawImage(
                  canvas,
                  x0 - 4 - ox,
                  y0 - 4 - oy,
                  out.width,
                  out.height,
                  0,
                  0,
                  out.width,
                  out.height,
                );
              return out.toDataURL();
            })
            .join(" "),
        );
      }
      return { found, seen };
    },
    {
      shots: [cut, inked, inkedAgain, cleared, cutAgain],
      strips,
      clip,
      strip: STRIP_HEIGHT,
    },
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
