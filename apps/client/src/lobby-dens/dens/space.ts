/**
 * Space Deck (3,500 coins, the dearest, so the most lavish): modeled and lit
 * in Blender (scripts/den-blender/space, docs/lobby-dens.md "Dens modeled in
 * Blender"). Its pictures hold the still bridge: hull plates between steel
 * ribs, pipes on straps with a red valve wheel, a strip of light round the
 * room; a winged star in gold on the room's axis, over the party; on its left
 * a robot and a porthole on an ocean world, on its right a ringed planet's; an
 * airlock with its keypad, a console with its radar tower, a star map, a
 * helmet on a hook, two oxygen tanks, a third porthole, a locker and a rack of
 * seedlings; on the deck a cargo case, a swivel chair, a hologram's projector,
 * a plush alien, and the hex pad under the party.
 *
 * Here is what lives over them: stars stream past the portholes, the world's
 * clouds turn, a comet crosses, the ringed planet's moon orbits, light runs
 * along the pipe, the radar sweeps and the graph draws, lamps blink, the robot
 * hovers, winks and waves, the little cleaner goes to and fro, the hologram
 * turns and the mug steams. And the flat bridge that stands in until the
 * pictures are in.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  LIT,
  MINT,
  PAPER,
  SKY,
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
  rng,
  shadow,
  svg,
} from "../kit";
import { standsIn } from "../modeled/pieces";
import room from "../modeled/space.json";

const { pictures, ports, world, ringed, robot, pipe, strip, door } = room;
const { radar, graph, buttons, mug, sprout, alarm, holo, rug } = room;
const slot = (name: keyof typeof pictures) => paintSlot(name, pictures[name]);
type Port = (typeof ports)[number];

const line = (d: string, color: string, wide: number, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

// ---- past the portholes
/** Stars that stream by: one field twice, so that the loop has no seam. */
function streaming({ x, y, r }: Port, seed: number) {
  const at = rng(seed);
  const field = Array.from(
    { length: 24 },
    () => `M${n(x - r + at() * r * 2)} ${n(y - r + at() * r * 2)}h.1`,
  ).join("");
  const stars = (by: number) =>
    `<g transform="translate(${by} 0)">${line(field, "#fff", 2.4, 'opacity=".9"')}</g>`;
  return `<g class="den-m den-stream" style="--x:${r * 2}px;--t:24s">${stars(0)}${stars(-2 * r)}</g>`;
}
/** The round window's own depth: its glass darker under the rim, and what it
 * mirrors. */
const glass = ({ x, y, r }: Port) =>
  `<circle cx="${x}" cy="${y}" r="${r - 3}" fill="none" stroke="#090a1e" stroke-width="8" stroke-opacity=".5"/>${line(`M${n(x - r * 0.72)} ${n(y - r * 0.36)}a${n(r * 0.85)} ${n(r * 0.85)} 0 0 1 ${n(r * 0.5)} ${n(-r * 0.45)}`, "#fff", r * 0.07, `opacity=".3" ${LIT}`)}`;
const through = (port: Port, seed: number, what: string) =>
  `<clipPath id="den-port-${port.id}"><circle cx="${port.x}" cy="${port.y}" r="${port.r}"/></clipPath><g clip-path="url(#den-port-${port.id})">${streaming(port, seed)}${what}${glass(port)}</g>`;

/** The ocean world: its clouds turn with it, into its own night. */
const cloudy = () => {
  const { w } = pictures.clouds;
  const { x, y, r } = world;
  const clouds = (by: number) =>
    `<g transform="translate(${by} 0)">${slot("clouds")}</g>`;
  return `${slot("world")}<clipPath id="den-world"><circle cx="${x}" cy="${y}" r="${r - 1}"/></clipPath><g clip-path="url(#den-world)"><g class="den-m den-stream" style="--x:${-w}px;--t:16s">${clouds(0)}${clouds(w)}</g><path d="M${x + r * 0.55} ${y - r}A${r * 1.25} ${r * 1.25} 0 0 1 ${x - r} ${y + r * 0.6}V${y + r}H${x + r}V${y - r}Z" fill="#12123c" opacity=".3"/></g>`;
};
/** Down to the left (lobby-dens.css .den-comet), its tail behind it, thinning
 * to nothing. */
const COMET = `<g class="den-m den-comet"><path ${LIT} d="M1.7 4.7L96 -35L-1.7 -4.7Z" fill="#cfe6ff" opacity=".75"/><path ${LIT} d="M2.2 6.1L50 -18.5L-2.2 -6.1Z" fill="${GOLD}" opacity=".5"/><circle ${LIT} r="6" fill="#fff"/></g>`;
/** The ringed planet and its moon. A moving piece turns about its box's middle
 * (.den-m), so an unpainted circle about the planet sets the box. */
const orbited = () => {
  const { x, y, w } = pictures.moon;
  const reach = Math.hypot(x + w / 2 - ringed.x, y + w / 2 - ringed.y) + w / 2;
  return `${slot("ringed")}<g class="den-m den-orbit"><circle cx="${ringed.x}" cy="${ringed.y}" r="${n(reach)}" fill="none"/>${slot("moon")}</g>`;
};
const VIEWS: Record<string, () => string> = {
  world: () => cloudy() + COMET,
  ringed: orbited,
};
const portholes = () =>
  ports
    .map((port, i) => through(port, 17 + i, VIEWS[port.id]?.() ?? ""))
    .join("");

// ---- along the wall
/** Light runs in the pipe's slot, behind its straps. */
const STRAP = 8.5; // half as wide
const pipeLight = () => {
  const edges = [X0, ...pipe.straps.flatMap((u) => [u - STRAP, u + STRAP]), X1];
  const open = edges
    .filter((_, i) => i % 2 === 0)
    .map((from, i) => [from, edges[2 * i + 1]] as const)
    .filter(([from, to]) => to > from && to > X0 && from < X1)
    .map(([from, to]) => `M${from} ${pipe.y - 4}H${to}v8H${from}Z`)
    .join("");
  return `<clipPath id="den-pipe"><path d="${open}"/></clipPath><g clip-path="url(#den-pipe)"><path class="den-m den-flow" d="M${X0 - 146} ${pipe.y}H${X1}" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="18 60" stroke-linecap="round" opacity=".9"/></g>`;
};
const lamp = (x: number, y: number, r: number, color: string, delay: number) =>
  `<g ${moves("den-blink", delay)}><circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="${color}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/></g>`;
const wallLights = () =>
  `<rect ${moves("den-glow")} ${WIDE} y="${strip.y - 24}" height="48" fill="url(#den-tint)" opacity=".3"/><rect ${moves("den-blink", -0.2)} x="${door.sign.x - 21}" y="${door.sign.y - 5}" width="42" height="10" rx="4" fill="${MINT}"/>${lamp(alarm.x, alarm.y, 6, GOLD, -0.9)}`;

// ---- the console
/** A sine wave, 60 px a wave, 7 px either side of the screen's middle, longer
 * than the screen. It scrolls 120 px a loop, two whole waves, so the loop has
 * no seam (owner, 8 Dec: the old zigzag rose 3 px a loop and jumped back). */
const GRAPH = `M${Array.from(
  { length: 181 },
  (_, i) => `${i * 2} ${n(graph.h / 2 - 7 * Math.sin((i * 2 * Math.PI) / 30))}`,
).join("L")}`;
/** The graph ends at the note that is stuck on its screen. */
const NOTE_X = 498;
const screens = () => {
  const { x, y, r } = radar;
  return `<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="none" stroke="${MINT}" stroke-width="1.5" stroke-opacity=".5"/>${line(`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`, MINT, 1.2, 'opacity=".4"')}<g class="den-m den-spin"><circle cx="${x}" cy="${y}" r="${r}" fill="none"/><path d="M${x} ${y}V${y - r}A${r} ${r} 0 0 1 ${n(x + r * 0.8)} ${n(y - r * 0.6)}Z" fill="${MINT}" opacity=".55"/>${line(`M${x} ${y}V${y - r + 1}`, MINT, 2.5)}</g><circle cx="${x + 8}" cy="${y - 10}" r="2.5" fill="${HOT}"/>
<svg x="${graph.x}" y="${graph.y}" width="${NOTE_X - graph.x}" height="${graph.h}" overflow="hidden">${line(`M0 ${graph.h * 0.27}H${graph.w}M0 ${graph.h * 0.73}H${graph.w}`, MINT, 1, 'opacity=".25"')}<g class="den-m den-stream" style="--x:-120px;--t:6s"><path d="${GRAPH}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/></g></svg>`;
};
const buttonLights = () =>
  (
    [
      [buttons.hot, HOT, 0],
      [buttons.gold, GOLD, -0.53],
      [buttons.mint, MINT, -1.07],
    ] as const
  )
    .map(
      ([row, color, delay]) =>
        `<g ${moves("den-blink", delay)}>${row.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${color}" opacity=".3"/><circle cx="${x}" cy="${y}" r="4" fill="${color}"/>`).join("")}</g>`,
    )
    .join("");
const desk = () =>
  `${screens()}${buttonLights()}<g ${moves("den-steam", -0.4)}>${line(`M${mug.x} ${mug.y}c4-6-4-10 0-16`, "#fff", 3, 'opacity=".7"')}</g><circle ${moves("den-glow", -0.5)} cx="${sprout.x}" cy="${sprout.y}" r="40" fill="url(#den-tint)"/>`;

// ---- the robots and the hologram
/** The robot floats on its jet, waving the arm behind its shoulder. Its face
 * stands out of its head, so from the room's axis it shows a little further
 * out than the head's own middle. */
const buddy = () => {
  const { x, y } = robot;
  const eye = (side: number) =>
    `M${n(x - 4.6 + side * 14 - 8)} ${y - 11}a8 9 0 0 1 16 0v2h-16Z`;
  return `<g class="den-m den-hover"><g ${moves("den-flicker", -0.2)}><path d="M${x - 11} ${y + 46}c0 14 6 22 11 32 5-10 11-18 11-32Z" fill="#ffb84d" opacity=".9"/><path d="M${x - 5} ${y + 46}c0 8 2 13 5 20 3-7 5-12 5-20Z" fill="#fff" opacity=".8"/></g><g ${moves("den-sway den-from-foot", -1.1)}>${slot("robot-arm")}</g>${slot("robot")}<g ${moves("den-wink")}><path d="${eye(-1)}${eye(1)}" fill="${GOLD}"/></g>${lamp(x, y - 64, 4.6, HOT, -0.3)}</g>`;
};
/** It sweeps 64 px to the right and back, clear of the projector. */
const cleaner = () => {
  const { x, y, w, h } = pictures.bot;
  const from = x - 14;
  return `<g ${moves("den-scuttle", -1.5)}>${shadow(from + w / 2, y + h - 9, 42, 7)}${paintSlot("bot", { ...pictures.bot, x: from })}</g>`;
};
const hologram = () =>
  `<g transform="translate(${holo.x} ${holo.y}) scale(.82)"><path d="M-46 -18L-88 -248H88L46 -18Z" fill="url(#den-holo)"/><g class="den-m den-spin"><circle cy="-170" r="50" fill="none" stroke="${GOLD}" stroke-width="4" opacity=".9"/><ellipse cy="-170" rx="50" ry="16" fill="none" stroke="${GOLD}" stroke-width="3" opacity=".9"/><ellipse cy="-170" rx="18" ry="50" fill="none" stroke="${GOLD}" stroke-width="3" opacity=".9"/><circle cy="-220" r="5" fill="#fff"/></g><circle cy="-170" r="50" fill="${GOLD}" opacity=".12"/><rect class="den-m den-scan" x="-58" y="-226" width="116" height="5" fill="#fff" opacity=".5"/><ellipse ${moves("den-glow", -0.3)} cy="-18" rx="44" ry="8" fill="${GOLD}" opacity=".6"/></g>`;

/**
 * The bridge in flat color, shown for the moment before its pictures are in,
 * or where they can't load: the same things in the same places.
 */
function flatBridge() {
  const ribs = [-396, -214, 258, 696, 904, 1148, 1566, 1742, 1918];
  return `<rect ${WIDE} y="${Y0}" height="${92 - Y0}" class="wd"/><rect ${WIDE} y="92" height="368" class="w"/><path d="${ribs.map((u) => `M${u} 92V460`).join("")}" stroke="var(--den-wh)" stroke-width="14"/><path d="M${X0} ${pipe.y}H${X1}" stroke="var(--den-wh)" stroke-width="18"/><rect ${WIDE} y="${strip.y - 9}" height="18" fill="${GOLD}"/>
${ports.map(({ x, y, r }) => `<circle cx="${x}" cy="${y}" r="${r + 12}" fill="#14143a" stroke="#5a638a" stroke-width="24"/>`).join("")}<circle cx="${ringed.x}" cy="${ringed.y}" r="${ringed.r}" fill="${GOLD}"/>
<rect x="20" y="124" width="174" height="336" class="wh" ${K} stroke-width="5"/><path d="M244 330h56v54h256v76H244Z" class="wo2" ${K} stroke-width="5"/><path d="M800 138l28 16v32l-28 16-28-16v-32Z" fill="#1d2350" stroke="${GOLD}" stroke-width="5"/>
<path d="M1400 250h54v210h-54Z" fill="${HOT}"/><path d="M1456 250h54v210h-54Z" fill="${PAPER}"/><rect x="-340" y="186" width="104" height="112" fill="${HOT}" ${K} stroke-width="4"/><rect ${WIDE} y="460" height="${Y1 - 460}" class="wo"/><rect x="-340" y="416" width="206" height="84" class="wo2" ${K} stroke-width="4"/>
<ellipse cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="#2e3350" stroke="${SKY}" stroke-width="12"/><ellipse cx="${rug.x}" cy="${rug.y}" rx="${rug.rx - 26}" ry="${rug.ry - 9}" fill="none" stroke="${INK}" stroke-width="3"/>`;
}

export default function space() {
  // Taken out once the wall's picture is there (paint-build.ts withPaint).
  return svg(
    `${fallback("wall", flatBridge())}
${slot("ceiling")}${slot("wall")}
${portholes()}${pipeLight()}${wallLights()}${desk()}
${ground(`${slot("floor")}<ellipse class="den-rug" cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="none"/>`)}
${standsIn(-344, 380, 212, 122)}${standsIn(-130, 340, 116, 166)}${standsIn(1590, 470, 148, 40)}${standsIn(1766, 424, 84, 80)}
${hologram()}${buddy()}${cleaner()}`,
    {
      w: "#4d5573",
      wd: "#2e3560",
      wh: "#78819c",
      wo: "#5b617c",
      wo2: "#434b67",
    },
  );
}
