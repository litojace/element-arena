// The sheet that sets Inkpurr's own ideas beside today's: large, on the court,
// and at a phone's real size.
//   npx tsx scripts/boss-redesign/ideas-sheet.ts <dir> <out.png>
// `dir` holds large-{now,a,b}.png (from stand.ts and ideas.ts) and
// court/gloomshade-{a,lantern,well}.png (raid-shot.ts at 2).
import { data, saveSheet } from "./sheet-page";

const [, , dir, out] = process.argv;
const COLUMNS = [
  ["now", "a", "Bây giờ (2.0)", "Vẽ theo tranh bìa"],
  [
    "a",
    "lantern",
    "A. Mèo nuốt đèn lồng",
    "Nó nuốt trộm một cái đèn của sân, bụng sáng rực",
  ],
  [
    "b",
    "well",
    "B. Mèo trong lọ mực",
    "Mèo là chất lỏng: lọ bé tí mà vẫn chui vào, nắp làm mũ",
  ],
];
/** The court round the boss, in the shot's own pixels (2 to a phone's one). */
const CROP = { x: 590, y: 130, w: 600, h: 430 };
const court = (shot: string, k: number) =>
  `<i style="width:${CROP.w * k}px;height:${CROP.h * k}px;background-image:url(${data(`${dir}/court/gloomshade-${shot}.png`)});background-size:${1688 * k}px;background-position:${-CROP.x * k}px ${-CROP.y * k}px"></i>`;
const row = (cell: (c: string[]) => string) =>
  `<div class="row">${COLUMNS.map((c) => `<div>${cell(c)}</div>`).join("")}</div>`;
await saveSheet(
  out,
  1920,
  `<h1>Inkpurr: ý tưởng riêng, không theo tranh vẽ</h1>
${row(([, , name, words]) => `<h3>${name}</h3><p>${words}</p>`)}
${row(([large]) => `<img class="large" src="${data(`${dir}/large-${large}.png`)}">`)}
<p class="lead">Trên sân thật (phóng to gấp đôi)</p>
${row(([, shot]) => court(shot, 1))}
<p class="lead">Đúng cỡ trên điện thoại</p>
${row(([, shot]) => court(shot, 0.5))}`,
  `.row{display:grid;grid-template-columns:repeat(3,600px);gap:24px;margin-top:14px}
.large{width:600px;display:block}p.lead{margin:22px 0 0}`,
);
