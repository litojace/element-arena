/**
 * The cast's arm poses beside the game's own bodies, for the owner to look at:
 *   npx tsx scripts/series/pose-sheet.mts <folder> [champion …]
 * Two sheets of each: as the film draws them, and with their construction.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { saveSheet } from "../champion-redesign/sheet";
import { withFilmPage, withServer, moduleUrl } from "./page";
import { FONT_URLS } from "./open-film";
import { entriesOf, type Entry } from "./pose-list";
import type { Shown } from "./pose-page";

const CAST = ["voltkit", "pyranda", "mossloth"] as const;
type Who = (typeof CAST)[number];
const NAMES = { voltkit: "Voltkit", pyranda: "Pyranda", mossloth: "Mossloth" };
const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the sheets");
const cast = asked.length ? CAST.filter((id) => asked.includes(id)) : CAST;
if (cast.length < asked.length)
  throw new Error(`Not all of the cast: ${asked.join(", ")}`);
mkdirSync(folder, { recursive: true });

const CSS = `.poses{display:grid;grid-template-columns:repeat(5,500px);gap:10px}
.poses img{display:block;width:500px}.poses figcaption{position:static;background:#efe6d2;padding:6px 12px 12px;font-size:22px}
.poses .game{outline:6px solid #141414;outline-offset:-6px}h1{font-size:52px}p{font-size:24px;max-width:2500px}`;
const TEXT = {
  plain: `Khung viền đen là thân thật trong game để so. Mọi tay mọc từ đúng một khớp vai mỗi bên, dài và dày như nhau ở mọi tư thế.`,
  lines: `Cùng các tư thế, thêm nét dựng: chấm to là khớp vai, chấm nhỏ là khuỷu và bàn tay, nét đứt xanh là thân.`,
} as const;
const figure = ({ entry, url }: { entry: Entry; url: string }) =>
  `<figure${entry.shown.own ? ' class="game"' : ""}><img src="${url}"><figcaption>${entry.label}</figcaption></figure>`;

await withServer(() =>
  withFilmPage(async (page) => {
    const shots = await page.evaluateHandle(
      async ([url, fonts]) =>
        ((await import(url)) as typeof import("./pose-page")).openPosePage(
          fonts,
        ),
      [moduleUrl("scripts/series/pose-page.ts"), FONT_URLS] as const,
    );
    const sheet = async (id: Who, kind: keyof typeof TEXT) => {
      const drawn: { entry: Entry; url: string }[] = [];
      for (const entry of entriesOf(id)) {
        // (A scene has a view of its own, and no lines are drawn in it.)
        if (kind === "lines" && entry.shown.scene) continue;
        const shown: Shown = { ...entry.shown, construction: kind === "lines" };
        const url = await shots.evaluate((shot, it) => shot(it), shown);
        drawn.push({ entry, url });
      }
      const of = (view: string, heading: string) => {
        const shown = drawn.filter(({ entry }) => entry.name.startsWith(view));
        if (!shown.length) return "";
        return `<h2>${heading}</h2><div class="poses">${shown.map(figure).join("")}</div>`;
      };
      const title = `${NAMES[id]}: ${kind === "plain" ? "các tư thế tay" : "khớp vai và khuỷu"}`;
      await saveSheet(
        join(folder, `${id}-${kind}.png`),
        `<h1>${title}</h1><p>${TEXT[kind]}</p>${of("front", "Nhìn trước")}${of("side", "Nhìn ngang")}${of("scene", "Trong cảnh phim")}`,
        CSS,
      );
    };
    for (const id of cast) {
      await sheet(id, "plain");
      await sheet(id, "lines");
    }
  }),
);
