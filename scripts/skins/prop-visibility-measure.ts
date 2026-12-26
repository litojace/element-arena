import type { Page } from "@playwright/test";

/**
 * How much of each costume piece the champion's own head and body leave in
 * sight (owner, 15 Dec: Voltkit's star lantern vanished behind its head in
 * profile, "many champions also have their accessories hidden"). Each piece
 * (every element matching `pieces`: a `.skin-accessory` group, one per
 * `Kit.put` in creature-design.ts, or a marked `[data-prop]`) is drawn
 * alone, then the champion bare with and without it (the costume's other
 * pieces left out, so a Legendary's detail drawn over its Epic piece is not
 * counted as hiding it), and the pixels it changes are the ones that show.
 * Used by scripts/skins/prop-visibility.ts (the audit) and
 * tests/visual/prop-visibility.spec.ts.
 */
export interface PieceSeen {
  /** Which picture (skin and view) and the piece's index in it. */
  key: string;
  index: number;
  /** The rig part the piece is drawn on. */
  part: string;
  /** Pixels the piece covers alone, and the share of them that show. */
  area: number;
  shown: number;
  /** The piece's `data-prop` name, when it marks itself as a held prop. */
  prop: string | null;
}

/** Measures every piece of each picture, in the page (any blank page). */
export async function measurePieces(
  page: Page,
  pictures: { key: string; svg: string }[],
  pieces = ".skin-accessory",
  size = 400,
): Promise<PieceSeen[]> {
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  return page.evaluate(
    async ({ pictures, pieces, size }) => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      const pixels = async (svg: string) => {
        const im = new Image();
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        await im.decode();
        g.clearRect(0, 0, size, size);
        g.drawImage(im, 0, 0, size, size);
        return g.getImageData(0, 0, size, size).data;
      };
      const out: {
        key: string;
        index: number;
        part: string;
        area: number;
        shown: number;
        prop: string | null;
      }[] = [];
      const xml = new XMLSerializer();
      for (const { key, svg } of pictures) {
        const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
        const root = doc.documentElement;
        if (!root.getAttribute("xmlns"))
          root.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        const costume = [...root.querySelectorAll(".skin-accessory")];
        const groups = [...root.querySelectorAll(pieces)];
        // The champion bare: every costume piece left out.
        for (const el of costume) el.setAttribute("display", "none");
        const bare = await pixels(xml.serializeToString(root));
        for (const [index, el] of groups.entries()) {
          const part =
            el.closest("[class^=fighter-]")?.getAttribute("class")?.slice(8) ??
            "";
          // The piece's own costume group back in, and in it only the piece.
          const own = el.closest(".skin-accessory") ?? el;
          own.removeAttribute("display");
          for (const x of own.querySelectorAll("[data-prop]"))
            if (x !== el && !x.contains(el) && !el.contains(x))
              x.setAttribute("display", "none");
          const whole = await pixels(xml.serializeToString(root));
          // Alone: everything hidden but this piece (visibility inherits,
          // and a child may set it back).
          root.setAttribute("visibility", "hidden");
          el.setAttribute("visibility", "visible");
          const alone = await pixels(xml.serializeToString(root));
          root.removeAttribute("visibility");
          el.removeAttribute("visibility");
          for (const x of own.querySelectorAll("[data-prop]"))
            x.removeAttribute("display");
          own.setAttribute("display", "none");
          const without = bare;
          let area = 0,
            shown = 0;
          for (let i = 0; i < alone.length; i += 4) {
            if (alone[i + 3] < 128) continue;
            area++;
            const d =
              Math.abs(whole[i] - without[i]) +
              Math.abs(whole[i + 1] - without[i + 1]) +
              Math.abs(whole[i + 2] - without[i + 2]) +
              Math.abs(whole[i + 3] - without[i + 3]);
            if (d > 24) shown++;
          }
          const prop =
            el.getAttribute("data-prop") ??
            el.querySelector("[data-prop]")?.getAttribute("data-prop") ??
            null;
          out.push({
            key,
            index,
            part,
            area,
            shown: area ? shown / area : 1,
            prop,
          });
        }
      }
      return out;
    },
    { pictures, pieces, size },
  );
}
