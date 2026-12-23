import { expect, type Page } from "@playwright/test";

/**
 * No font fallback (owner, 8 Dec: "check kỹ xem có bị lỗi font ko ... xài
 * font ko bị lỗi xuyên suốt"). Lists every letter on the page drawn in a
 * font the page did not load itself: a Vietnamese Đ, ồ or ộ drawn by the
 * system's sans because only a font's Latin half was loaded (the
 * 20-heritage post, 8 Dec), a Spanish ñ or ¿ in another face, a name in
 * the phone's sans where the theme names Archivo.
 *
 * Two steps. Chromium says which fonts really drew each element's own
 * words (CDP `CSS.getPlatformFontsForNode`); an element that used none but
 * the page's own fonts (`@font-face`) is fine. For one that also used a
 * system font, each of its characters is measured in a canvas in the
 * element's own @font-face families with two different fallbacks behind
 * them: a character those families have draws the same both times, one
 * they lack does not. Spaces and line breaks (which Chromium may hand to a
 * system font) are never letters, so they never count.
 *
 * Only what no Poster font has may use the system's fonts: Chinese,
 * Japanese and Korean (by design: docs/localization.md, "Fonts"; the
 * phone's own CJK fonts, chosen by lang), emoji, and the few symbols in
 * NO_POSTER_GLYPH. Used by the game's language specs (marks-cut.ts,
 * expectMarksWhole) and by the picture generators (make-posts.mjs, the
 * README's and the App Store's pictures, the site's og.jpg):
 * docs/ui-themes.md, "Fonts: no fallback".
 *
 * Chromium only (the visual suite and the generators all run it).
 */

/** Symbols, which no Poster font (Anton, Archivo, Oswald) has beyond a
 * few, so the phone's font draws them: arrows (← → ➜), checks (✓),
 * shapes (▾), chess pieces (♛), maths (∞) and fractions (⅓). Letters,
 * their marks, digits and punctuation are never in it: those are the
 * words this check exists for. */
export const NO_POSTER_GLYPH = /[\p{So}\p{Sm}\p{No}]/u;

/** Characters the system's fonts may draw: CJK scripts and their
 * punctuation, full-width forms, emoji and their joiners. */
const SYSTEM_DRAWS =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}　-〿・ー＀-￯\p{Extended_Pictographic}‍️⃣]/u;

export type FontUse = { family: string; glyphs: number; custom: boolean };
export type Fallback = {
  /** The element's own words, cut to 80 characters. */
  text: string;
  /** Where it sits: tag, id and classes. */
  where: string;
  /** The characters its own fonts lack, so a system font drew them. */
  missing: string;
  /** Its font stack (computed `font-family`). */
  family: string;
  /** Every font that drew a glyph of it, ours (custom) and the system's. */
  fonts: FontUse[];
};

export type FallbackOptions = {
  /** Only text inside this selector (default: the whole page). */
  root?: string;
  /** Characters that may fall back, besides CJK and emoji (default
   * NO_POSTER_GLYPH). */
  allow?: RegExp;
};

const MARK = "data-font-check";

/** How often a page that changes while it is read is read again. */
const READS = 5;
/** Words left the page between marking them and asking for their fonts. */
class PageMoved extends Error {}

/**
 * The elements on the page, as a player sees it, with a letter drawn by a
 * font the page did not load (a system font), beyond what `allow`, CJK and
 * emoji account for. Waits for the page's fonts first.
 *
 * The page goes on while it is read: the loading curtain's status line takes
 * its old words away as new ones come. Such a read says nothing about what
 * is on the page now, so it starts over.
 */
export async function fontFallbacks(
  page: Page,
  opts: FallbackOptions = {},
): Promise<Fallback[]> {
  let moved: PageMoved | undefined;
  for (let read = 0; read < READS; read++)
    try {
      return await readFallbacks(page, opts);
    } catch (error) {
      if (!(error instanceof PageMoved)) throw error;
      moved = error;
    }
  throw new Error(
    `fontFallbacks: ${opts.root ?? "the page"} kept changing over ${READS} reads (last: ${moved?.message})`,
  );
}

/** One read of the page; throws PageMoved when its words changed under it. */
async function readFallbacks(
  page: Page,
  opts: FallbackOptions,
): Promise<Fallback[]> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // Mark each element that has words of its own and can be seen.
  const texts = await page.evaluate(
    ({ root, mark }) => {
      const out: { text: string; where: string }[] = [];
      const scope = root ? document.querySelectorAll(root) : [document.body];
      const seen = new Set<Element>();
      for (const top of Array.from(scope)) {
        const walker = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          if (!el || seen.has(el) || !n.nodeValue?.trim()) continue;
          if (el.closest("script, style, noscript, template, title")) continue;
          if (
            !el.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            })
          )
            continue;
          const r = el.getBoundingClientRect();
          if (r.width < 1 || r.height < 1) continue;
          if (
            r.right < 0 ||
            r.bottom < 0 ||
            r.left > innerWidth ||
            r.top > innerHeight
          )
            continue;
          seen.add(el);
          const own = Array.from(el.childNodes)
            .filter((c) => c.nodeType === Node.TEXT_NODE)
            .map((c) => c.nodeValue)
            .join("")
            .replace(/\s+/g, " ")
            .trim();
          const cls =
            typeof el.className === "string" && el.className.trim()
              ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
              : "";
          el.setAttribute(mark, String(out.length));
          out.push({
            text: own,
            where: `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${cls}`,
          });
        }
      }
      return out;
    },
    { root: opts.root ?? null, mark: MARK },
  );
  if (!texts.length) return [];

  const cdp = await page.context().newCDPSession(page);
  const suspects: { i: number; fonts: FontUse[] }[] = [];
  try {
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
    const { nodeIds } = await cdp.send("DOM.querySelectorAll", {
      nodeId: root.nodeId,
      selector: `[${MARK}]`,
    });
    // Each node's mark, in the order DOM.querySelectorAll lists them
    // (document order, the same as the page's own querySelectorAll), so
    // no round trip per node reads it back.
    const order = await page.evaluate(
      (mark) =>
        Array.from(document.querySelectorAll(`[${mark}]`), (e) =>
          Number(e.getAttribute(mark)),
        ),
      MARK,
    );
    if (order.length !== nodeIds.length)
      throw new PageMoved(
        `${nodeIds.length} marked nodes over CDP but ${order.length} in the page`,
      );
    // Every node's fonts asked at once: CDP answers them in turn, but the
    // round trips overlap instead of adding up (one a node, a few ms each
    // on CI, the whole Lobby behind a modal: about 2 s a screen).
    const used = await Promise.all(
      nodeIds.map((nodeId) =>
        cdp.send("CSS.getPlatformFontsForNode", { nodeId }),
      ),
    ).catch((error: Error) => {
      if (/could not find node/i.test(error.message))
        throw new PageMoved("a marked node left before its fonts were read");
      throw error;
    });
    used.forEach(({ fonts }, k) => {
      if (fonts.every((f) => f.isCustomFont)) return;
      suspects.push({
        i: order[k],
        fonts: fonts.map((f) => ({
          family: f.familyName,
          glyphs: f.glyphCount,
          custom: f.isCustomFont,
        })),
      });
    });
    // Which characters of each suspect its own @font-face families lack.
    const allow = opts.allow ?? NO_POSTER_GLYPH;
    const probed = await page.evaluate(
      async ({ mark, ids, allow, system }) => {
        // tsx (the generators' runner) names inner functions with a helper
        // the page doesn't have; a no-op stands in for it.
        (globalThis as { __name?: unknown }).__name ??= (f: unknown) => f;
        const may = [new RegExp(allow, "u"), new RegExp(system, "u")];
        const ours = new Set<string>();
        document.fonts.forEach((f) =>
          ours.add(f.family.replace(/^["']|["']$/g, "")),
        );
        const canvas = document.createElement("canvas").getContext("2d")!;
        const shape = (font: string, c: string) => {
          canvas.font = font;
          const m = canvas.measureText(c);
          return [
            m.width,
            m.actualBoundingBoxLeft,
            m.actualBoundingBoxRight,
            m.actualBoundingBoxAscent,
            m.actualBoundingBoxDescent,
          ].join();
        };
        const out: { missing: string; family: string }[] = [];
        for (const i of ids) {
          const el = document.querySelector(`[${mark}="${i}"]`);
          if (!el) return null;
          const cs = getComputedStyle(el);
          let text = Array.from(el.childNodes)
            .filter((c) => c.nodeType === Node.TEXT_NODE)
            .map((c) => c.nodeValue)
            .join("");
          const lang =
            (el.closest("[lang]") as HTMLElement | null)?.lang || undefined;
          if (cs.textTransform === "uppercase")
            text = text.toLocaleUpperCase(lang);
          else if (cs.textTransform === "lowercase")
            text = text.toLocaleLowerCase(lang);
          const stack = cs.fontFamily
            .split(",")
            .map((f) => f.trim().replace(/^["']|["']$/g, ""))
            .filter((f) => ours.has(f))
            .map((f) => JSON.stringify(f))
            .join(", ");
          const chars = Array.from(
            new Set(Array.from(text.normalize("NFC"))),
          ).filter((c) => /\S/u.test(c) && !may.some((r) => r.test(c)));
          let missing = "";
          if (!stack) missing = chars.join("");
          else {
            const base = `${cs.fontStyle} ${cs.fontWeight} 40px ${stack}`;
            await Promise.all(
              chars.map((c) => document.fonts.load(base, c).catch(() => [])),
            );
            for (const c of chars)
              if (shape(`${base}, monospace`, c) !== shape(`${base}, serif`, c))
                missing += c;
          }
          out.push({ missing, family: cs.fontFamily });
        }
        return out;
      },
      {
        mark: MARK,
        ids: suspects.map((s) => s.i),
        allow: allow.source,
        system: SYSTEM_DRAWS.source,
      },
    );
    if (!probed)
      throw new PageMoved(
        "a marked node left before its letters were measured",
      );
    return suspects.flatMap((s, k) =>
      probed[k].missing
        ? [
            {
              text: texts[s.i].text.slice(0, 80),
              where: texts[s.i].where,
              missing: probed[k].missing,
              family: probed[k].family,
              fonts: s.fonts,
            },
          ]
        : [],
    );
  } finally {
    await page
      .evaluate(
        (mark) =>
          document
            .querySelectorAll(`[${mark}]`)
            .forEach((e) => e.removeAttribute(mark)),
        MARK,
      )
      .catch(() => undefined);
    await cdp.detach().catch(() => undefined);
  }
}

/** One line a person can read: where, the words, the letters that fell
 * back and what drew them. */
export function describeFallback(f: Fallback): string {
  const fonts = f.fonts
    .map((u) => `${u.family}${u.custom ? "" : " (system)"} ×${u.glyphs}`)
    .join(", ");
  return `${f.where} "${f.text}": "${f.missing}" not in ${f.family} (drawn by ${fonts})`;
}

/**
 * Fails (softly: the spec goes on) when any text on the page fell back to
 * a system font. `name` says which screen, as marks-cut's checks do.
 */
export async function expectNoFontFallback(
  page: Page,
  name: string,
  opts?: FallbackOptions,
) {
  const found = await fontFallbacks(page, opts);
  expect
    .soft(found.map(describeFallback), `${name}: text drawn in a fallback font`)
    .toEqual([]);
}

/**
 * For the picture generators: throws, so a bake stops before it writes a
 * picture with a fallback letter in it.
 */
export async function assertNoFontFallback(
  page: Page,
  name: string,
  opts?: FallbackOptions,
) {
  const found = await fontFallbacks(page, opts);
  if (found.length)
    throw new Error(
      `${name}: text drawn in a fallback font (load the font's missing subset, docs/ui-themes.md "Fonts: no fallback"):\n  ` +
        found.map(describeFallback).join("\n  "),
    );
}
