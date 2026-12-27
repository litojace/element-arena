// The sheet that sets a boss's own ideas beside today's: large, on its court,
// and at a phone's real size.
//   npx tsx scripts/boss-redesign/own-sheet.ts <prismell|…> <dir> <out.png>
// `dir` holds large/<name>.png (own-ideas.ts; today's from stand.ts) and
// court/<boss>-<look>.png (raid-shot.ts at 2).
import { data, saveSheet } from "./sheet-page";
import { SHEETS, type Column } from "./own-ideas/sheets";

const [, , name, dir, out] = process.argv;
const sheet = SHEETS[name];
if (!sheet)
  throw Error(`no sheet "${name}": one of ${Object.keys(SHEETS).join(", ")}`);
const { boss, ground, title, columns, crop, pick } = sheet;
/** A stand's floor sits higher in its square than an idea's in its picture. */
const STAND_DROP = 42;
/** A shot's width, in its own pixels. */
const SHOT = 1688;
const court = (look: string, k: number) =>
  `<i style="width:${crop.w * k}px;height:${crop.h * k}px;background-image:url(${data(`${dir}/court/${boss}-${look}.png`)});background-size:${SHOT * k}px;background-position:${-crop.x * k}px ${-crop.y * k}px"></i>`;
const row = (cell: (c: Column) => string) =>
  `<div class="row">${columns.map((c) => `<div>${cell(c)}</div>`).join("")}</div>`;
await saveSheet(
  out,
  1920,
  `<h1>${title}</h1>
${row(({ name, words }) => `<h3>${name}</h3><p>${words}</p>`)}
${row(({ large }) => `<i class="large" style="background:${ground} url(${data(`${dir}/large/${large}.png`)}) 0 ${large.endsWith("-now") ? STAND_DROP : 0}px/600px no-repeat"></i>`)}
<p class="lead">Trên sân thật (phóng to gấp đôi)</p>
${row(({ look }) => court(look, 1))}
<p class="lead">Đúng cỡ trên điện thoại</p>
${row(({ look }) => court(look, 0.5))}
<p class="lead">${pick}</p>`,
  `.row{display:grid;grid-template-columns:repeat(3,600px);gap:24px;margin-top:14px}
.large{width:600px;height:510px}p.lead{margin:22px 0 0}`,
);
