import { expect, type Page } from "@playwright/test";

/**
 * Stacked words never touch (owner, 6 Dec 2026: "phần chữ level của skin
 * đang bị tên skin che xíu, cho thêm clearance đi": the skin's big name
 * covered a little of the rarity line above it). A heading in the display
 * font (Anton; Oswald in Vietnamese) draws its marks above its line box: a
 * capital with two marks (Ỗ, Ắ) reaches about 1.2 em over its baseline. A
 * box that gives them room inside and takes it back with a negative margin
 * (themes/poster/vietnamese.css) keeps them whole, but they then rise into
 * whatever sits right above. The same goes for marks below (Ọ, Ụ) and
 * descenders, into what sits right below.
 *
 * For each heading in the display font on screen, this finds the ink's
 * real top and bottom from the font's own measures (canvas measureText:
 * the glyphs' ink against the font's box, which is what a text range's
 * rectangle is), and the ink of the element just above and just below it
 * (its words and its painted boxes, not its empty padding). A heading's ink
 * must stay at least 1 px clear of both. Returns one line per touch.
 */
export async function clearanceProblems(page: Page): Promise<string[]> {
  return (await clearanceFound(page)).map((f) => f.problem);
}

type Found = {
  problem: string;
  box: { x: number; y: number; width: number; height: number };
  debug?: string;
};

async function clearanceFound(page: Page): Promise<Found[]> {
  return page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const display = root
      .getPropertyValue("--font-display")
      .split(",")
      .map((f) =>
        f
          .trim()
          .replace(/^["']|["']$/g, "")
          .toLowerCase(),
      )
      .filter(Boolean);
    if (!display.length) return [];
    const first = (family: string) =>
      family
        .split(",")[0]
        .trim()
        .replace(/^["']|["']$/g, "")
        .toLowerCase();
    const canvas = document.createElement("canvas").getContext("2d")!;
    const visible = (el: Element) => {
      if (el.closest("[hidden], .sr-only, [aria-hidden='true'] svg"))
        return false;
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0)
        return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const name = (el: Element) =>
      `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${[...el.classList]
        .slice(0, 2)
        .map((c) => `.${c}`)
        .join("")}`;
    /** Where a text node's letters really are. Its range's rectangle is
     *  the font's box, rounded, and Chrome places the baseline inside the
     *  line on its own; so an empty inline-block, whose bottom sits on the
     *  baseline, finds the first and last line's baseline, and the glyphs'
     *  own height above and below it comes from the canvas, measured ten
     *  times larger (its numbers are whole pixels). */
    const textInk = (n: Text) => {
      const el = n.parentElement!;
      const s = getComputedStyle(el);
      let text = n.textContent!.trim();
      if (s.textTransform === "uppercase") text = text.toUpperCase();
      const size = parseFloat(s.fontSize);
      canvas.font = `${s.fontStyle} ${s.fontWeight} ${size * 10}px ${s.fontFamily}`;
      const m = canvas.measureText(text);
      const baseline = (before: boolean) => {
        const probe = document.createElement("span");
        probe.style.cssText =
          "display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline";
        // In a flex or grid row the text is an item of its own: a plain
        // span around it keeps the probe on the text's line.
        if (!/flex|grid/.test(getComputedStyle(n.parentElement!).display)) {
          n.parentNode!.insertBefore(probe, before ? n : n.nextSibling);
          const y = probe.getBoundingClientRect().bottom;
          probe.remove();
          return y;
        }
        const wrap = document.createElement("span");
        n.parentNode!.insertBefore(wrap, n);
        wrap.append(n);
        if (before) wrap.prepend(probe);
        else wrap.append(probe);
        const y = probe.getBoundingClientRect().bottom;
        wrap.replaceWith(n);
        return y;
      };
      const range = document.createRange();
      range.selectNodeContents(n);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      // A name cut with "…" ends at its box: the rest of it isn't drawn.
      const box = el.getBoundingClientRect();
      const [from, to] =
        s.textOverflow === "ellipsis" && s.overflowX !== "visible"
          ? [box.left, box.right]
          : [-Infinity, Infinity];
      return {
        top: baseline(true) - m.actualBoundingBoxAscent / 10,
        bottom: baseline(false) + m.actualBoundingBoxDescent / 10,
        left: Math.max(from, Math.min(...rects.map((r) => r.left))),
        right: Math.min(to, Math.max(...rects.map((r) => r.right))),
      };
    };
    /** An element's own words (its direct text nodes). */
    const ownText = (el: Element) =>
      [...el.childNodes].filter(
        (n): n is Text => n.nodeType === 3 && !!n.textContent?.trim(),
      );
    type Box = { top: number; bottom: number; left: number; right: number };
    /** Where an element's ink is: its words' letters, its painted boxes,
     *  its pictures; not its empty padding or margin. */
    const inkRects = (el: Element) => {
      const out: Box[] = [];
      const walk = (e: Element) => {
        if (!visible(e)) return;
        const s = getComputedStyle(e);
        const painted =
          (s.backgroundColor !== "rgba(0, 0, 0, 0)" &&
            s.backgroundColor !== "transparent") ||
          s.backgroundImage !== "none" ||
          parseFloat(s.borderTopWidth) > 0 ||
          parseFloat(s.borderBottomWidth) > 0 ||
          /^(IMG|SVG|CANVAS|svg)$/.test(e.tagName);
        if (painted) {
          out.push(e.getBoundingClientRect());
          return;
        }
        for (const t of ownText(e)) out.push(textInk(t));
        for (const c of e.children) walk(c);
      };
      walk(el);
      return out;
    };
    /** The visible element next to `el` (its own sibling, or its
     *  ancestor's) in normal flow, above (-1) or below (+1). */
    const neighbour = (el: Element, dir: -1 | 1) => {
      for (
        let n: Element | null = el;
        n && n !== document.body;
        n = n.parentElement
      ) {
        const s = getComputedStyle(n);
        if (s.position === "absolute" || s.position === "fixed") return null;
        let sib = dir < 0 ? n.previousElementSibling : n.nextElementSibling;
        while (sib) {
          const ss = getComputedStyle(sib);
          if (
            visible(sib) &&
            ss.position !== "absolute" &&
            ss.position !== "fixed"
          )
            // A list that scrolls slides under its heading on purpose.
            return /auto|scroll/.test(ss.overflowY) ? null : sib;
          sib = dir < 0 ? sib.previousElementSibling : sib.nextElementSibling;
        }
        // A row's own neighbours are its parent's only in a column.
        const p = n.parentElement;
        if (!p) return null;
        const ps = getComputedStyle(p);
        if (
          ps.display.includes("flex") &&
          !ps.flexDirection.startsWith("column")
        )
          return null;
      }
      return null;
    };
    // A tilted card (the Lobby's) would measure by its tilted box, taller
    // than its words: lay tilted things flat while measuring (at once: the
    // card eases its transform).
    const flat: [HTMLElement, string, string][] = [];
    for (const e of document.querySelectorAll<HTMLElement>("body *")) {
      const t = getComputedStyle(e).transform;
      const m = /^matrix\(([^)]*)\)/.exec(t);
      if (
        m &&
        m[1]
          .split(",")
          .map(Number)
          .some((v, i) => (i === 1 || i === 2) && Math.abs(v) > 1e-6)
      ) {
        flat.push([e, e.style.transform, e.style.transition]);
        e.style.setProperty("transition", "none", "important");
        e.style.setProperty("transform", "none", "important");
      }
    }
    const out: {
      problem: string;
      box: { x: number; y: number; width: number; height: number };
      debug: string;
    }[] = [];
    const around = (top: number, bottom: number, l: number, r: number) => ({
      x: Math.max(0, l - 12),
      y: Math.max(0, top - 12),
      width: r - l + 24,
      height: bottom - top + 24,
    });
    const dbg = (el: Element, o: Element) => {
      const a = getComputedStyle(el),
        b = getComputedStyle(o),
        p = getComputedStyle(el.parentElement!);
      return `fs ${a.fontSize} lh ${a.lineHeight} mt ${a.marginTop} pt ${a.paddingTop} mb ${a.marginBottom} | other mt ${b.marginTop} mb ${b.marginBottom} | parent ${el.parentElement!.className} ${p.display} gap ${p.rowGap}`;
    };
    for (const el of document.querySelectorAll("body *")) {
      const texts = ownText(el);
      if (!texts.length || !visible(el)) continue;
      const s = getComputedStyle(el);
      if (parseFloat(s.fontSize) < 16 || !display.includes(first(s.fontFamily)))
        continue;
      const inks = texts.map(textInk);
      const inkTop = Math.min(...inks.map((i) => i.top));
      const inkBottom = Math.max(...inks.map((i) => i.bottom));
      if (inkBottom < 0 || inkTop > innerHeight) continue;
      const left = Math.min(...inks.map((i) => i.left)),
        right = Math.max(...inks.map((i) => i.right));
      let text = texts
        .map((t) => t.textContent)
        .join("")
        .trim();
      if (s.textTransform === "uppercase") text = text.toUpperCase();
      const across = (r: Box) => r.right > left + 1 && r.left < right - 1;
      const above = neighbour(el, -1);
      if (above) {
        const ink = inkRects(above).filter((r) => across(r) && r.top < inkTop);
        const bottom = Math.max(...ink.map((r) => r.bottom), -Infinity);
        if (bottom > inkTop - 1)
          out.push({
            problem: `"${text}" (${name(el)}) rises into ${name(above)}: ${(bottom - inkTop + 1).toFixed(1)} px short`,
            box: around(inkTop - 20, inkBottom, left, right),
            debug: dbg(el, above),
          });
      }
      const below = neighbour(el, 1);
      if (below) {
        const ink = inkRects(below).filter(
          (r) => across(r) && r.bottom > inkBottom,
        );
        const top = Math.min(...ink.map((r) => r.top), Infinity);
        if (top < inkBottom + 1)
          out.push({
            problem: `"${text}" (${name(el)}) hangs into ${name(below)}: ${(inkBottom + 1 - top).toFixed(1)} px short`,
            box: around(inkTop, inkBottom + 20, left, right),
            debug: dbg(el, below),
          });
      }
    }
    for (const [e, transform, transition] of flat) {
      e.style.removeProperty("transform");
      if (transform) e.style.transform = transform;
      void e.offsetWidth;
      e.style.removeProperty("transition");
      if (transition) e.style.transition = transition;
    }
    return out;
  });
}

/** CLEARANCE_SHOTS=<folder> saves a close-up of each touch to look at. */
export async function expectClearance(page: Page, name: string) {
  const found = await clearanceFound(page);
  const dir = process.env.CLEARANCE_SHOTS;
  if (dir)
    for (const [i, f] of found.entries())
      await page
        .screenshot({ path: `${dir}/${name}-${i}.png`, clip: f.box })
        .catch(() => {});
  expect
    .soft(
      found.map((f) =>
        process.env.CLEARANCE_DEBUG ? `${f.problem} [${f.debug}]` : f.problem,
      ),
      `${name}: stacked words touch`,
    )
    .toEqual([]);
}
