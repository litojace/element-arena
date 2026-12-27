// One boss's sheet: today's drawing beside its two ideas, large, on its own
// court, and at a phone's real size.
//   npx tsx scripts/boss-redesign/boss-ideas/sheet.ts <boss> <dir> <out.png>
// `dir` holds now-<boss>.png (stand.ts at zoom 3.2, turned 0, look a),
// <idea>.png (draw.ts) and court/<boss>-{a,<idea>}.png (raid-shot.ts at 2).
import { data, saveSheet } from "../sheet-page";
import { SHEET } from "./frame";

interface Column {
  /** Its look (page/designs.ts), and for an idea its drawing. */
  look: string;
  name: string;
  story: string;
}
interface BossSheet {
  title: string;
  ideas: [Column, Column];
  /** An idea's unit in the battle's pixels: the rig's scale by its size. */
  unit: number;
  /** Where today's drawing stands in its picture. */
  feet: number;
}
const SHEETS: Record<string, BossSheet> = {
  grumblecrag: {
    title: "Cragmuff: ý tưởng riêng, không theo tranh bìa",
    ideas: [
      {
        look: "crowned",
        name: "A. Vua đội cột",
        story:
          "Húc gãy cây cột của đấu trường, khúc trên kẹt luôn giữa hai sừng. Nó bảo đó là vương miện.",
      },
      {
        look: "unshorn",
        name: "B. Cừu chưa bao giờ cắt lông",
        story:
          "Lăn khắp sân nên cờ, gạch, tinh thể và cả một khán giả đều dính vào lông.",
      },
    ],
    unit: 0.68 * 0.9,
    feet: 824,
  },
};
const [, , boss, dir, out] = process.argv,
  sheet = SHEETS[boss];
if (!sheet) throw Error(`no sheet of ideas for the boss "${boss}"`);

const COLUMNS: Column[] = [
  { look: "a", name: "Bây giờ (2.0)", story: "Hình đang có trong game." },
  ...sheet.ideas,
];
/** The large row: every body at one scale, standing on one line. */
const ZOOM = 3.2,
  LARGE = { w: 600, h: 740, feet: 672 },
  STAND = 300 * ZOOM;
const large = ({ look }: Column) => {
  const today = look === "a",
    k = sheet.unit * ZOOM,
    w = today ? STAND : SHEET.width * k,
    middle = today ? STAND / 2 : SHEET.x * k,
    feet = today ? sheet.feet : SHEET.y * k,
    file = today ? `now-${boss}` : look;
  return `<div class="large"><img style="width:${w}px;left:${LARGE.w / 2 - middle}px;top:${LARGE.feet - feet}px" src="${data(`${dir}/${file}.png`)}"></div>`;
};
/** The court round the boss, in the shot's own pixels (2 to a phone's one). */
const CROP = { x: 590, y: 130, w: 600, h: 430 };
const court =
  (k: number) =>
  ({ look }: Column) =>
    `<i style="width:${CROP.w * k}px;height:${CROP.h * k}px;background-image:url(${data(`${dir}/court/${boss}-${look}.png`)});background-size:${1688 * k}px;background-position:${-CROP.x * k}px ${-CROP.y * k}px"></i>`;
const row = (cell: (c: Column) => string) =>
  `<div class="row">${COLUMNS.map((c) => `<div>${cell(c)}</div>`).join("")}</div>`;
await saveSheet(
  out,
  1920,
  `<h1>${sheet.title}</h1>
${row(({ name, story }) => `<h3>${name}</h3><p>${story}</p>`)}
${row(large)}
<p class="lead">Trên sân thật (phóng to gấp đôi)</p>
${row(court(1))}
<p class="lead">Đúng cỡ trên điện thoại</p>
${row(court(0.5))}`,
  `.row{display:grid;grid-template-columns:repeat(3,600px);gap:24px;margin-top:14px}
.large{position:relative;overflow:hidden;width:${LARGE.w}px;height:${LARGE.h}px;background:#a9bacb}
.large img{position:absolute;display:block}p.lead{margin:22px 0 0}`,
);
