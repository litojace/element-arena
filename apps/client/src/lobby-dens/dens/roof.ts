/**
 * Rooftop (2,500 coins): modeled and lit in Blender (scripts/den-blender/roof,
 * docs/lobby-dens.md "Dens modeled in Blender"). Its pictures hold the still
 * roof at night: a deck behind a brick parapet and its railing, the city past
 * it with its tallest tower on the room's axis, floodlit, its crown over the
 * party; the moon, a wooden water tower with a dish, a billboard with a bolt
 * and a neon cat; the stairwell hut with its yellow door, a telescope, a
 * bench with the cat asleep on it, a planter of tomatoes and a striped rug.
 *
 * Here is what lives over them: stars twinkle and one shoots now and then,
 * windows light up and go dark, the neon buzzes and the marquee chases, a
 * plane blinks its way across (no clouds: owner, 9 Dec), the string lights
 * breathe, beacons pulse, the air-con fan turns, the vent smokes, the mug
 * steams, the lantern flickers, the cat dreams of a fish, the balloon and the
 * plants sway and fireflies drift over the planter. And the flat roof that
 * stands in until the pictures are in.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  LIT,
  MINT,
  PAPER,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
  fallback,
  ground,
  moves,
  n,
  paintSlot,
  svg,
} from "../kit";
import { matOutline, standsIn } from "../modeled/pieces";
import room from "../modeled/roof.json";

const { pictures, moon, spire, billboard, catSign, cord } = room;
const slot = (name: keyof typeof pictures) => paintSlot(name, pictures[name]);
const RUG = matOutline(room.rug);
const WARM = "#ffe3a0";

const glow = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#den-glow)"/>`;
/** One piece of a loop that starts on its own beat. */
const each = <T>(
  things: readonly T[],
  loop: string,
  apart: number,
  draw: (thing: T, i: number) => string,
) =>
  things
    .map((thing, i) => `<g ${moves(loop, -i * apart)}>${draw(thing, i)}</g>`)
    .join("");

/** Stars that twinkle over the picture's still ones: x, y, how big. */
const STARS = [
  [470, 64, 10],
  [760, 40, 8],
  [1180, 70, 11],
  [180, 120, 8],
  [1530, 60, 9],
  [-210, 60, 9],
  [960, 92, 6],
  [1840, 96, 8],
  [330, -60, 9],
  [1020, -90, 8],
  [-60, -150, 8],
  [1640, -140, 9],
] as const;
const star = (x: number, y: number, s: number) => {
  const c = n(s * 0.2);
  return `<path transform="translate(${x} ${y})" d="M0 ${-s}Q${c} ${-c} ${s} 0Q${c} ${c} 0 ${s}Q${-c} ${c} ${-s} 0Q${-c} ${-c} 0 ${-s}Z" fill="#fff"/>`;
};

/** A shooting star falls down to the left, its trail behind it (up and to the
 * right, where it came from), thinning to nothing. */
const SHOOTING = `<g class="den-m den-shoot"><path ${LIT} d="M1.1 3.3L152 -48L-1.1 -3.3Z" fill="#fff" opacity=".8"/><path ${LIT} d="M1.6 5L66 -21L-1.6 -5Z" fill="${GOLD}" opacity=".5"/><circle ${LIT} r="5" fill="#fff"/></g>`;

/** A plane that flies to the right, lit as a real one is: green on its right
 * wing (the near one), red on the far left, white on the tail, all steady;
 * only the red beacon under its belly blinks. */
const PLANE = `<g class="den-m den-cross" style="--t:38s;--x:2000px;--d:-12s"><g transform="translate(-130 84)"><path d="M0 0h44c8 0 12 3 12 5s-4 5-12 5H6L-4-6h6Z" fill="#c9c9de" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M18 2l-8 14h7l14-14M20 2 14-6h5l8 8" fill="#a9a9c6" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M26 3h3M32 3h3M38 3h3" stroke="${INK}" stroke-width="2"/><circle ${LIT} cx="15.5" cy="-6" r="1.6" fill="${HOT}"/><circle ${LIT} cx="13.5" cy="16" r="2.4" fill="${MINT}"/><circle ${LIT} cx="-3" cy="-5.5" r="1.6" fill="#fff"/><circle ${moves("den-blink")} cx="30" cy="11" r="2.6" fill="${HOT}"/></g></g>`;

/** Windows somebody lights and leaves (scripts/den-blender/roof/city.py
 * leaves them dark). */
const windows = () =>
  each(
    room.blinks,
    "den-window",
    0.83,
    ([x, y], i) =>
      `<rect x="${x}" y="${y}" width="10" height="13" fill="${[GOLD, WARM, "#ffb07c"][i % 3]}"/>`,
  );

const beacons = () =>
  room.beacons
    .map(
      ({ x, y }, i) =>
        `<circle ${moves("den-beacon", -i * 0.6)} cx="${x}" cy="${y}" r="12" fill="${HOT}" opacity=".5"/><circle cx="${x}" cy="${y}" r="4" fill="${HOT}"/>`,
    )
    .join("");

/** The billboard's bulbs, every other one lit by turns. */
const marquee = () =>
  each([0, 1], "den-blink", 0.8, (odd) =>
    room.marquee
      .filter((_, i) => i % 2 === odd)
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="9" fill="url(#den-glow)"/><circle cx="${x}" cy="${y}" r="3.6" fill="${odd ? WARM : GOLD}"/>`,
      )
      .join(""),
  );

const middle = (sign: typeof billboard) =>
  [n((sign.x0 + sign.x1) / 2), n((sign.y0 + sign.y1) / 2)] as const;
const neon = () =>
  `<g ${moves("den-neon")}>${glow(...middle(billboard), 92)}${slot("bolt")}</g><g ${moves("den-neon", -1.3)}>${glow(...middle(catSign), 84)}${slot("neon-cat")}</g>`;

/** Each bulb's middle, under its cord (scripts/den-blender/roof/deck.py). */
const BULB_DROP = 16;
const bulbs = Array.from({ length: room.bulbs }, (_, i) => {
  const t = (i + 0.5) / room.bulbs;
  return [
    n(cord.x0 + (cord.x1 - cord.x0) * t),
    n(cord.y + 4 * cord.sag * t * (1 - t) + BULB_DROP),
  ] as const;
});

const { hutLamp, lantern, vent, mug, sleeper } = room;
const wisp = (d: string, colour: string, wide: number) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round" opacity=".7"/>`;
const hutLife = () =>
  `<g ${moves("den-glow", -0.4)}>${glow(hutLamp.x, hutLamp.y, 62)}</g>${glow(lantern.x, lantern.y, 46)}<g ${moves("den-flicker", -0.3)}><path d="M${lantern.x} ${lantern.y - 8}c-5 7-5 12 0 15 5-3 5-8 0-15Z" fill="#ff9f3a"/></g>
<g ${moves("den-smoke", -1.2)}>${wisp(`M${vent.x - 3} ${vent.y - 4}c-8-10 8-16 0-26M${vent.x + 5} ${vent.y - 30}c6-8-4-12 2-18`, "#c9c6e0", 4)}</g><g ${moves("den-spin")}>${slot("fan")}</g>`;
/** The sleeping cat dreams of a fish: one soft bubble, always whole. */
const dream = () => {
  const [u, v] = [sleeper.x + 32, sleeper.y - 52];
  const puffs = [
    [-18, 3, 11],
    [-7, -8, 13],
    [9, -7, 12],
    [19, 3, 10],
    [6, 8, 12],
    [-9, 8, 11],
    [-27, 31, 4.5],
    [-34, 43, 3],
  ] as const;
  const round = (wider: number, lift = 0) =>
    puffs
      .map(
        ([x, y, r]) =>
          `<circle cx="${n(u + x)}" cy="${n(v + y - lift)}" r="${n(r + wider)}"/>`,
      )
      .join("");
  const fish = `<path d="M${u - 1} ${v - 3}q4-6 8-3l-2 4ZM${u - 13} ${v + 1}q9-10 20 0l8-6q-3 6 0 12l-8-6q-11 10-20 0Z" fill="#5a9fd0"/><path d="M${u - 11} ${v + 2.5}q8 5 16 0q-8 1.5-16 0Z" fill="#a9d8ee"/><circle cx="${u - 7.5}" cy="${v - 0.6}" r="1.4" fill="#2c2a55"/>`;
  return `<g ${moves("den-glow", -0.7)}><g fill="#8478c4">${round(1)}</g><g fill="#b3a8e0">${round(0)}</g><g fill="#dcd5f6">${round(-1.1, 1.1)}</g>${fish}</g>`;
};
const benchLife = () =>
  `${dream()}<g ${moves("den-steam", -0.6)}>${wisp(`M${mug.x} ${mug.y}c4-6-4-10 0-16`, "#fff", 3)}</g><g ${moves("den-sway-slow den-from-foot", -1.4)}>${slot("balloon")}</g>`;

/** Fireflies over the planter. */
const FLIES = [
  [1776, 330],
  [1946, 296],
  [1850, 312],
] as const;

/**
 * The roof in flat color, shown for the moment before its pictures are in, or
 * where they can't load: the same things in the same places.
 */
function flatRoof() {
  const towers = [
    [-434, 314, 66],
    [-324, 262, 176],
    [-16, 158, 176],
    [182, 158, 110],
    [380, 262, 264],
    [864, 288, 132],
    [1084, 184, 132],
    [1238, 158, 154],
    [1414, 210, 176],
    [1612, 210, 198],
    [1832, 184, 190],
  ];
  const sign = ({ x0, x1, y0, y1 }: typeof billboard) =>
    `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#211e42" ${K} stroke-width="5"/>`;
  return `<rect ${WIDE} y="${Y0}" height="${460 - Y0}" fill="#232263"/><rect ${WIDE} y="230" height="230" fill="#4f3d85"/><circle cx="${moon.x}" cy="${moon.y}" r="${moon.r}" fill="${PAPER}"/>
<path d="${towers.map(([x, y, w]) => `M${x} ${y}h${w}V460h-${w}Z`).join("")}" fill="#3b3478"/>
<path d="M742 460V300h10v-48h10v-38h8q4-44 30-${n(212 - spire.top)}q26 ${n(168 - spire.top)} 30 ${n(212 - spire.top)}h8v38h10v48h10V460Z" fill="#4d4490"/><path d="M769 212q4-44 31-${212 - spire.top}q27 ${168 - spire.top} 31 ${212 - spire.top}Z" fill="#f0d3a0"/>
<path d="M336 176q48-60 96 0v106h-96Z" fill="#8a5a3e" ${K} stroke-width="4"/>${sign(billboard)}${sign(catSign)}
<path d="M${X0} 352H${X1}" stroke="#4b4a78" stroke-width="8"/><rect ${WIDE} y="396" height="64" fill="#8c4f60"/><rect ${WIDE} y="396" height="12" fill="#b3adcb"/>
<rect ${WIDE} y="460" height="${Y1 - 460}" class="wo"/><path d="M${X0} 460H${X1}" ${K} stroke-width="4"/>
<rect x="30" y="236" width="200" height="246" class="w" ${K} stroke-width="5"/><rect x="18" y="226" width="224" height="16" fill="#b3adcb" ${K} stroke-width="4"/><rect x="90" y="328" width="80" height="154" fill="${GOLD}" ${K} stroke-width="4"/>
<path d="M${cord.x0} 478V${cord.y}Q${(cord.x0 + cord.x1) / 2} ${cord.y + 2 * cord.sag} ${cord.x1} ${cord.y}V478" fill="none" ${K} stroke-width="5"/>
<path d="M1518 434H1714M1530 434V496M1702 434V496M1522 380H1710" ${K} stroke-width="9"/><rect class="wo2" x="1736" y="442" width="188" height="56" ${K} stroke-width="4"/><path d="M-232 394l150-34M-165 400l-46 98M-165 400l46 98" ${K} stroke-width="12"/><path d="M-366 446h82l-10 54h-62Z" fill="#cf7650" ${K} stroke-width="4"/>
<path d="${RUG}" fill="#f4e9d2" stroke="${HOT}" stroke-width="20" stroke-linejoin="round"/>`;
}

export default function roof() {
  const sways = "den-sway-slow den-from-foot";
  // Taken out once the wall's picture is there (paint-build.ts withPaint).
  return svg(
    `${fallback("wall", flatRoof())}
${slot("sky")}${slot("wall")}
${each(STARS, "den-twinkle", 0.47, ([x, y, s]) => star(x, y, s))}${SHOOTING}<g ${moves("den-glow")}>${glow(moon.x, moon.y, 92)}</g>${PLANE}
${windows()}${beacons()}${neon()}${marquee()}
${ground(`${slot("floor")}<path class="den-rug" d="${RUG}" fill="none"/>`)}
${standsIn(-400, 340, 154, 160)}${standsIn(-284, 434, 76, 56)}${standsIn(-240, 340, 176, 158)}${standsIn(-66, 394, 92, 90)}${standsIn(1472, 390, 30, 108)}${standsIn(1518, 364, 196, 132)}${standsIn(1736, 396, 188, 102)}${standsIn(1914, 456, 64, 46)}
${hutLife()}${benchLife()}<g ${moves(sways, -0.8)}>${slot("tomatoes")}</g><g ${moves(sways, -2.3)}>${slot("monstera")}</g>
${each(bulbs, "den-twinkle", 0.43, ([x, y]) => glow(x, y, 27))}${each(FLIES, "den-mote", 2.4, ([x, y]) => `${glow(x, y, 15)}<circle cx="${x}" cy="${y}" r="3" fill="${GOLD}"/>`)}`,
    {
      w: "#7d6ca6",
      wd: "#5d4f84",
      wh: "#a99bce",
      wo: "#98704f",
      wo2: "#6f4e3b",
    },
  );
}
