/**
 * The roof's map as one picture: from above with the three runs, the heights
 * from the front, and the dark scene with its five shadows, all from
 * roof-map.ts.
 *   npx tsx scripts/series/episodes/ep3/plan/draw-map.mts <out.png>
 */
import { writeFileSync } from "node:fs";
import { withPage } from "../../../../champion-redesign/browser";
import {
  AIR_CONDITIONERS,
  DOORBELL,
  ELEVATOR,
  FIFTH,
  FLAME,
  HOUSE,
  HOUSE_DOOR,
  HUDDLE,
  OPEN_FLOOR,
  PARAPET,
  RAIL,
  ROOF,
  SIGNS,
  SIGNS_Y,
  STAIRS,
  STAIRS_DOOR,
  TANK,
  VENT_PIPE,
  WASHING,
  shadowOnBricks,
  type Block,
  type Spot,
} from "../roof-map";

const [out] = process.argv.slice(2);
if (!out) throw new Error("Say where the map goes");

const INK = "#211a2c",
  WIDE = 1500;
const FILL = {
  voltkit: "#ffd34d",
  pyranda: "#e0562f",
  mossloth: "#8ec963",
  coilemur: "#ff9d4a",
} as const;
type Who = keyof typeof FILL;
const RUNS = ["#d81b60", "#0277bd", "#6a1b9a"] as const;

const text = (x: number, y: number, s: string, size = 0.26, more = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${INK}" ${more}>${s}</text>`;
const box = (x0: number, x1: number, y0: number, y1: number, fill: string) =>
  `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${fill}" stroke="${INK}" stroke-width=".04"/>`;
const plan = (it: Block, fill: string, name: string, size?: number) =>
  box(it.x0, it.x1, it.back, it.front, fill) +
  text((it.x0 + it.x1) / 2, (it.back + it.front) / 2 + 0.09, name, size);
const figure = (who: Who, { x, y }: Spot, r = 0.3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${FILL[who]}" stroke="${INK}" stroke-width=".04"/>${text(x, y + r * 0.35, who[0].toUpperCase(), r, 'font-weight="700"')}`;
const run = (i: number, way: string, x: number, y: number) =>
  `<path d="${way}" fill="none" stroke="${RUNS[i]}" stroke-width=".09" marker-end="url(#tip${i})"/><circle cx="${x}" cy="${y}" r=".24" fill="${RUNS[i]}"/><text x="${x}" y="${y + 0.1}" font-size=".3" text-anchor="middle" fill="#fff" font-weight="700">${i + 1}</text>`;
const tips = RUNS.map(
  (color, i) =>
    `<marker id="tip${i}" viewBox="0 0 4 4" refX="2.5" refY="2" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L4 2L0 4Z" fill="${color}"/></marker>`,
).join("");
const svg = (x0: number, y0: number, x1: number, y1: number, inner: string) =>
  `<svg viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${WIDE}" height="${(WIDE * (y1 - y0)) / (x1 - x0)}"><defs>${tips}</defs>${inner}</svg>`;

function fromAbove() {
  const { left, far, house } = AIR_CONDITIONERS;
  const signs = Object.entries(SIGNS).map(
    ([name, it]) =>
      `<rect x="${it.x - it.wide / 2}" y="${SIGNS_Y - 0.1}" width="${it.wide}" height=".2" fill="${name === "cat" ? "#ff3aa8" : "#26c3dd"}"/>${text(it.x, SIGNS_Y - 0.2, name === "cat" ? "neon cat" : name === "open" ? "OPEN 24H" : "RAMEN")}`,
  );
  const start: Spot = { x: 7.3, y: 0.7 };
  return svg(
    -9.8,
    -5.5,
    11,
    4,
    `<rect x="-9.8" y="-5.5" width="20.8" height="9.5" fill="#3c3357"/>
<rect x="-9.8" y="-5.5" width="20.8" height="1.3" fill="#b9aee0"/>
${box(ROOF.x0, ROOF.x1, ROOF.back, ROOF.front, "#a7abc4")}
<rect x="${OPEN_FLOOR.x0}" y="${OPEN_FLOOR.back}" width="${OPEN_FLOOR.x1 - OPEN_FLOOR.x0}" height="${OPEN_FLOOR.front - OPEN_FLOOR.back}" fill="#dfe2ee"/>
${text(-3, 2.45, "light floor = open floor: feet only here", 0.24)}
<rect x="${ROOF.x0}" y="${PARAPET.y - PARAPET.thick}" width="${ROOF.x1 - ROOF.x0}" height="${PARAPET.thick}" fill="#8a4a50"/>
${signs.join("")}
${plan(STAIRS, "#9c6a6c", "stairs")}<rect x="${STAIRS_DOOR.x0}" y="${STAIRS.front - 0.06}" width="${STAIRS_DOOR.x1 - STAIRS_DOOR.x0}" height=".14" fill="${INK}"/>
${plan(ELEVATOR, "#a8e6f2", "elevator", 0.24)}
${plan(HOUSE, "#b5686a", "Coilemur's house, bricks")}<rect x="${HOUSE_DOOR.x0}" y="${HOUSE.front - 0.06}" width="${HOUSE_DOOR.x1 - HOUSE_DOOR.x0}" height=".14" fill="${INK}"/>${text(8.75, HOUSE.front - 0.2, "iron door", 0.22)}
<circle cx="${TANK.x}" cy="${TANK.y}" r="${TANK.radius}" fill="#b98a6a" stroke="${INK}" stroke-width=".04"/>${text(TANK.x, TANK.y + 0.05, "water", 0.24)}${text(TANK.x, TANK.y + 0.3, "tank", 0.24)}
<circle cx="${VENT_PIPE.x}" cy="${VENT_PIPE.y}" r="${VENT_PIPE.radius}" fill="#8d8aa3" stroke="${INK}" stroke-width=".04"/>${text(VENT_PIPE.x + 0.1, VENT_PIPE.y + 0.42, "pipe", 0.2)}
<rect x="${RAIL.x0}" y="${RAIL.y - RAIL.wide / 2}" width="${RAIL.x1 - RAIL.x0}" height="${RAIL.wide}" fill="#ffd21f" stroke="${INK}" stroke-width=".05" stroke-dasharray=".2 .1"/>${text(-0.6, RAIL.y - 0.2, "power rail", 0.22)}
<path d="M${WASHING.x0} ${WASHING.y}H${WASHING.x1}" stroke="#fff" stroke-width=".12"/>${text(WASHING.x0 - 0.65, WASHING.y + 0.07, "washing", 0.22)}
${plan(left, "#c3cbdb", "AC")}${plan(far, "#c3cbdb", "AC")}${plan(house, "#c3cbdb", "AC")}
${run(0, `M${start.x} 1.1C4 1.7 -2 1.5 ${STAIRS_DOOR.x1 - 0.2} -1.7`, -0.6, 1.1)}
${run(1, `M${start.x} .45C5 .4 3.5 .1 2.4 .15C1.4 .2 .7 .2 .3 -.4C-.2 -1.2 0 -2.2 1.5 -2.55`, 0.15, -0.8)}
${run(2, `M${start.x} .2C5.5 -.3 3.4 -.2 3.1 -1.5C2.9 -2.9 1.6 ${RAIL.y} -.4 ${RAIL.y}`, 3, -1.1)}
${figure("coilemur", { x: 8.75, y: -1.2 })}${figure("voltkit", start)}${figure("pyranda", { x: 6.3, y: 1.7 })}${figure("mossloth", { x: 5.3, y: 1.2 })}
${Array.from({ length: 19 }, (_, i) => text(i - 8, 3.85, String(i - 8), 0.22, 'style="fill:#fff"')).join("")}`,
  );
}
function fromTheFront() {
  const wall = (it: Block, fill: string, name: string) =>
    box(it.x0, it.x1, -it.tall, 0, fill) +
    text((it.x0 + it.x1) / 2, -it.tall + 0.35, name);
  const signs = Object.values(SIGNS).map(
    (it) =>
      `<rect x="${it.x - it.wide / 2}" y="${-it.up - it.tall}" width="${it.wide}" height="${it.tall}" rx="${it === SIGNS.cat ? it.wide / 2 : 0.1}" fill="${it === SIGNS.cat ? "#ff8fcd" : "#8fe3f0"}" stroke="${INK}" stroke-width=".04"/>`,
  );
  const body = (who: Who, x: number) =>
    `<rect x="${x - 0.16}" y="-.45" width=".32" height=".45" rx=".14" fill="${FILL[who]}" stroke="${INK}" stroke-width=".03"/><ellipse cx="${x}" cy="-.68" rx=".3" ry=".3" fill="${FILL[who]}" stroke="${INK}" stroke-width=".03"/>`;
  return svg(
    -9.8,
    -4.6,
    11,
    0.35,
    `<rect x="-9.8" y="-4.6" width="20.8" height="4.95" fill="#d9d3ee"/>${signs.join("")}
${box(ROOF.x0, ROOF.x1, -PARAPET.tall, 0, "#c79094")}
${wall(ELEVATOR, "#a8e6f2", "elevator")}${wall(STAIRS, "#9c6a6c", "stairs")}${box(STAIRS_DOOR.x0, STAIRS_DOOR.x1, -STAIRS_DOOR.tall, 0, "#4b3a4c")}
${wall(AIR_CONDITIONERS.far, "#c3cbdb", "")}${wall(AIR_CONDITIONERS.left, "#c3cbdb", "")}
<path d="M${WASHING.x0} ${-WASHING.up}H${WASHING.x1}" stroke="#fff" stroke-width=".07"/>
${box(TANK.x - TANK.radius, TANK.x + TANK.radius, -TANK.drum, -TANK.legs, "#b98a6a")}<path d="M${TANK.x - TANK.radius - 0.08} ${-TANK.drum}L${TANK.x} ${-TANK.top}L${TANK.x + TANK.radius + 0.08} ${-TANK.drum}Z" fill="#8f6a5c" stroke="${INK}" stroke-width=".04"/><path d="M${TANK.x - 0.7} 0V${-TANK.legs}M${TANK.x + 0.7} 0V${-TANK.legs}" stroke="${INK}" stroke-width=".09"/>
${box(VENT_PIPE.x - VENT_PIPE.radius, VENT_PIPE.x + VENT_PIPE.radius, -VENT_PIPE.tall, 0, "#8d8aa3")}
${wall(HOUSE, "#b5686a", "bricks for the five shadows")}${box(HOUSE_DOOR.x0, HOUSE_DOOR.x1, -HOUSE_DOOR.tall, 0, "#4b3a4c")}<circle cx="${DOORBELL.x}" cy="${-DOORBELL.up}" r=".09" fill="#ffd21f" stroke="${INK}" stroke-width=".03"/>
${wall(AIR_CONDITIONERS.house, "#c3cbdb", "")}
${body("mossloth", -3.4)}${body("voltkit", -0.4)}${body("pyranda", 6.1)}${body("coilemur", 7.4)}<path d="M-9.8 0H11" stroke="${INK}" stroke-width=".05"/>`,
  );
}
function theShadows() {
  const shape = (at: Spot & { up: number }, tall: number, wide: number) => {
    const foot = shadowOnBricks(at),
      top = shadowOnBricks({ ...at, up: at.up + tall });
    return { ...foot, top: top.up, wide: wide * foot.times };
  };
  const heads = Object.entries(HUDDLE).map(([who, spot]) => {
    const it = shape({ ...spot, up: 0 }, who === "mossloth" ? 1 : 0.78, 0.6);
    return `<ellipse cx="${it.x}" cy="${-it.top + it.wide / 2}" rx="${it.wide / 2}" ry="${it.wide / 2}" fill="#3a2230"/><rect x="${it.x - it.wide * 0.35}" y="${-it.top + it.wide * 0.6}" width="${it.wide * 0.7}" height="${it.top}" fill="#3a2230"/>${text(it.x, -it.top - 0.1, who, 0.17)}`;
  });
  // The air conditioner's own shadow: what the fifth sits on.
  const { x0, x1, back, front, tall } = AIR_CONDITIONERS.house;
  const [left, right] = [
      shadowOnBricks({ x: x0, y: front, up: tall }),
      shadowOnBricks({ x: x1, y: back, up: tall }),
    ],
    near = shadowOnBricks({ x: x1, y: front, up: tall });
  const unit = `<path d="M${left.x} 0V${-left.up}H${near.x}L${right.x} ${-right.up}V0Z" fill="#3a2230"/>`;
  const pip = shape(FIFTH, 0.42, 0.42),
    // A sprout, never two ears: one short stem, and two leaves with a belly
    // and a pointed tip, one longer and tilted further out than the other.
    neck = { x: pip.x, y: -pip.top - 0.07 },
    leaf = (tilt: number, long: number) =>
      `<path transform="translate(${neck.x} ${neck.y}) rotate(${tilt}) scale(${long})" d="M0 0C-.2 -.12 -.2 -.34 0 -.5C.2 -.34 .2 -.12 0 0Z" fill="#3a2230"/>`,
    sprout = `<path d="M${pip.x} ${-pip.top + 0.05}V${neck.y}" stroke="#3a2230" stroke-width=".07"/>${leaf(-62, 0.72)}${leaf(38, 0.92)}`;
  return svg(
    2.6,
    -3.5,
    11,
    2.5,
    `<rect x="2.6" y="-3.5" width="8.4" height="6" fill="#4b4163"/>
<rect x="${HOUSE.x0}" y="${-HOUSE.tall}" width="${HOUSE.x1 - HOUSE.x0}" height="${HOUSE.tall}" fill="#e2a08c"/>
<g><clipPath id="wall"><rect x="${HOUSE.x0}" y="${-HOUSE.tall}" width="${HOUSE.x1 - HOUSE.x0}" height="${HOUSE.tall}"/></clipPath><g clip-path="url(#wall)">${unit}${heads.join("")}<ellipse cx="${pip.x}" cy="${-(pip.up + pip.top) / 2}" rx="${pip.wide / 2}" ry="${(pip.top - pip.up) / 2}" fill="#3a2230"/>${sprout}</g></g>
${text(pip.x + 0.1, -2.25, "the fifth", 0.2)}
<g transform="translate(0 1.75) scale(1 .55)"><rect x="2.6" y="${HOUSE.front}" width="8.4" height="4.4" fill="#dfe2ee"/><path d="M2.6 ${HOUSE.front}H11" stroke="${INK}" stroke-width=".05"/>${plan(AIR_CONDITIONERS.house, "#c3cbdb", "")}
${Object.entries(HUDDLE)
  .map(([who, spot]) => figure(who as Who, spot))
  .join(
    "",
  )}<circle cx="${FIFTH.x}" cy="${FIFTH.y}" r=".21" fill="#9be07a" stroke="${INK}" stroke-width=".04"/><circle cx="${FLAME.x}" cy="${FLAME.y}" r=".13" fill="#ff8a1f"/></g>`,
  );
}

const page = `<body style="margin:0;padding:24px;width:${WIDE}px;font-family:Arial,sans-serif;color:${INK};background:#fff">
<h1 style="font-size:36px;margin:0 0 8px">Episode 3: Neon Rooftop, the map</h1>
<p style="font-size:22px;margin:0 0 12px">One unit is a champion's height. Seen from above; we look from the bottom edge. V Voltkit, P Pyranda, M Mossloth, C Coilemur. 1, 2, 3: the three runs, each to another place.</p>
${fromAbove()}
<h2 style="font-size:28px;margin:20px 0 8px">Heights, from the front</h2>${fromTheFront()}
<h2 style="font-size:28px;margin:20px 0 8px">The dark scene: where the flame throws each shadow</h2>
<p style="font-size:22px;margin:0 0 12px">Above: the bricks. Below: the floor from above, with the flame (orange). The green dot is never in the film's picture: only its shadow is.</p>${theShadows()}</body>`;
await withPage({ width: WIDE + 48, height: 1000 }, async (tab) => {
  await tab.setContent(page);
  writeFileSync(out, await tab.screenshot({ fullPage: true }));
});
