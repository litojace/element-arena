/**
 * A champion's poses for approval: today's beside the new ones and how those
 * are built, joints and ground line read off the rig (read-joints.ts).
 *
 *   TODAY=http://localhost:4180/ npx tsx scripts/story-poses/pose-sheet.ts \
 *     <folder> voltkit,astrabun
 *
 * TODAY: the visual harness of a checkout as the poses were (its own folder
 * in TODAY_ROOT); HARNESS: of this one.
 */
import { join } from "node:path";
import type { CharacterId } from "@arena/shared";
import type { Page } from "playwright";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import { holdsSomething } from "../../apps/client/src/story/comic/cast/holds-something";
import { withPage } from "../champion-redesign/browser";
import { saveSheet } from "../champion-redesign/sheet";
import { HARNESS, order, paintPoses, type Painted } from "./paint-poses";
import { lastJoints, watchJoints, type Joints } from "./read-joints";

const TODAY = process.env.TODAY ?? "http://localhost:4180/";
const TODAY_ROOT = process.env.TODAY_ROOT ?? process.cwd();
type Who = PoseOrder["who"];
interface Row {
  title: string;
  today: PoseOrder;
  now: PoseOrder;
}

const MOCHI = { picture: "heights-mochi-dawn", width: 13, fillsHands: true };
/** How far ahead of it a thing is in both paws: arms differ in length. */
const HELD_AT: Partial<Record<Who, number>> = { astrabun: 9.5, mossloth: 17 };
/** Who has one arm in its side drawings, or something in its near paw. */
const FRONT_REACH = new Set<Who>(["astrabun"]);
const NEAR_REACH = new Set<Who>(["mossloth"]);
/** How far out the far arm goes; where its rest is turned out, less. */
const FAR_REACH: Partial<Record<Who, number>> = { auralynx: 0.75 };

function rowsOf(who: Who): Row[] {
  const same = (title: string, facing: PoseOrder["facing"]): Row => {
    const sits = order(who, "sit", facing);
    return { title, today: sits, now: sits };
  };
  const holds = (x: number, up: number, hugged: boolean) =>
    order(who, "sit", "right", {
      emptyHands: holdsSomething(who as CharacterId),
      has: { ...MOCHI, x, up, hugged },
    });
  const reaches = (near: number, free: number) =>
    order(who, "idle", FRONT_REACH.has(who) ? "down" : "right", {
      arms: { near, free },
    });
  return [
    same("Ngồi, nhìn nghiêng", "right"),
    same("Ngồi, chính diện", "down"),
    same("Ngồi, sau lưng", "up"),
    {
      title: "Cầm đồ bằng hai tay",
      today: holds(11, -5, false),
      now: holds(HELD_AT[who] ?? 12.5, -2.5, true),
    },
    {
      title: NEAR_REACH.has(who)
        ? "Chỉ tay, với tay (tay dài, vốn đã đúng: giữ nguyên)"
        : "Chỉ tay, với tay",
      today: FRONT_REACH.has(who) ? reaches(0, 1.2) : reaches(-1.1, 0),
      now: FRONT_REACH.has(who)
        ? reaches(0, 1.2)
        : NEAR_REACH.has(who)
          ? reaches(-1.1, 0)
          : reaches(0, -(FAR_REACH[who] ?? 1.1)),
    },
  ];
}

/** Sheet px a rig unit, and a cell's width. */
const PX = 5;
const WIDTH = 440;
/** Px over the tallest figure of a row, and under its ground. */
const ROOM = { over: 12, under: 28 };
/** Where the ground is, rig units under a champion's own point. */
const GROUND = 22.9;

/** Where the ground lies in a row's cells: its tallest figure is whole. */
const groundOf = (figures: readonly Painted[]) =>
  Math.ceil(
    ROOM.over +
      GROUND * PX +
      Math.max(...figures.map((p) => (p.at.y * PX) / p.zoom)),
  );

const figure = (p: Painted, ground: number, faint = false) => {
  const k = PX / p.zoom;
  return `<img src="${p.png}" style="position:absolute;left:${WIDTH / 2 - p.at.x * k}px;top:${ground - GROUND * PX - p.at.y * k}px;width:${p.width * k}px;${faint ? "opacity:.42" : ""}">`;
};

const INK = { body: "#1f3a5f", arm: "#c8401e", leg: "#1c7a3a" };
/** The body as it is built: its masses, limbs from joint to paw, the ground
 *  and the line the head's weight goes down. */
function built({ body, head, limbs }: Joints, ground: number) {
  const x = (v: number) => WIDTH / 2 + v * PX,
    y = (v: number) => ground - (GROUND - v) * PX;
  const mass = ({ x: cx, y: cy, rx, ry }: Joints["body"]) =>
    `<ellipse cx="${x(cx)}" cy="${y(cy)}" rx="${rx * PX}" ry="${ry * PX}" fill="none" stroke="${INK.body}" stroke-width="2.5" stroke-dasharray="9 6"/>`;
  const limb = ({
    part,
    joint: [ax, ay],
    end: [bx, by],
  }: Joints["limbs"][0]) => {
    const ink = part.startsWith("arm") ? INK.arm : INK.leg;
    return (
      `<path d="M${x(ax)} ${y(ay)}L${x(bx)} ${y(by)}" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>` +
      `<circle cx="${x(ax)}" cy="${y(ay)}" r="8" fill="#fffdf6" stroke="${ink}" stroke-width="4"/>` +
      `<circle cx="${x(bx)}" cy="${y(by)}" r="6" fill="${ink}"/>`
    );
  };
  return (
    `<svg width="${WIDTH}" height="${ground + ROOM.under}" style="position:absolute;inset:0">` +
    mass(head) +
    mass(body) +
    `<path d="M${x(head.x)} ${y(head.y)}V${ground}" stroke="${INK.body}" stroke-width="2" stroke-dasharray="3 6"/>` +
    `<path d="M14 ${ground}H${WIDTH - 14}" stroke="#141414" stroke-width="3"/>` +
    limbs.map(limb).join("") +
    `</svg>`
  );
}

const cell = (inside: string, ground: number) =>
  `<figure style="width:${WIDTH}px;height:${ground + ROOM.under}px;overflow:hidden">${inside}<figcaption></figcaption></figure>`;
const groundLine = (ground: number) =>
  `<svg width="${WIDTH}" height="${ground + ROOM.under}" style="position:absolute;inset:0"><path d="M14 ${ground}H${WIDTH - 14}" stroke="#141414" stroke-opacity=".45" stroke-width="2"/></svg>`;

const onHarness = <T>(url: string, work: (page: Page) => Promise<T>) =>
  withPage({ width: 844, height: 390 }, async (page) => {
    page.on("pageerror", (e) => console.error(`${url}: ${e.message}`));
    await page.goto(url, { waitUntil: "load" });
    return work(page);
  });

/** One at a time, so the joints kept last are that figure's. */
const paintNew = (orders: PoseOrder[]) =>
  onHarness(HARNESS, async (page) => {
    await watchJoints(page);
    const figures: { painted: Painted; joints: Joints }[] = [];
    for (const o of orders) {
      const [painted] = await paintPoses(page, [o], PX);
      const joints = await lastJoints(page);
      if (!painted || !joints) throw new Error(`${o.who} ${o.pose}: no joints`);
      figures.push({ painted, joints });
    }
    return figures;
  });

async function sheet(folder: string, who: Who) {
  const rows = rowsOf(who);
  const [today, now] = await Promise.all([
    onHarness(TODAY, (page) =>
      paintPoses(
        page,
        rows.map((r) => r.today),
        PX,
        TODAY_ROOT,
      ),
    ),
    paintNew(rows.map((r) => r.now)),
  ]);
  const heads = ["Hiện tại", "Bản mới", "Cách dựng"].map(
    (h) => `<h2 style="margin:0;width:${WIDTH}px">${h}</h2>`,
  );
  const body = rows.map(({ title }, i) => {
    const { painted, joints } = now[i]!,
      was = today[i]!,
      ground = groundOf([painted, was]);
    return (
      `<p style="margin:10px 0 4px;font-weight:700">${title}</p><div class="row" style="margin:0">` +
      cell(groundLine(ground) + figure(was, ground), ground) +
      cell(groundLine(ground) + figure(painted, ground), ground) +
      cell(figure(painted, ground, true) + built(joints, ground), ground) +
      `</div>`
    );
  });
  const legend =
    `<p style="margin:12px 0 0">Vòng trắng: khớp vai và hông. Chấm đặc: bàn tay, bàn chân. ` +
    `<b style="color:${INK.arm}">Đỏ: tay</b>. <b style="color:${INK.leg}">Xanh lá: chân</b>. ` +
    `Nét đứt: đầu, thân và trọng lượng của đầu. Vạch đen: mặt đất.</p>`;
  await saveSheet(
    join(folder, `${who}.png`),
    `<div class="row" style="margin:0">${heads.join("")}</div>${body.join("")}${legend}`,
    "main{padding:20px}",
  );
}

const [folder, champions] = process.argv.slice(2);
if (!folder || !champions)
  throw new Error("pose-sheet.ts <folder> <champion,champion>");
await Promise.all(champions.split(",").map((who) => sheet(folder, who as Who)));
