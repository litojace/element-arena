/**
 * The kitchen's map as one picture: its floor, its heights, and who stands
 * where at each beat, all from kitchen-map.ts and stands.ts.
 *   npx tsx scripts/series/episodes/ep2/plan/draw-map.mts <out.png>
 */
import { writeFileSync } from "node:fs";
import { withPage } from "../../../../champion-redesign/browser";
import {
  BAG,
  BARE_CAKE,
  BENCH,
  BODY,
  BOX,
  BOX_FIRST,
  BOX_LAST,
  CABINETS,
  CAKE,
  CAKE_BOX,
  CINDRAKE_WORKS,
  DOOR,
  LAMPS,
  LAMP_HANGS,
  LONE_NUT,
  MOSSLOTH,
  OVEN,
  SACK,
  WALL_Y,
  WORK_LAMP,
  shadowOnWall,
  type Block,
  type Spot,
} from "../kitchen-map";
import { BEATS, type Beat, type Stand, type Who } from "./stands";

const [out] = process.argv.slice(2);
if (!out) throw new Error("Say where the map goes");

const INK = "#2b1a12";
const FILL: Record<Who, string> = {
  voltkit: "#ffd34d",
  pyranda: "#e0562f",
  mossloth: "#8ec963",
  cindrake: "#ff9a3d",
};
const TURN = { left: 180, right: 0, us: 90, away: 270 } as const;
/** The piece of floor every plan shows. */
const VIEW = { left: -5.6, right: 7.4, back: -1.9, front: 3.3 } as const;

const text = (x: number, y: number, s: string, size = 0.19, more = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${INK}" ${more}>${s}</text>`;
const block = (it: Block, fill: string, name = "", size?: number) =>
  `<rect x="${it.x - it.wide / 2}" y="${it.y - it.deep / 2}" width="${it.wide}" height="${it.deep}" fill="${fill}" stroke="${INK}" stroke-width=".025"/>${name ? text(it.x, it.y + 0.06, name, size) : ""}`;
const box = ({ x, y }: Spot, dashed = false) =>
  `<g><rect x="${x - BOX.wide / 2}" y="${y - BOX.deep / 2}" width="${BOX.wide}" height="${BOX.deep}" fill="${dashed ? "none" : "#b27a45"}" stroke="${INK}" stroke-width=".035" ${dashed ? 'stroke-dasharray=".07 .05"' : ""}/></g>`;
const small = ({ x, y }: Spot, fill: string, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width=".025"/>`;
const arrow = (from: Spot, to: Spot, color = "#b3261e") =>
  `<path d="M${from.x} ${from.y}L${to.x} ${to.y}" stroke="${color}" stroke-width=".07" fill="none" marker-end="url(#tip)" opacity=".85"/>`;
const figure = (who: Who, { x, y, faces, onBench }: Stand) =>
  `<g transform="translate(${x} ${y})"><path d="M.24 -.13L.45 0L.24 .13Z" transform="rotate(${TURN[faces]})" fill="${INK}"/><circle r="${BODY.head / 2}" fill="${FILL[who]}" stroke="${INK}" stroke-width="${onBench ? 0.07 : 0.03}"/><circle r="${BODY.torso / 2}" fill="none" stroke="${INK}" stroke-width=".02" stroke-dasharray=".04 .03"/>${text(0, 0.08, who[0].toUpperCase(), 0.25, 'font-weight="700"')}</g>`;

/** The oven's door: against the bench's row while open, across the mouth after. */
function ironDoor(shut: boolean) {
  const { back } = OVEN.mouth,
    end = shut
      ? { x: OVEN.face, y: back + OVEN.door }
      : { x: OVEN.face + OVEN.door * 0.98, y: back - OVEN.door * 0.2 };
  return `<path d="M${OVEN.face} ${back}L${end.x} ${end.y}" stroke="${INK}" stroke-width=".09"/>`;
}
/** Wall, bench, oven and what stands on the bench. */
function room(named: boolean, shut = false) {
  const { mouth } = OVEN,
    name = (s: string) => (named ? s : "");
  const doors: string[] = [];
  for (let i = 0; i < CABINETS.count; i++)
    doors.push(
      `<rect x="${CABINETS.left + i * CABINETS.wide}" y="${WALL_Y}" width="${CABINETS.wide}" height="${CABINETS.deep}" fill="#f3bccb" stroke="${INK}" stroke-width=".02"/>`,
    );
  return `<rect x="${VIEW.left}" y="${VIEW.back}" width="${VIEW.right - VIEW.left}" height="${VIEW.front - VIEW.back}" fill="#f1e7d6"/>
<rect x="${VIEW.left}" y="${VIEW.back}" width="${VIEW.right - VIEW.left}" height="${WALL_Y - VIEW.back}" fill="#9fc9bb"/>
${doors.join("")}
<rect x="${DOOR.x - DOOR.wide / 2}" y="${WALL_Y - 0.12}" width="${DOOR.wide}" height=".14" fill="#7a4a2a"/>${name("door") && text(DOOR.x, WALL_Y + 0.25, "door")}
<rect x="${OVEN.left}" y="${OVEN.back}" width="${OVEN.face - OVEN.left}" height="${OVEN.front - OVEN.back}" fill="#5c5a63" stroke="${INK}" stroke-width=".03"/>
<rect x="${OVEN.face - 0.5}" y="${mouth.back}" width=".5" height="${mouth.front - mouth.back}" fill="${shut ? "#26232b" : "#ff5a2a"}"/>
<rect x="${BENCH.left}" y="${BENCH.back}" width="${BENCH.right - BENCH.left}" height="${BENCH.front - BENCH.back}" fill="#e6c79a" stroke="${INK}" stroke-width=".03" opacity=".93"/>
${ironDoor(shut)}
<rect x="${BENCH.left}" y="${BENCH.lane - BOX.deep / 2}" width="${BENCH.right - BENCH.left}" height="${BOX.deep}" fill="#fff" opacity=".45"/>
${block(SACK, "#f7f1e4", name("flour"))}<circle cx="${CAKE.x}" cy="${CAKE.y}" r="${CAKE.wide / 2}" fill="#ffb3c7" stroke="${INK}" stroke-width=".025"/>${named ? text(CAKE.x, CAKE.y + 0.06, "giant cake", 0.17) : ""}
${block(CAKE_BOX, "#fffdf6", name("cake box"), 0.12)}<circle cx="${BARE_CAKE.x}" cy="${BARE_CAKE.y}" r="${BARE_CAKE.wide / 2}" fill="#ffe3b0" stroke="${INK}" stroke-width=".025"/>${small(WORK_LAMP, "#ffe14d", 0.08)}`;
}
const svg = (inner: string, width: number, more = "") => {
  const w = VIEW.right - VIEW.left,
    h = VIEW.front - VIEW.back;
  return `<svg viewBox="${VIEW.left} ${VIEW.back} ${w} ${h}" width="${width}" height="${(width * h) / w}" ${more}><defs><marker id="tip" viewBox="0 0 4 4" refX="2.4" refY="2" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L4 2L0 4Z" fill="#b3261e"/></marker></defs>${inner}</svg>`;
};
const eye = (x: number, y: number, name: string, turned: number) =>
  `<g transform="translate(${x} ${y})"><path d="M0 0L.6 -.28V.28Z" transform="rotate(${turned})" fill="#2a4a8a" opacity=".5"/><circle r=".17" fill="#2a4a8a"/><text y=".08" font-size=".24" text-anchor="middle" fill="#fff" font-weight="700">${name}</text></g>`;

function plan() {
  const grid: string[] = [];
  for (let x = -5; x <= 7; x++)
    grid.push(
      `<path d="M${x} ${VIEW.front}v-.12" stroke="${INK}" stroke-width=".03"/>${text(x, VIEW.front - 0.18, String(x), 0.15)}`,
    );
  const lamps = LAMPS.map(
    (x) =>
      `<circle cx="${x}" cy="${LAMP_HANGS.y}" r=".13" fill="none" stroke="#b58a00" stroke-width=".05"/>`,
  );
  const steps = MOSSLOTH.map(
    ({ x, y }, i) =>
      `<circle cx="${x}" cy="${y}" r=".12" fill="${FILL.mossloth}" stroke="${INK}" stroke-width=".025"/>${text(x, y + 0.055, String(i), 0.15, 'font-weight="700"')}`,
  );
  const shade = shadowOnWall(CINDRAKE_WORKS);
  return svg(
    `${room(true)}${lamps.join("")}${box(BOX_FIRST)}${text(BOX_FIRST.x, BOX_FIRST.y + 0.06, "box, 1st", 0.14, 'style="fill:#fff"')}${box(BOX_LAST)}${text(BOX_LAST.x, BOX_LAST.y + 0.06, "box, last", 0.14, 'style="fill:#fff"')}
${small(BAG, "#f6dfae", 0.115)}${text(BAG.x - 0.02, BAG.y - 0.17, "bag", 0.14)}${small(LONE_NUT, "#7a3b16", 0.06)}${text(LONE_NUT.x + 0.3, LONE_NUT.y + 0.06, "nut", 0.14)}
${steps.join("")}${text(MOSSLOTH[2].x + 0.1, 2.55, "Mossloth’s five places, 0.3 apart", 0.16)}
${figure("cindrake", { ...CINDRAKE_WORKS, faces: "right" })}<path d="M${shade.x - 1.2} ${WALL_Y - 0.05}h2.4" stroke="#3a2a55" stroke-width=".12"/>${text(shade.x, WALL_Y - 0.14, "its shadow, 4¼ times as big", 0.15)}
${text(OVEN.left + 0.8, 1.95, "oven", 0.2, 'style="fill:#fff"')}${text(-2.4, 1.24, "the box’s lane", 0.15)}
${eye(-0.6, 3, "A", -90)}${eye(7.1, 1.2, "B", 180)}${grid.join("")}`,
    1500,
  );
}
/** Seen from A: how high everything is. */
function heights() {
  const top = 2.75,
    w = VIEW.right - VIEW.left,
    up = (x: number, wide: number, from: number, tall: number, fill: string) =>
      `<rect x="${x - wide / 2}" y="${-from - tall}" width="${wide}" height="${tall}" fill="${fill}" stroke="${INK}" stroke-width=".025"/>`;
  const onBench = (it: Block, fill: string) =>
    up(it.x, it.wide, BENCH.tall, it.tall, fill);
  const body = (who: Who, x: number, from: number) =>
    `<g transform="translate(${x} ${-from})"><rect x="-.155" y="-.38" width=".31" height=".38" rx=".14" fill="${FILL[who]}" stroke="${INK}" stroke-width=".025"/><ellipse cy="-.59" rx=".3" ry=".25" fill="${FILL[who]}" stroke="${INK}" stroke-width=".025"/>${text(0, -0.52, who[0].toUpperCase(), 0.22, 'font-weight="700"')}</g>`;
  return `<svg viewBox="${VIEW.left} ${-top} ${w} ${top + 0.3}" width="1500" height="${(1500 * (top + 0.3)) / w}"><rect x="${VIEW.left}" y="${-top}" width="${w}" height="${top}" fill="#d9ebe4"/><rect x="${VIEW.left}" width="${w}" height=".3" fill="#cbb48f"/>
${up(DOOR.x, DOOR.wide, 0, DOOR.tall, "#a86f43")}${up((OVEN.left + OVEN.face) / 2, OVEN.face - OVEN.left, 0, OVEN.tall, "#5c5a63")}${up(OVEN.face - 0.06, 0.12, BENCH.tall, OVEN.mouth.tall, "#ff5a2a")}
${onBench(SACK, "#f7f1e4")}${onBench(CAKE, "#ffb3c7")}${onBench(CAKE_BOX, "#fffdf6")}${onBench(BARE_CAKE, "#ffe3b0")}
${up((BENCH.left + BENCH.right) / 2, BENCH.right - BENCH.left, 0, BENCH.tall, "#e6c79a")}${up(BOX_FIRST.x, BOX.wide, BENCH.tall, BOX.tall, "#b27a45")}
${body("cindrake", 1.42, BENCH.tall)}${body("mossloth", MOSSLOTH[0].x, 0)}${body("voltkit", 0.75, 0)}${body("pyranda", 4.9, 0)}${LAMPS.map((x) => `<path d="M${x} ${-top}v.35" stroke="${INK}" stroke-width=".03"/><path d="M${x - 0.16} ${-top + 0.5}L${x} ${-top + 0.33}L${x + 0.16} ${-top + 0.5}Z" fill="#ffd34d" stroke="${INK}" stroke-width=".02"/>`).join("")}</svg>`;
}
function beat(it: Beat) {
  const held = it.box?.held;
  const loose = [
    it.box && !held ? box(it.box) : "",
    it.bag ? small(it.bag, "#f6dfae", 0.115) : "",
    it.nut ? small(it.nut, "#7a3b16", 0.07) : "",
    it.spoon
      ? `<path d="M${it.spoon.x - 0.25} ${it.spoon.y}h.5" stroke="#8a5a2c" stroke-width=".09" stroke-linecap="round"/>`
      : "",
  ].join("");
  const cast = (Object.entries(it.who) as [Who, Stand][])
    .map(([who, stand]) => figure(who, stand))
    .join("");
  const moves = (it.moves ?? []).map(({ from, to }) => arrow(from, to));
  const says = [
    held ? `the box is with ${held[0].toUpperCase()}${held.slice(1)}` : "",
    it.ovenShut ? "the oven is shut" : "",
    ...(it.moves ?? []).map(({ what }) => `arrow: ${what}`),
  ].filter(Boolean);
  return `<figure>${svg(`${room(false, it.ovenShut)}${loose}${cast}${held ? `<g opacity=".9">${box(it.box!, true)}</g>` : ""}${moves.join("")}`, 745)}<figcaption><b>Shot ${it.shot}. ${it.name}.</b> ${says.join("; ")}</figcaption></figure>`;
}

const html = `<style>body{margin:0;padding:24px;background:#fff;font-family:"Liberation Sans",Arial,sans-serif;color:${INK};width:1500px}h1{font-size:34px;margin:0 0 4px}h2{font-size:23px;margin:16px 0 6px}p{font-size:19px;margin:0 0 10px}svg{display:block}.beats{display:grid;grid-template-columns:745px 745px;gap:10px}figure{margin:0}figcaption{font-size:18px;padding:4px 2px 8px}</style>
<h1>Episode 2: Sweet Kitchen, the map</h1><p>One unit is a champion’s height. Seen from above; we look from the bottom edge. A, B: where the camera looks from. Rings: the hanging lamps. V Voltkit, P Pyranda, M Mossloth, C Cindrake: the circle is the head, the black point the way it faces, a thick ring stands on the bench.</p>
${plan()}<h2>Heights, seen from A (the first knock)</h2>${heights()}<h2>Who stands where</h2><div class="beats">${BEATS.map(beat).join("")}</div>`;
await withPage({ width: 1548, height: 800 }, async (page) => {
  await page.setContent(html);
  writeFileSync(out, await page.screenshot({ fullPage: true, type: "png" }));
});
