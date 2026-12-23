// Draw the dens' room maps over the dens' own pictures (docs/den-keepers.md,
// "The room map"): each object named with its layer, what nobody can rest on
// in red, each surface in its kind's colour with its depth, and under the
// picture who can be there and why. A drawing for people; the game never
// shows it.
//
//   PW_CHROMIUM=<chrome> npx tsx scripts/keeper-paint/room-maps.mts <pictures> <out> [den,...]
//
// <pictures>/<den>.png: the empty den, den units x -200 to 1800 and
// y -100 to 800.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { DENS, DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import {
  heightOf,
  overlap,
} from "../../apps/client/src/story/den-keepers/rooms/fits";
import { reachRefusal } from "../../apps/client/src/story/den-keepers/rooms/reach";
import {
  nameOf,
  type BodyId,
} from "../../apps/client/src/story/den-keepers/who";
import { BODIES } from "../../apps/client/src/story/den-keepers/rooms/bodies";
import { slotsOf } from "../../apps/client/src/story/den-keepers/rooms/slots";
import { placed } from "./planned";
import { ROOM_PLANS } from "./room-plans";
import type {
  Box,
  RoomMap,
  Layer,
  Surface,
  SurfaceKind,
} from "../../apps/client/src/story/den-keepers/rooms/types";

const [pictures, out, only] = process.argv.slice(2);
const X0 = -200,
  Y0 = 84,
  W = 2000,
  H = 500;
const KIND: Record<SurfaceKind, string> = {
  floor: "#2fbf5b",
  top: "#2f7dff",
  wall: "#ff9d1e",
  glass: "#19d3e6",
  air: "#c07bff",
  inside: "#ffe14d",
};
const RED = "#ff2b3d";
const LAYER: Record<Layer, string> = {
  far: "outside",
  flat: "on the wall",
  fixed: "built on the wall",
  hung: "hangs in front",
  set: "on top of it",
  floor: "on the floor",
};
/** What each screen shows of the room, left to right (measured in the Lobby). */
const VIEWS: [string, number, number][] = [
  ["iPad 1024, alone", 320, 1280],
  ["667 phone, alone", 160, 1440],
  ["667, party of four", 0, 1600],
  ["852 phone, party of four", -176, 1776],
];

const cut = (box: Box): Box => [
  Math.max(box[0], X0),
  Math.max(box[1], Y0),
  Math.min(box[2], X0 + W),
  Math.min(box[3], Y0 + H),
];
const rect = (box: Box, style: string) => {
  const [a, b, c, d] = cut(box);
  return `<rect x="${a}" y="${b}" width="${Math.max(2, c - a)}" height="${Math.max(3, d - b)}" ${style}/>`;
};

/** Labels already placed on this picture, so the next one finds free room. */
class Labels {
  private readonly taken: Box[] = [];
  private markup = "";
  /** `spots`: where it would like its left top, best first. */
  put(
    text: string,
    spots: [number, number][],
    fill: string,
    ink: string,
    size = 11,
  ) {
    const w = text.length * size * 0.61 + 9,
      h = size + 5;
    const tries = spots.flatMap(([x, y]) =>
      Array.from(
        { length: 9 },
        (_, i) =>
          [x, y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (h + 1)] as const,
      ),
    );
    const at = (x: number, y: number): Box => {
      const left = Math.min(Math.max(x, X0 + 2), X0 + W - w - 2);
      const top = Math.max(y, Y0 + 2);
      return [left, top, left + w, top + h];
    };
    const hits = (b: Box) =>
      this.taken.filter(
        (t) => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3],
      ).length;
    const [x, y] = [...tries].sort(
      (a, b) => hits(at(...a)) - hits(at(...b)),
    )[0];
    const box = at(x, y);
    this.taken.push(box);
    this.markup += `<rect x="${box[0]}" y="${box[1]}" width="${w}" height="${h}" rx="3" fill="${fill}" fill-opacity=".92"/><text x="${box[0] + 4}" y="${box[1] + size}" font-size="${size}" fill="${ink}">${text}</text>`;
  }
  draw = () => this.markup;
}

const BODY_IDS = Object.keys(BODIES) as BodyId[];
/** Who lives in this room: an outline as large as each, home solid, visits dashed. */
function plannedArt(den: (typeof DEN_IDS)[number], labels: Labels) {
  const plan = ROOM_PLANS[den];
  if (!plan) return "";
  const homes: [BodyId, Box][] = [];
  return BODY_IDS.flatMap((id) => {
    const { home, visits = [] } = plan[id];
    return [home, ...visits].map((spot, i) => {
      const box = placed(id, ROOMS[den], spot);
      if (!i) {
        const met = homes.find(([, b]) => overlap(b, box));
        if (met)
          throw new Error(`${den}: ${nameOf(id)} is in ${nameOf(met[0])}`);
        homes.push([id, box]);
      }
      labels.put(
        i ? `${nameOf(id)} visits` : nameOf(id),
        [
          [box[0] + 3, box[1] + 3],
          [box[0] + 3, box[3] - 20],
        ],
        i ? "#fff" : "#ffe14d",
        "#111",
        13,
      );
      return `<rect x="${box[0]}" y="${box[1]}" width="${box[2] - box[0]}" height="${box[3] - box[1]}" rx="22" fill="#fff" fill-opacity="${i ? 0.12 : 0.34}" stroke="${i ? "#fff" : "#ffe14d"}" stroke-width="3" ${i ? 'stroke-dasharray="7 5"' : ""}/>`;
    });
  }).join("");
}

const letter = (i: number) => String.fromCharCode(65 + i);
/** Those given a place there, not only those it would bear. */
const names = (room: RoomMap, s: Surface) =>
  BODY_IDS.filter((id) => slotsOf(id, room).some((p) => p.surface === s)).map(
    nameOf,
  );

function surfaceArt(room: RoomMap, s: Surface, i: number, labels: Labels) {
  const c = KIND[s.kind],
    [x0, y0, x1, y1] = s.box;
  const nobody = names(room, s).length === 0;
  let art = "";
  if (s.kind === "floor" || s.kind === "top") {
    // A top seen edge on is drawn as a band on its line.
    const box: Box = y1 - y0 < 6 ? [x0, y0 - 3, x1, y0 + 5] : s.box;
    art += rect(
      box,
      `fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="1.5" stroke-dasharray="5 4"`,
    );
    if (!nobody)
      for (const [a, b] of s.free ?? [[x0, x1]])
        art += rect(
          [a, box[1], b, box[3]],
          `fill="${c}" fill-opacity=".5" stroke="${c}" stroke-width="2"`,
        );
  } else
    art += rect(
      s.box,
      `fill="${c}" fill-opacity="${s.kind === "air" ? 0.1 : 0.24}" stroke="${c}" stroke-width="2" ${s.kind === "air" ? 'stroke-dasharray="9 6"' : ""}`,
    );
  const deep = s.depth ? ` ${s.depth} deep` : "";
  labels.put(
    `${letter(i)}${deep}${nobody ? ", nobody" : ""}`,
    s.kind === "floor"
      ? [[Math.max(x0, 600) + 4, y1 - 18]]
      : [
          [x0 + 4, y0 + 6],
          [x1 - 70, y1 - 20],
          [x0 + 4, y1 - 20],
        ],
    c,
    "#111",
    14,
  );
  return art;
}

function page(den: (typeof DEN_IDS)[number]) {
  const room = ROOMS[den],
    labels = new Labels(),
    planned = plannedArt(den, labels),
    picture = readFileSync(`${pictures}/${den}.png`).toString("base64");
  const surfaces = room.surfaces
    .map((s, i) => surfaceArt(room, s, i, labels))
    .join("");
  const objects = room.objects
    .map((o) => {
      const [x0, y0, x1, y1] = cut(o.box);
      labels.put(
        `${o.name}${o.name.length < 26 ? ` · ${LAYER[o.layer]}` : ""}`,
        [
          [x0 + 2, y0 + 2],
          [x0 + 2, y1 - 16],
          [x1 - 90, y0 + 2],
        ],
        o.not ? RED : "#111",
        "#fff",
      );
      return o.not
        ? rect(o.box, `fill="url(#no)" stroke="${RED}" stroke-width="1.5"`)
        : rect(
            o.box,
            `fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 3"`,
          );
    })
    .join("");
  const views = VIEWS.map(
    ([name, a, b], i) =>
      `<path d="M${a} ${548 + i * 9}H${b}M${a} ${544 + i * 9}v8M${b} ${544 + i * 9}v8" stroke="#fff" stroke-width="2"/><text x="${a + 6}" y="${546 + i * 9}" font-size="9" fill="#fff" stroke="#000" stroke-width="2.5" paint-order="stroke">${name}</text>`,
  ).join("");
  const rows = room.surfaces
    .map((s, i) => {
      const who = names(room, s);
      const refused = BODY_IDS.map(
        (id) => [id, reachRefusal(id, room, s)] as const,
      ).filter(([, why]) => why && !why.startsWith("not by nature"));
      const up = s.kind === "top" ? `, ${heightOf(room, s)} up` : "";
      return `<li><b style="background:${KIND[s.kind]}">${letter(i)}</b><p><strong>${s.kind}${s.depth ? `, ${s.depth} deep (${s.known})` : ""}${up}</strong> ${s.why} <em>${who.length ? `Fits: ${who.join(", ")}.` : "Nobody."}</em>${refused.length ? ` <small>${refused.map(([id, why]) => `${nameOf(id)}: ${why}`).join(". ")}.</small>` : ""}</p></li>`;
    })
    .join("");
  const plan = ROOM_PLANS[den];
  const lives = plan
    ? BODY_IDS.map((id) => {
        const { home, visits = [], does } = plan[id];
        const at = [home, ...visits]
          .map(([on]) => letter(room.surfaces.findIndex((s) => s.id === on)))
          .join(", ");
        return `<li><p><strong>${nameOf(id)} (${at})</strong> ${does}</p></li>`;
      }).join("")
    : "";
  const red = room.objects
    .filter((o) => o.not)
    .map((o) => `<span><i>${o.name}</i> ${o.not}</span>`)
    .join("");
  const key = Object.entries(KIND)
    .map(([k, c]) => `<b style="background:${c}">${k}</b>`)
    .join("");
  return `<style>*{box-sizing:border-box;margin:0}body{width:${W}px;background:#17161c;color:#eee;font:15px/1.35 "DejaVu Sans",sans-serif}h1{font-size:24px;padding:10px 14px;display:flex;gap:10px;align-items:center}h2{font-size:17px;padding:12px 14px 0;color:#ffe08a}h1 b{font-size:14px;color:#111;padding:2px 9px;border-radius:4px}h1 b.no{background:${RED};color:#fff}svg{display:block}ul{columns:2;column-gap:26px;padding:14px;list-style:none}li{break-inside:avoid;display:flex;gap:10px;padding:5px 0}li b{flex:none;width:26px;height:26px;border-radius:4px;color:#111;display:grid;place-items:center}em{font-style:normal;color:#ffe08a;font-weight:700}small{color:#a9a6b5;font-size:13px}.red{padding:4px 14px 18px;font-size:13px;color:#ffb9bf}.red span{margin-right:16px;display:inline-block}.red i{font-style:normal;font-weight:700;color:#fff;background:${RED};padding:0 5px;border-radius:3px}</style>
<h1>${DENS[den].name}: the room map ${key}<b class="no">not a surface</b></h1>
<svg width="${W}" height="${H}" viewBox="${X0} ${Y0} ${W} ${H}" font-family="DejaVu Sans" font-weight="700"><defs><pattern id="no" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="${RED}" stroke-width="3" stroke-opacity=".55"/></pattern></defs><image href="data:image/png;base64,${picture}" x="-200" y="-100" width="2000" height="900"/>${objects}${surfaces}${planned}${views}${labels.draw()}</svg>
${lives ? `<h2>Who lives where, and what each does there</h2><ul>${lives}</ul>` : ""}<h2>Every surface: what it is, how deep and how high (den units; Cragmuff is 108 wide)</h2><ul>${rows}</ul><h2>Nobody rests on these</h2><div class="red">${red}</div>`;
}

const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const tab = await browser.newPage({
  viewport: { width: W, height: 900 },
  deviceScaleFactor: 1.6,
});
for (const den of DEN_IDS.filter(
  (id) => !only || only.split(",").includes(id),
)) {
  await tab.setContent(page(den));
  await tab.screenshot({ path: `${out}/room-${den}.png`, fullPage: true });
}
await browser.close();
