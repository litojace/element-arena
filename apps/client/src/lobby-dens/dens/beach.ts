/**
 * Beach Hut (level 15): modeled and lit in Blender (scripts/den-blender/beach,
 * docs/lobby-dens.md "Dens modeled in Blender"). Its pictures hold the still
 * hut: a thatch roof on lashed bamboo rafters, a wall of bamboo poles over a
 * woven skirting, a window on the sea under a straw hood with its blind
 * rolled up, a palm islet with two gulls and a far island; on the sill a
 * shell, a snail's, a jar of sea glass and a succulent. Along the wall a
 * garland of shells, a net with glass floats, a framed doodle, a bar of
 * chimes, a ukulele on its strap, surfboards, a mask and a paddle; on the sand a
 * torch, a sandcastle, a bucket and spade, a starfish, a cooler with a
 * coconut, a beach ball, and a straw mat under the party.
 *
 * Here is what lives over them: the sea swells, a boat and clouds cross, the
 * palm's crown, the hood's straw and the chimes stir in the breeze, the life
 * ring rocks, the torch burns, a crab potters about. And the flat hut that
 * stands in until the pictures are in.
 */
import {
  HOT,
  K,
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
  paintSlot,
  svg,
  type PaintRect,
} from "../kit";
import room from "../modeled/beach.json";
import { matOutline, standsIn } from "../modeled/pieces";

const { pictures, window: pane, hood, palm, chimes, flame, mat } = room;
const MAT = matOutline(mat);
const slot = (name: keyof typeof pictures) => paintSlot(name, pictures[name]);

/** The sea's swell: SEA_MOMENTS pictures of one loop, melting into one
 * another (lobby-dens.css .den-swell), painted by paint/beach.ts. From the
 * horizon to below the sill, and past the window on both sides, so they can
 * roll. */
export const BEACH_SWELL: PaintRect = {
  x: pane.x0 - 12,
  y: 369,
  w: pane.x1 - pane.x0 + 24,
  h: 72,
};
export const SEA_MOMENTS = 4;
/** Each moment a quarter of the loop after the last. Held still, the first
 * one stands alone. */
const swell = () =>
  Array.from(
    { length: SEA_MOMENTS },
    (_, i) =>
      `<g class="den-m den-swell" style="--at:${i / SEA_MOMENTS}" opacity="${i ? 0 : 1}">${paintSlot(`swell-${i}`, BEACH_SWELL)}</g>`,
  ).join("");

/** Something that crosses the window in `seconds`, starting out of sight. */
const crossing = (what: string, seconds: number, by: number, delay: number) =>
  `<g class="den-m den-cross" style="--t:${seconds}s;--x:${by}px;--d:${delay}s">${what}</g>`;
/** The one cloud, its picture's corner at (x, y), `s` times its size. */
const cloud = (x: number, y: number, s: number) => {
  const { w, h } = pictures.cloud;
  return paintSlot("cloud", {
    x,
    y,
    w: Math.round(w * s),
    h: Math.round(h * s),
  });
};
const cloudsAndBoat = () =>
  `${crossing(cloud(pane.x0 - 120, 224, 1) + cloud(pane.x0 - 330, 262, 0.7), 84, 680, -30)}${crossing(cloud(pane.x0 - 90, 290, 0.5), 110, 440, -64)}${crossing(paintSlot("boat", { ...pictures.boat, x: pane.x1 + 12 }), 70, -420, -16)}`;

/** The palm's trunk stands still, in the islet's picture; only its crown
 * rustles, gently, about the trunk's top (owner, 8 Dec: "rung rinh tán cây
 * nhẹ thôi"). A moving piece turns about its box's middle (.den-m), so an
 * unpainted square centered on that point sets the box. */
const PALM_TOP = { x: palm.x + 20, y: palm.top + 5 } as const;
const crown = () => {
  const half = 112;
  return `<g ${moves("den-rustle", -0.8)}><rect x="${PALM_TOP.x - half}" y="${PALM_TOP.y - half}" width="${2 * half}" height="${2 * half}" fill="none"/>${slot("crown")}</g>`;
};

/** What the window looks out on, clipped to it. */
const view = () =>
  `<g transform="translate(${pane.x0} ${pane.y0})"><svg width="${pane.x1 - pane.x0}" height="${pane.y1 - pane.y0}" overflow="hidden"><g transform="translate(${-pane.x0} ${-pane.y0})">${cloudsAndBoat()}${swell()}${slot("isle")}${crown()}</g></svg></g>`;

/** The straw along the hood's edge: one picture, moved along. */
const fringe = () => {
  const step = (hood.edge.x1 - hood.edge.x0) / hood.tufts;
  return Array.from({ length: hood.tufts }, (_, i) => {
    const x = Math.round(hood.edge.x0 + (i + 0.5) * step - pictures.tuft.w / 2);
    return `<g ${moves("den-sway-slow", -i * 0.53)}>${paintSlot("tuft", { ...pictures.tuft, x })}</g>`;
  }).join("");
};
const hangingShells = () =>
  chimes
    .map(
      (_, i) =>
        `<g ${moves("den-sway", -i * 0.55)}>${slot(`chime-${i}` as keyof typeof pictures)}</g>`,
    )
    .join("");
const torchFire = () =>
  `<circle ${moves("den-glow")} cx="${flame.x}" cy="${flame.y - 32}" r="96" fill="url(#den-fire)"/><g ${moves("den-flicker")}>${slot("flame")}</g>`;

/**
 * The hut in flat color, shown for the moment before its pictures are in, or
 * where they can't load: the same wall, window, boards and mat in the same
 * places.
 */
function flatHut() {
  const { x0, x1, y0, y1 } = pane;
  const poles = Array.from(
    { length: 19 },
    (_, i) => `M${X0} ${84 + i * 18}H${X1}`,
  );
  return `<rect ${WIDE} y="${Y0}" height="${62 - Y0}" class="wo2"/><rect ${WIDE} y="62" height="398" class="wo"/><path d="${poles.join("")}" ${K} stroke-opacity=".35" stroke-width="2"/><rect ${WIDE} y="420" height="40" class="wo2"/>
<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${SKY}"/><rect x="${x0}" y="369" width="${x1 - x0}" height="${y1 - 369}" class="wd"/><path d="M${palm.x - 74} ${palm.y + 6}q74-26 148 0Z" fill="#f0d79a"/><path d="M${palm.x} ${palm.y}q4-60 ${PALM_TOP.x - palm.x} ${PALM_TOP.y - palm.y}" fill="none" stroke="#9a6a3a" stroke-width="8"/><circle cx="${PALM_TOP.x}" cy="${PALM_TOP.y - 6}" r="38" fill="#4f9c4b"/>
<rect x="${x0 - 12}" y="${y0}" width="${x1 - x0 + 24}" height="${y1 - y0 + 6}" fill="none" stroke="var(--den-wo2)" stroke-width="18"/><path d="M${hood.x0 + 24} 116H${hood.x1 - 24}L${hood.x1} 196H${hood.x0}Z" fill="#dcb466" ${K} stroke-width="4" stroke-linejoin="round"/>
<circle cx="1246" cy="214" r="50" fill="none" stroke="${HOT}" stroke-width="28"/><ellipse cx="1488" cy="306" rx="46" ry="172" fill="${PAPER}" ${K} stroke-width="4"/><ellipse cx="1586" cy="326" rx="44" ry="156" fill="#eab43f" ${K} stroke-width="4"/>
<rect ${WIDE} y="460" height="${Y1 - 460}" fill="#efd6a3"/><rect x="1668" y="414" width="152" height="78" rx="8" class="wd" ${K} stroke-width="4"/>
<path d="${MAT}" fill="#dcb466" stroke="#3f8fae" stroke-width="16" stroke-linejoin="round"/>`;
}

export default function beach() {
  // Taken out once the wall's picture is there (paint-build.ts withPaint).
  return svg(
    `${fallback("wall", flatHut())}
${slot("ceiling")}${slot("wall")}${view()}${slot("sill")}${fringe()}
${ground(`${slot("floor")}<path class="den-rug" d="${MAT}" fill="none"/>`)}
${standsIn(-377, 150, 72, 345)}${standsIn(-128, 375, 211, 125)}${standsIn(95, 442, 52, 52)}${standsIn(1440, 133, 101, 347)}${standsIn(1520, 168, 133, 315)}${standsIn(1662, 395, 163, 97)}${standsIn(1847, 435, 70, 64)}
${hangingShells()}<g ${moves("den-sway-slow", -1.2)}>${slot("ring")}</g>${torchFire()}
<g class="den-m den-crawl">${slot("crab")}</g>`,
    {
      w: "#f2dfb4",
      wd: "#4aa0b8",
      wh: "#fff3d8",
      wo: "#d6be8f",
      wo2: "#a4773f",
    },
  );
}
