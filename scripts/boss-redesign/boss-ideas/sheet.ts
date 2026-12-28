// One boss's sheet: today's drawing beside its ideas, large, on its own court,
// and at a phone's real size; and an idea's other moods, when it has them
// (in a row of their own, or a few small ones under each idea).
//   npx tsx scripts/boss-redesign/boss-ideas/sheet.ts <sheet> <dir> <out.png>
// `dir` holds now-<boss>.png (stand.ts at zoom 3.2, turned 0, look a),
// <idea>.png and <mood>.png (draw.ts) and court/<boss>-{a,<idea>}.png (raid-shot.ts at 2).
import { data, saveSheet } from "../sheet-page";
import { SHEET } from "./frame";

interface Column {
  /** Its look (page/designs.ts), and for an idea its drawing. */
  look: string;
  name: string;
  story: string;
  /** Its other pictures, small, under it. */
  poses?: Column[];
}
interface BossSheet {
  boss: string;
  title: string;
  ideas: Column[];
  /** An idea's other pictures, each row under a heading of its own. */
  moods?: { title: string; pictures: Column[] }[];
  /** An idea's unit in the battle's pixels: the rig's scale by its size (stand-ins.ts). */
  unit: number;
  /** How its picture was taken, if not as STAND says. */
  today?: { span: number; zoom: number };
  /** Where today's drawing stands in its picture (stand.ts's own pixels). */
  feet: number;
  /** How large its large row is: 1 is a pixel of the battle's. */
  zoom: number;
  /** How high that row is. */
  high: number;
  /** Where its court's picture starts, down the shot (2 pixels to a phone's one). */
  top: number;
}
/** The five other pictures of a pair of twins (things/storm/pair.ts). */
const twinMoods = (idea: string, stories: string[]): Column[] =>
  [
    ["side", "Nhìn ngang"],
    ["linked", "Nối điện"],
    ["furious", "Giận mức 3"],
    ["exposed", "Lộ sơ hở"],
    ["beaten", "Thua"],
  ].map(([mood, name], i) => ({
    look: `${idea}-${mood}`,
    name,
    story: stories[i],
  }));
/** By boss, and `-2` for its second round. */
const SHEETS: Record<string, BossSheet> = {
  somnara: {
    boss: "somnara",
    title: "Snoozaku: ý tưởng riêng, không theo tranh bìa",
    ideas: [
      {
        look: "balloon",
        name: "A. Bong bóng no giấc mơ",
        story:
          "Ăn nhiều giấc mơ quá nên phồng lên, bay lơ lửng mà vẫn ngủ. Phải cột vào ngôi sao cho khỏi trôi mất.",
      },
      {
        look: "burrito",
        name: "B. Năm phút nữa thôi",
        story:
          "Không chịu ra khỏi giường nên quấn luôn cả bầu trời đêm làm chăn đi đánh nhau, sao rụng đầy sân.",
      },
    ],
    unit: 0.8 * 0.9,
    feet: 750,
    zoom: 2.3,
    high: 640,
    top: 120,
  },
  "tidewyrm-2": {
    boss: "tidewyrm",
    title: "Tidelotl: vòng hai, thêm hai ý tưởng",
    ideas: [
      {
        look: "bath",
        name: "C. Bồn tắm biết đi",
        story: "Đang tắm thì bị gọi đi đánh nhau, nên nó đi luôn cả bồn.",
      },
      {
        look: "diver",
        name: "D. Thợ lặn trên cạn",
        story: "Lên bờ phải đội mũ lặn đầy nước biển, chỉ sợ rò mất nước.",
      },
    ],
    unit: 0.86 * 0.92,
    feet: 752,
    zoom: 1.98,
    high: 620,
    top: 97,
  },
  "somnara-2": {
    boss: "somnara",
    title: "Snoozaku: vòng hai, thêm hai ý tưởng",
    ideas: [
      {
        look: "alarm",
        name: "C. Đồng hồ báo thức",
        story: "Hai tai là chuông, reo ầm cả sân mà chính nó vẫn ngủ.",
      },
      {
        look: "bed",
        name: "D. Đi đâu cũng cõng giường",
        story:
          "Khỏi cần về nhà ngủ: giường mọc chân voi, đi tới đâu ngủ tới đó.",
      },
    ],
    unit: 0.8 * 0.9,
    feet: 750,
    zoom: 2.3,
    high: 640,
    top: 120,
  },
  "somnara-3": {
    boss: "somnara",
    title: "Snoozaku: thêm một ý tưởng, máy hút giấc mơ",
    ideas: [
      {
        look: "vacuum",
        name: "E. Máy hút giấc mơ",
        story:
          "Con baku ăn giấc mơ: vòi là ống hút bụi, bụng là túi trong đựng giấc mơ vừa hút.",
      },
    ],
    moods: [
      {
        title: "E lúc khác nhau",
        pictures: [
          {
            look: "vacuum-angry",
            name: "Giận",
            story: "Túi phồng lên, giấc mơ xoay vòng.",
          },
          {
            look: "vacuum-furious",
            name: "Nổi điên",
            story: "Túi căng đỏ, đèn đỏ rực, vòi quất lên.",
          },
          {
            look: "vacuum-beaten",
            name: "Thua",
            story: "Túi bung ra, giấc mơ bay đi, nó nằm ngủ luôn.",
          },
          {
            look: "vacuum-side",
            name: "Nhìn nghiêng",
            story: "Vòi, thùng máy và túi nhìn từ bên cạnh.",
          },
        ],
      },
    ],
    unit: 0.8 * 0.9,
    feet: 750,
    zoom: 2.3,
    high: 640,
    top: 120,
  },
  "tidewyrm-3": {
    boss: "tidewyrm",
    title: "Tidelotl: hai con hoàn toàn mới",
    ideas: [
      {
        look: "clam",
        name: "A. Con trai khổng lồ, tự làm ngai vàng cho mình",
        story:
          "Cái vỏ là ngai, viên ngọc là vương miện. Ngồi yên một chỗ mà cứ đòi cai quản cả thủy triều.",
        poses: [
          {
            look: "clam-furious",
            name: "Nổi điên",
            story: "Sập vỏ gần kín, trừng mắt nhìn ra.",
          },
          {
            look: "clam-wave",
            name: "Sóng thần",
            story: "Há miệng phun nguyên con sóng.",
          },
          {
            look: "clam-beaten",
            name: "Thua",
            story: "Mắc cạn trên cát, ngọc rớt khỏi vương miện.",
          },
        ],
      },
      {
        look: "castle",
        name: "B. Vua cua ở lâu đài cát",
        story:
          "Đòi làm vua thủy triều mà nhà lại bằng cát. Sóng cứ liếm mất tháp, nó cứ cầm xẻng đắp lại.",
        poses: [
          {
            look: "castle-furious",
            name: "Nổi điên",
            story: "Ba tháp trôi mất, giơ hai càng lên.",
          },
          {
            look: "castle-wave",
            name: "Mưa bong bóng",
            story: "Hai tháp thành đại bác bắn bong bóng.",
          },
          {
            look: "castle-beaten",
            name: "Thua",
            story: "Lâu đài sập, xô úp lên đầu, giơ cờ trắng.",
          },
        ],
      },
    ],
    unit: 0.86 * 0.88,
    feet: 752,
    zoom: 1.98,
    high: 660,
    top: 97,
  },
  "somnara-4": {
    boss: "somnara",
    title: "Snoozaku: hai con hoàn toàn mới",
    ideas: [
      {
        look: "pillow",
        name: "A. Cái gối nuốt giấc mơ",
        story:
          "Ai gối đầu lên là mất giấc mơ. Miệng là dây kéo, giấc mơ vừa nuốt còn cựa quậy trong bụng.",
        poses: [
          {
            look: "pillow-furious",
            name: "Nổi điên",
            story: "Hất bịt mắt lên, bung chỉ, lông đen xù ra.",
          },
          {
            look: "pillow-snore",
            name: "Ngáy như sấm",
            story: "Dây kéo mở toang, ngáy bay cả lông.",
          },
          {
            look: "pillow-beaten",
            name: "Thua",
            story: "Xẹp lép, giấc mơ bay về nhà.",
          },
        ],
      },
      {
        look: "moon",
        name: "B. Mặt trăng ngủ quên trong ca trực",
        story:
          "Đáng lẽ phải canh giấc mơ cho mọi người, nó lại vớt giấc mơ vào võng rồi lăn ra ngủ.",
        poses: [
          {
            look: "moon-furious",
            name: "Nổi điên",
            story: "Giật mình dậy, võng đứt, mây thành giông.",
          },
          {
            look: "moon-snore",
            name: "Ngáy như sấm",
            story: "Há miệng ngáy, mũ ngủ bay ngược lên.",
          },
          {
            look: "moon-beaten",
            name: "Thua",
            story: "Lăn nghiêng ra mây, giấc mơ trốn hết.",
          },
        ],
      },
    ],
    unit: 0.8 * 0.9,
    feet: 750,
    zoom: 2.2,
    high: 660,
    top: 100,
  },
  "storm-twins": {
    boss: "storm-twins",
    title: "Storm Twins: cặp mới, không xúc tua, không dây",
    ideas: [
      {
        look: "sheep",
        name: "A. Hai con cừu giông",
        story:
          "Bộ lông chính là đám mây. Fizz tích điện nên lông dựng ngược, Crackle đi tới đâu tự mưa ướt mình tới đó.",
      },
      {
        look: "umbrella",
        name: "B. Hai cây dù",
        story:
          "Fizz bung hết cỡ, nhảy lò cò bằng cán. Crackle khép nửa chừng, nhỏ nước, ai rủ cũng không mở.",
      },
    ],
    moods: [
      {
        title: "A. Hai con cừu giông",
        pictures: twinMoods("sheep", [
          "Fizz sừng tia chớp, Crackle sừng cuộn.",
          "Điện nhảy từ sừng qua sừng. Cạ lông là nạp điện.",
          "Mây phồng to, sẫm lại, chớp chạy trong lông.",
          "Lông ướt nhẹp, xẹp sát người.",
          "Bị cạo trụi, ốm nhom, đứng nép vào nhau.",
        ]),
      },
      {
        title: "B. Hai cây dù",
        pictures: twinMoods("umbrella", [
          "Mũi dù là cột thu lôi, cán là chân.",
          "Hai cán móc vào nhau, điện nối hai mũi dù.",
          "Gọng cong, vải rách rồi vá, chớp chạy trên vải.",
          "Gió thổi lật ngược cả dù.",
          "Gập lại, cài khuy, tựa vai nhau.",
        ]),
      },
    ],
    unit: 0.74 * 1.15,
    today: { span: 480, zoom: 2 },
    feet: 700,
    zoom: 1.66,
    high: 620,
    top: 100,
  },
  tidewyrm: {
    boss: "tidewyrm",
    title: "Tidelotl: ý tưởng riêng, không theo tranh bìa",
    ideas: [
      {
        look: "mouthful",
        name: "A. Ngậm cả thủy triều",
        story:
          "Nó ngậm hết nước biển vào miệng, hai tay ôm má mà vẫn rò. Lỡ hắt xì một cái là ngập sân.",
      },
      {
        look: "quiff",
        name: "B. Vuốt sóng làm tóc",
        story:
          "Tự phong mình là vua thủy triều nên chải nguyên con sóng thành tóc, lược là bộ xương cá.",
      },
    ],
    unit: 0.86 * 0.78,
    feet: 752,
    zoom: 1.98,
    high: 640,
    top: 104,
  },
};
const [, , name, dir, out] = process.argv,
  sheet = SHEETS[name];
if (!sheet) throw Error(`no sheet of ideas called "${name}"`);
const { boss } = sheet;

const COLUMNS: Column[] = [
  { look: "a", name: "Bây giờ (2.0)", story: "Hình đang có trong game." },
  ...sheet.ideas,
];
/** How wide each of `n` pictures in a row is. */
const GAP = 24,
  wideOf = (n: number) => (1848 - GAP * (n - 1)) / n;
/** The large row: every body at one scale, standing on one line. */
const WIDE = wideOf(COLUMNS.length),
  FLOOR = sheet.high - 68;
/** Today's picture shows this many of the battle's pixels, at this zoom. */
const STAND = sheet.today ?? { span: 300, zoom: 3.2 };
const large = ({ look }: Column) => {
  const today = look === "a",
    k = sheet.unit * sheet.zoom,
    w = today ? STAND.span * sheet.zoom : SHEET.width * k,
    middle = today ? w / 2 : SHEET.x * k,
    feet = today ? (sheet.feet / STAND.zoom) * sheet.zoom : SHEET.y * k,
    file = today ? `now-${boss}` : look;
  return `<div class="large"><img style="width:${w}px;left:${WIDE / 2 - middle}px;top:${FLOOR - feet}px" src="${data(`${dir}/${file}.png`)}"></div>`;
};
/** A mood's picture, all of it, on the same ground. */
const mood = ({ look }: Column) =>
  `<div class="mood"><img src="${data(`${dir}/${look}.png`)}"></div>`;
/** The court round the boss, in the shot's own pixels (2 to a phone's one). */
const CROP = { x: 890 - WIDE / 2, y: sheet.top, w: WIDE, h: 430 };
const court =
  (k: number) =>
  ({ look }: Column) =>
    `<i style="width:${CROP.w * k}px;height:${CROP.h * k}px;background-image:url(${data(`${dir}/court/${boss}-${look}.png`)});background-size:${1688 * k}px;background-position:${-CROP.x * k}px ${-CROP.y * k}px"></i>`;
const row = (cell: (c: Column) => string, columns = COLUMNS) =>
  `<div class="row" style="grid-template-columns:repeat(${columns.length},${wideOf(columns.length)}px)">${columns.map((c) => `<div>${cell(c)}</div>`).join("")}</div>`;
const words = ({ name, story }: Column) => `<h3>${name}</h3><p>${story}</p>`;
/** Under each idea, its poses side by side; today's place stays empty. */
const poses = ({ poses: list = [] }: Column) =>
  `<div class="poses">${list.map((c) => `<div>${mood(c)}<h4>${c.name}</h4><p>${c.story}</p></div>`).join("")}</div>`;
await saveSheet(
  out,
  1920,
  `<h1>${sheet.title}</h1>
${row(words)}
${row(large)}
<p class="lead">Trên sân thật (phóng to gấp đôi)</p>
${row(court(1))}
<p class="lead">Đúng cỡ trên điện thoại</p>
${row(court(0.5))}
${
  sheet.ideas.some((c) => c.poses)
    ? `<p class="lead">Lúc nổi điên, lúc ra chiêu, lúc thua</p>${row(poses)}`
    : ""
}
${(sheet.moods ?? [])
  .map(
    ({ title, pictures }) =>
      `<p class="lead">${title}</p>${row(words, pictures)}${row(mood, pictures)}`,
  )
  .join("")}`,
  `.row{display:grid;gap:${GAP}px;margin-top:14px}
.large{position:relative;overflow:hidden;width:${WIDE}px;height:${sheet.high}px;background:#a9bacb}
.large img{position:absolute;display:block}.mood{background:#a9bacb}.mood img{display:block;width:100%}.poses{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.poses h4{margin:8px 0 2px;font-size:19px}.poses p{font-size:17px;line-height:1.3}p.lead{margin:22px 0 0}`,
);
