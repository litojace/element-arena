/**
 * Snow Cabin (level 25): modeled and lit in Blender (scripts/den-blender/cabin,
 * docs/lobby-dens.md "Dens modeled in Blender"). Its pictures hold the still
 * room: walls of round logs under a roof of boards on cross logs; a fieldstone
 * fireplace with a wreath, a garland, stockings, a photo and a snow globe; a
 * window with plaid curtains on a snowy night with a snowman and a
 * neighbor's cabin; a shelf of jam jars, skis, a basket of logs, a bobble hat
 * and a scarf on their pegs, snowshoes, a side table with a lantern, a
 * leather armchair, a ball of yarn, and a braided rug under the party.
 *
 * Here is what lives over them: the fire burns and lights the room, sparks
 * rise, the mug steams, the candle and the lanterns flicker, mittens sway on
 * their line, snow falls past the window, the neighbor's chimney smokes, a
 * star twinkles, and the cat breathes in her sleep. And the flat room that
 * stands in until the pictures are in.
 */
import {
  GOLD,
  HOT,
  K,
  PAPER,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
  falling,
  fallback,
  ground,
  moves,
  n,
  paintSlot,
  rng,
  svg,
} from "../kit";
import room from "../modeled/cabin.json";
import { standsIn } from "../modeled/pieces";

const { pictures, pane, fire, candle, mug, lanterns, smoke, star, rug } = room;
const slot = (name: keyof typeof pictures) => paintSlot(name, pictures[name]);

/** A candle's flame, its foot at (x, y), and its light on what is near. */
const candleFlame = (x: number, y: number, light: number, delay: number) =>
  `<circle ${moves("den-glow", delay)} cx="${x}" cy="${y - 8}" r="${light}" fill="url(#den-fire)"/><g ${moves("den-flicker", delay * 1.7)}><path d="M${x} ${y}c-6-6-3-12 0-19 4 7 6 13 0 19Z" fill="#ff9d4a"/><path d="M${x} ${y - 1}c-3-4-1-7 0-10 2 4 3 7 0 10Z" fill="#fff0b8"/></g>`;

/** A wisp of steam or smoke that rises, spreads and thins. */
const wisp = (
  x: number,
  y: number,
  size: number,
  move: "den-steam" | "den-smoke",
  delay: number,
) =>
  `<g ${moves(move, delay)}><path d="M${x} ${y}c${4 * size}-${5 * size}-${4 * size}-${9 * size} 0-${14 * size}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="${2.6 * size}" stroke-linecap="round"/></g>`;

/** Snow in two depths: the far flakes small and slow. */
function snow() {
  const r = rng(29);
  const { x0, x1, y0, y1 } = pane;
  const flakes = (count: number) =>
    Array.from(
      { length: count },
      () => `M${n(x0 + r() * (x1 - x0))} ${n(y0 + r() * (y1 - y0))}h.1`,
    ).join("");
  const depth = (count: number, wide: number, shows: number, takes: number) =>
    falling(
      `<path d="${flakes(count)}" stroke="#fff" stroke-opacity="${shows}" stroke-width="${wide}" stroke-linecap="round"/>`,
      y1 - y0,
      takes,
    );
  return depth(26, 2.4, 0.7, 17) + depth(15, 4.2, 0.9, 11);
}

/** What moves outside, clipped to the panes. */
const outside = () => {
  const { x0, x1, y0, y1 } = pane;
  return `<g transform="translate(${x0} ${y0})"><svg width="${x1 - x0}" height="${y1 - y0}" overflow="hidden"><g transform="translate(${-x0} ${-y0})"><path ${moves("den-twinkle", -1)} d="M${star.x} ${star.y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff"/>${wisp(smoke.x, smoke.y - 2, 0.8, "den-smoke", 0)}${wisp(smoke.x + 2, smoke.y - 4, 0.7, "den-smoke", -2.2)}${snow()}</g></svg></g>`;
};

const FLAMES = ["flame-0", "flame-1", "flame-2"] as const;

/** The fire, its light on the hearth and the floor, its sparks. */
function hearthFire() {
  const r = rng(7);
  const sparks = Array.from(
    { length: 6 },
    (_, i) =>
      `<circle ${moves("den-spark", -i * 0.4)} cx="${n(fire.x - 34 + r() * 60)}" cy="${n(fire.y - 34 + r() * 16)}" r="${n(1.6 + r() * 1.4)}" fill="${GOLD}"/>`,
  ).join("");
  const licks = FLAMES.map(
    (name, i) => `<g ${moves("den-flicker", -i * 0.41)}>${slot(name)}</g>`,
  ).join("");
  return `<circle ${moves("den-glow")} cx="${fire.x}" cy="${fire.y - 60}" r="300" fill="url(#den-fire)"/><ellipse ${moves("den-glow", -0.6)} cx="${fire.x}" cy="${fire.y + 62}" rx="300" ry="58" fill="url(#den-fire)"/>${licks}${slot("logs")}${sparks}`;
}

const MITTENS = [
  "mitten-red",
  "mitten-cream",
  "mitten-gold",
  "mitten-green",
] as const;
const mittens = () =>
  MITTENS.map(
    (name, i) => `<g ${moves("den-sway", -i * 0.45)}>${slot(name)}</g>`,
  ).join("");

/**
 * The room in flat color, shown for the moment before its pictures are in, or
 * where they can't load: the same logs, fireplace, window, chair and rug in
 * the same places.
 */
function flatRoom() {
  const { x0, x1, y0, y1 } = pane;
  const joints = Array.from(
    { length: 9 },
    (_, i) => `M${X0} ${100 + i * 40}H${X1}`,
  );
  return `<rect ${WIDE} y="${Y0}" height="${62 - Y0}" class="wo2"/><rect ${WIDE} y="62" height="398" class="w"/><path d="${joints.join("")}" stroke="${PAPER}" stroke-opacity=".6" stroke-width="7"/>
<rect x="${fire.x - 130}" y="62" width="260" height="130" fill="#a99f95"/><rect x="${fire.x - 172}" y="214" width="344" height="246" fill="#a99f95"/><path d="M${fire.x - 88} 460V330a88 88 0 0 1 176 0V460Z" fill="#3a2d2b"/><rect x="${fire.x - 194}" y="184" width="388" height="28" class="wo2" ${K} stroke-width="4"/>
<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#den-snow)"/><rect x="${x0 - 8}" y="${y0 - 8}" width="${x1 - x0 + 16}" height="${y1 - y0 + 16}" fill="none" stroke="var(--den-wo2)" stroke-width="16"/><path d="M${x0 - 40} 124h62l-8 290h-54ZM${x1 + 40} 124h-62l8 290h54Z" fill="${HOT}"/>
<rect ${WIDE} y="460" height="${Y1 - 460}" class="wo"/><rect x="1594" y="330" width="164" height="160" rx="26" fill="#8f5236" ${K} stroke-width="4"/>
<ellipse cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="#dccaa2" stroke="#a93240" stroke-width="16"/>`;
}

export default function cabin() {
  // Taken out once the wall's picture is there (paint-build.ts withPaint).
  return svg(
    `${fallback("wall", flatRoom())}
${slot("ceiling")}${slot("wall")}${outside()}${slot("window")}
${ground(`${slot("floor")}<ellipse class="den-rug" cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="none"/>`)}
${standsIn(-136, 420, 122, 78)}${standsIn(34, 112, 116, 366)}${standsIn(1476, 356, 88, 134)}${standsIn(1590, 324, 176, 172)}${standsIn(1788, 464, 90, 42)}
${hearthFire()}${wisp(mug.x - 4, mug.y, 1, "den-steam", 0)}${wisp(mug.x + 5, mug.y, 1, "den-steam", -1.1)}
${candleFlame(candle.x, candle.y, 34, -0.4)}${lanterns.map(({ x, y }, i) => candleFlame(x, y, 58, -0.9 - i * 0.5)).join("")}
${mittens()}<g ${moves("den-breathe")}>${slot("cat")}</g>`,
    {
      w: "#ba8a60",
      wd: "#6d4329",
      wh: "#f6e6c8",
      wo: "#77584a",
      wo2: "#6d4a35",
    },
  );
}
