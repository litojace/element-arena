/**
 * Casts every champion in gold for the Hall of Fame victory: draws its front
 * view, sorts it into six tones of gold by how light it is there, and keeps
 * the patches of each tone as flat shapes (trace.ts).
 *
 *   npx tsx scripts/statue-art/make.ts [champion …]
 *
 * Run it again when a champion's own art changes: tests/unit/gold-statue.test.ts
 * says when a statue no longer matches it.
 */
import { writeFileSync } from "node:fs";
import { chromium, type Page } from "playwright";
import { format } from "prettier";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { mark } from "../../apps/client/src/skins/signature/statues/mark";
import { PATCHES } from "../../apps/client/src/skins/signature/statues/patches.data";
import { largestPart, traced, withoutSpecks, type Patch } from "./trace";

const OUT = "apps/client/src/skins/signature/statues/patches.data.ts";
/** Pixels an art unit, and the room round the 200-unit art. */
const PX = 3;
const ROOM = { left: 30, top: 40, size: 260 };
const WIDE = ROOM.size * PX;
/** Patches under this many pixels join the one round them. */
const SPECK = 54;
/** How far a shape's line may stray from the art's, in pixels. */
const STRAY = 1.15;

/** How light each pixel of the art is, 0 to 255; -1 where there is none. */
const lightness = (page: Page, svg: string): Promise<number[]> =>
  page.evaluate(
    async ([svg, wide, left, top]) => {
      const image = new Image();
      image.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${wide}"><g transform="translate(${left} ${top})">${svg}</g></svg>`,
        );
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = wide;
      const to = canvas.getContext("2d")!;
      to.drawImage(image, 0, 0);
      const { data } = to.getImageData(0, 0, wide, wide),
        out: number[] = [];
      for (let i = 0; i < data.length; i += 4)
        out.push(
          data[i + 3] < 140
            ? -1
            : Math.round(
                0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2],
              ),
        );
      return out;
    },
    [svg, WIDE, ROOM.left * PX, ROOM.top * PX] as const,
  );

/**
 * Each pixel's tone of gold, 0 the ink to 5 a gleam. A dark champion's cast is
 * as bright as a light one's: lightness counts from its own darkest to its
 * own lightest. The light falls from the upper left.
 */
function goldTones(light: number[]): Int8Array {
  const sorted = light.filter((v) => v >= 0).sort((a, b) => a - b),
    at = (k: number) => sorted[Math.floor(k * (sorted.length - 1))],
    [dark, bright] = [at(0.04), at(0.97)],
    middle = Math.min(0.95, Math.max(0.05, (at(0.5) - dark) / (bright - dark))),
    curve = Math.log(0.62) / Math.log(middle);
  return Int8Array.from(light, (v, i) => {
    if (v < 0) return -1;
    const own = Math.min(1, Math.max(0, (v - dark) / (bright - dark))) ** curve;
    if (own < 0.14) return 0;
    const x = (i % WIDE) / WIDE - 0.5,
      y = Math.floor(i / WIDE) / WIDE - 0.5,
      lit = own - (own > 0.2 ? 0.32 * y + 0.24 * x : 0);
    return 1 + [0.3, 0.5, 0.72, 0.93].filter((step) => lit >= step).length;
  });
}

/** "tone x y x y …", in quarters of an art unit round the art's middle and the
 *  statue's foot. */
function packed(patches: Patch[]) {
  const foot = Math.max(...patches.flatMap((p) => p.points.map(([, y]) => y)));
  return patches.map(({ tone, points }) =>
    [
      tone,
      ...points.flatMap(([x, y]) => [
        Math.round((x / PX - ROOM.left - 100) * 4),
        Math.round(((y - foot) / PX) * 4),
      ]),
    ].join(" "),
  );
}

const asked = process.argv.slice(2) as CharacterId[],
  ids = asked.length ? asked : (Object.keys(CHARACTERS) as CharacterId[]),
  kept: Record<string, { art: string; patches: string[] }> = asked.length
    ? { ...PATCHES }
    : {},
  browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM || undefined,
  }),
  page = await browser.newPage();
for (const id of ids) {
  const art = creatureSvg(id, "down"),
    sized = art.replace(
      "<svg",
      `<svg width="${200 * PX}" height="${200 * PX}" overflow="visible"`,
    ),
    tones = largestPart(goldTones(await lightness(page, sized)), WIDE),
    clean = withoutSpecks(withoutSpecks(tones, WIDE, SPECK), WIDE, SPECK),
    patches = traced(clean, WIDE, STRAY);
  kept[id] = { art: mark(art), patches: packed(patches) };
  console.log(
    `${id}: ${patches.length} patches, ${patches.reduce((n, p) => n + p.points.length, 0)} corners`,
  );
}
await browser.close();
writeFileSync(
  OUT,
  await format(
    `/** Written by scripts/statue-art/make.ts: each champion's gold statue, as flat
 *  patches ("tone x y x y …"), and the mark of the art it was cast from. */
export const PATCHES = ${JSON.stringify(kept, null, 2)};\n`,
    { parser: "typescript" },
  ),
);
