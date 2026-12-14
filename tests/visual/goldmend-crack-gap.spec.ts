import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A Goldmend's cracks keep their distance (lead, 14 Dec: five or six
 * cracks bunched on Lumoth's lap at Stage III read as a scribble, not calm
 * veins): on the whole figure as drawn, from the front, the side and
 * behind, at every stage, two cracks on one part are at least GAP of the
 * shorter one's length apart, edge to edge. Measured on the composed
 * picture's geometry (each crack's light core, mapped through every group
 * and part transform), so it holds whatever the generator does.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
/** Clear room between two cracks, as a share of the shorter one's length. */
const GAP = 0.8;

test("Goldmend cracks on a part keep about a crack's length apart", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.route("**/crack-gap-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/crack-gap-page");
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  type Pair = { key: string; gap: number; need: number };
  const found: { pairs: Pair[]; cracks: number } = await page.evaluate(
    async (root) => {
      const cd = await import(`/@fs${root}/apps/client/src/creature-design.ts`);
      const { SKIN_ART } = await import(
        `/@fs${root}/apps/client/src/skins/skin-art.ts`
      );
      const { GOLDMEND_ART } = await import(
        `/@fs${root}/apps/client/src/skins/goldmend-art.ts`
      );
      const { CRACK } = await import(
        `/@fs${root}/apps/client/src/skins/goldmend-cracks.ts`
      );
      const VIEW = "0 -12 200 202";
      const pairs: Pair[] = [];
      let cracks = 0;
      for (const skin of Object.keys(GOLDMEND_ART)) {
        const id = skin.replace(/-goldmend$/, "");
        const core = SKIN_ART[skin].pattern.color2;
        for (const dir of ["down", "left", "up"])
          for (const stage of [1, 2, 3]) {
            document.body.innerHTML = cd
              .creatureSvgRenderer(id, dir, "normal", { skin, stage })(
                undefined,
                VIEW,
              )
              .replace("<svg", '<svg width="200" height="202"');
            const svg = document.querySelector("svg")!;
            const toView = svg.getScreenCTM()!.inverse();
            const lines = new Map<
              string,
              { pts: DOMPoint[]; len: number; scale: number }[]
            >();
            for (const path of document.querySelectorAll<SVGPathElement>(
              `[data-crack] path[fill="${core}"]`,
            )) {
              const part = path
                .closest("[data-crack]")!
                .getAttribute("data-crack")!;
              const m = toView.multiply(path.getScreenCTM()!);
              const scale = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
              const total = path.getTotalLength();
              const pts: DOMPoint[] = [];
              for (let s = 0; s <= total; s += 1)
                pts.push(path.getPointAtLength(s).matrixTransform(m));
              // The core is the line traced out and back: half its outline.
              const line = { pts, len: (total / 2) * scale, scale };
              lines.set(part, [...(lines.get(part) ?? []), line]);
              cracks++;
            }
            for (const [part, list] of lines)
              for (let i = 0; i < list.length; i++)
                for (let j = i + 1; j < list.length; j++) {
                  const a = list[i],
                    b = list[j];
                  let d = Infinity;
                  for (const p of a.pts)
                    for (const q of b.pts)
                      d = Math.min(d, Math.hypot(p.x - q.x, p.y - q.y));
                  pairs.push({
                    key: `${id} ${dir} ${stage} ${part} #${i}-#${j}`,
                    // Edge to edge: the core's centre past the dark edge.
                    gap: +(d - (CRACK.edge - CRACK.core) * a.scale).toFixed(1),
                    need: +Math.min(a.len, b.len).toFixed(1),
                  });
                }
          }
      }
      return { pairs, cracks };
    },
    ROOT,
  );
  if (process.env.CRACK_GAP_MEASURE)
    console.log(
      found.pairs
        .map((p) => `${p.key}: gap ${p.gap}, shorter ${p.need}`)
        .join("\n"),
    );
  // Something to measure: every Goldmend has cracks.
  expect(found.cracks).toBeGreaterThan(18 * 3 * 3 * 3);
  const bad = found.pairs
    .filter((p) => p.gap < GAP * p.need)
    .map(
      (p) => `${p.key}: ${p.gap} apart, needs ${+(GAP * p.need).toFixed(1)}`,
    );
  expect(bad).toEqual([]);
});
