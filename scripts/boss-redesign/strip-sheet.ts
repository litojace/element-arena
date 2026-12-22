// Film strips laid out for the owner, each named, today's above the redesign's:
//   npx tsx scripts/boss-redesign/strip-sheet.ts <out.png> "<title>" "<lead>" "<strip.png>=<words>|<words>…" …
// Each strip.png is from strips.ts, its moves in the same order as the words.
import { data, saveSheet } from "./sheet-page";

const [, , out, title, lead, ...groups] = process.argv;
const WIDTH = 2000;

const rows = groups.map((group) => {
  const [file, words] = group.split("=");
  const names = words.split("|");
  // One picture cut into its moves, each named above it.
  return names
    .map(
      (name, i) => `<h3>${name}</h3>
  <div class="move"><b>Today</b><b>Design A</b><i style="--n:${names.length};--i:${i};background-image:url(${data(file)})"></i></div>`,
    )
    .join("");
});
await saveSheet(
  out,
  WIDTH,
  `<h1>${title}</h1><p class="lead">${lead}</p>${rows.join("")}`,
  `h3{margin:18px 0 6px}
.move{display:grid;grid-template:1fr 1fr/110px 1fr;height:450px}
.move b{align-self:center}
.move i{grid-area:1/2/3/3;background-size:100% calc(100% * var(--n));background-position:0 calc(100% * var(--i) / max(1, var(--n) - 1))}`,
);
