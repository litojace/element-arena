/**
 * The tables in docs/audio/story-soundscapes.md, from the data the
 * game plays (story/comic/soundscapes/): the places', and each chapter's pages, between
 * their marks. Run it after changing a page's sound:
 *
 *   npx tsx scripts/sounds/soundscape-table.ts
 *
 * A chapter whose comics are not in this build keeps the table it has.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type {
  Comic,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import {
  SOUND_SHEETS,
  placeOf,
  sheetKey,
  silenceOf,
} from "../../apps/client/src/story/comic/soundscapes";
import { PLACES } from "../../apps/client/src/story/comic/soundscapes/places";
import LEVELS from "../../apps/client/src/story/comic/soundscapes/places.levels.json";
import type { SheetCue } from "../../apps/client/src/story/comic/soundscapes/soundscape";

const DOC = "docs/audio/story-soundscapes.md";

const seconds = (ms: number) => `${+(ms / 1000).toFixed(2)}`;

function silent(panel: ComicPanel) {
  const all = silenceOf(panel);
  if (all) return `**All of it.** ${all}`;
  return (panel.sound?.hush ?? [])
    .map(
      ({ at, until, why }) =>
        `${seconds(at)}${until ? `–${seconds(until)}` : " on"}: ${why}`,
    )
    .join("<br>");
}
const effect = ({ cue, at, repeat }: SheetCue) =>
  `\`${cue}\` ${seconds(at)}${repeat ? ` ×${repeat.times}` : ""}`;

function rows(comic: Comic) {
  return comic.pages.flatMap((page) =>
    page.panels.map((panel, i) => {
      const place = placeOf(panel),
        added = SOUND_SHEETS[comic.id]?.[sheetKey(page.id, i)]?.cues ?? [],
        soft = panel.sound?.soft;
      const cells = [
        `${comic.id} \`${sheetKey(page.id, i)}\``,
        place ? `${place}${soft ? ` (${soft * 100}%)` : ""}` : "—",
        place ? PLACES[place].hour : "—",
        silent(panel),
        added.map(effect).join(", "),
      ];
      return `| ${cells.join(" | ")} |`;
    }),
  );
}

const share = (volume = 1) => `${Math.round(volume * 100)}%`;
const places = () =>
  Object.entries(PLACES).map(([id, { hour, beds, strays = [] }]) => {
    const { phone, phoneMost } = LEVELS[id as keyof typeof LEVELS];
    const layers = beds.map(({ bed, volume, above, below }) =>
      [
        bed.replace("story-bed-", ""),
        share(volume),
        ...(above ? [`>${above} Hz`] : []),
        ...(below ? [`<${below} Hz`] : []),
      ].join(" "),
    );
    const now = strays.map(
      ({ cue, every }) => `\`${cue}\` every ${every[0]}–${every[1]} s`,
    );
    return `| ${[id, hour, layers.join("<br>"), now.join("<br>"), `${phone} / ${phoneMost}`].join(" | ")} |`;
  });

/** The doc with a table between a pair of its marks. */
function withTable(doc: string, mark: string, head: string[], body: string[]) {
  const from = `<!-- ${mark} -->`,
    to = `<!-- end ${mark.replace("pages ", "")} -->`;
  const [before, rest] = doc.split(from);
  if (!rest?.includes(to)) throw new Error(`${DOC}: no "${from}" to "${to}"`);
  const table = [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...body,
  ].join("\n");
  return `${before}${from}\n\n${table}\n\n${rest.slice(rest.indexOf(to))}`;
}

const PAGE_HEAD = [
  "Page",
  "Heard",
  "Hour",
  "Silent, and why (s)",
  "New effects (s)",
];
let doc = withTable(
  readFileSync(DOC, "utf8"),
  "places",
  ["Place", "Hour", "Beds", "Now and then", "Level, dB"],
  places(),
);
for (const [mark, chapter] of doc.matchAll(/<!-- pages (\S+) -->/g)) {
  const comics = COMICS.filter((c) => c.id.startsWith(`${chapter}.`));
  if (!comics.length) continue;
  doc = withTable(doc, mark.slice(5, -4), PAGE_HEAD, comics.flatMap(rows));
  console.log(`${chapter}: ${comics.length} comics`);
}
writeFileSync(DOC, doc);
