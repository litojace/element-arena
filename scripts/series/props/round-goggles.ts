/**
 * Voltkit's goggles from any way between the game's own front and side
 * (champion-redesign/plush/voltkit-goggles.ts): its two cups with their bridge,
 * and the strap that ends at a loop on each. The cups are the game's own, from
 * its own places (series-round-goggles.test.ts holds the rest to it). As on
 * everything that turns, the pen is mirrored, but not the light.
 */
import { OUTLINE_WEIGHT } from "../../../apps/client/src/art-outline";
import {
  goggle,
  VOLTKIT_CUPS,
  type Cup,
} from "../../../apps/client/src/champion-redesign/plush/voltkit-goggles";
import { mix } from "../engine/time";
import { goesRound, type TurnedLine } from "../engine/turn-round";
import type { Look } from "./round-art";
import {
  along,
  drawInk,
  inItsHead,
  leaning,
  pathOf,
  type Pen,
  type Stops,
} from "./round-pen";
import { SKULL } from "./round-plush";
import { BLUE, CLOTH, INK, SPARK } from "./voltkits-tones";

const BRASS: Stops = [
    [0, "#eeca87"],
    [0.22, "#f7e2b9"],
    [0.42, "#e0a63c"],
    [0.82, "#a2752c"],
    [1, "#e6b65d"],
  ],
  /** The same brass in the cup's own shade. */
  WALL: Stops = [
    [0, "#d1b37f"],
    [0.22, "#ead8b5"],
    [0.42, "#ac7c2e"],
    [0.82, "#886025"],
    [1, "#bd9452"],
  ],
  GLASS: Stops = [
    [0, "#e9fdff"],
    [0.45, SPARK],
    [1, CLOTH],
  ],
  BRIDGE_LIT = "#e5b255";
/** Lines as wide as the game's are in its finished picture. */
const WIDE = { loop: 1.28, glass: 1.2, bridge: 5.6, bridgeLit: 1.92 } as const;

/** From the front "near" is the one on our right: the side to the left shows
 *  that one. */
export const GOGGLES_LINES = {
  nearStrap: {
    front: "M123 66.6Q131 69 138 72L141 81Q132.5 77.7 123 75.4Z",
    side: "M88 65.6Q112 66.6 138 79L139.5 89Q113 77 88 75Z",
    round: SKULL,
  },
  farStrap: {
    front: "M62 72Q69 69 77 66.6L77 75.4Q67.5 77.7 59 81Z",
    round: SKULL,
  },
  /** (From the side the near cup covers it.) */
  bridge: {
    front: "M93 69.4Q100 64.6 107 69.4",
    side: "M70 69.4Q73 66 76 69.4",
  },
} as const satisfies Record<string, TurnedLine>;

interface Loop {
  at: readonly [number, number];
  size: readonly [number, number];
  /** Degrees. */
  lean: number;
}
export const LOOPS = {
  near: {
    front: { at: [127.6, 72.2], size: [5, 11.6], lean: 17 },
    side: { at: [91, 70.4], size: [5.4, 12], lean: 3 },
  },
  far: { front: { at: [72.4, 72.2], size: [5, 11.6], lean: -17 } },
} as const satisfies Record<string, { front: Loop; side?: Loop }>;

const { front, near, far } = VOLTKIT_CUPS;
const CUPS = {
  near: {
    front: {
      ...front,
      at: [200 - front.at[0], front.at[1]],
      out: [-front.out[0], front.out[1]],
    },
    side: near,
  },
  far: { front, side: far },
} as const satisfies Record<string, { front: Cup; side: Cup }>;
type Pair = readonly [number, number];
const pairBetween = (a: Pair, b: Pair, k: number): Pair => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
];
/** That cup, `k` of the way from the front to the side. */
export function cupBetween(which: keyof typeof CUPS, k: number): Cup {
  const { front: a, side: b } = CUPS[which];
  return {
    at: [goesRound(a.at[0], b.at[0], SKULL, k), mix(a.at[1], b.at[1], k)],
    size: pairBetween(a.size, b.size, k),
    out: pairBetween(a.out, b.out, k),
    lean: mix(a.lean, b.lean, k),
  };
}

/** The game's own drawing of a cup, as lines: its wall, and on its rim's middle
 *  how large its glass is and where that glints. */
function linesOf(cup: Cup) {
  const plain = { linear: () => "" } as unknown as Parameters<typeof goggle>[0],
    drawn = goggle(plain, { dark: INK, glow: SPARK, accent: CLOTH }, "", cup),
    [wall, glint] = [...drawn.matchAll(/ d="([^"]+)"/g)].map(([, d]) => d),
    glass = [...drawn.matchAll(/ rx="([\d.]+)" ry="([\d.]+)"/g)][1];
  if (!wall || !glint || !glass)
    throw new Error(`round-goggles: the game's cup is not as it was: ${drawn}`);
  return { wall, glint, glass: [Number(glass[1]), Number(glass[2])] as const };
}
function oval(rx: number, ry: number) {
  const path = new Path2D();
  path.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  return path;
}
const radians = (degrees: number) => (degrees * Math.PI) / 180;

function drawCup(c: Pen, look: Look, which: keyof typeof CUPS) {
  const cup = cupBetween(which, look.k),
    {
      at: [x, y],
      size: [rx, ry],
      out: [ox, oy],
    } = cup,
    { wall, glint, glass } = linesOf(cup),
    light = leaning(look, 1, 1),
    wide = Math.abs(ox) / 2 + rx,
    middle = x + ox / 2;
  const walls = new Path2D(wall);
  c.fillStyle = along(
    c,
    [middle - wide * light, y + oy - ry, middle + wide * light, y + ry],
    WALL,
  );
  c.fill(walls);
  drawInk(c, walls, INK);
  c.save();
  c.translate(x + ox, y + oy);
  c.rotate(radians(cup.lean));
  const rim = oval(rx, ry),
    pane = oval(...glass);
  c.fillStyle = along(c, [-rx * light, -ry, rx * light, ry], BRASS);
  c.fill(rim);
  drawInk(c, rim, INK);
  c.fillStyle = along(c, [-4 * light, -7, 4 * light, 7], GLASS);
  c.fill(pane);
  drawInk(c, pane, INK, WIDE.glass);
  c.scale(light, 1);
  c.globalAlpha = 0.9;
  drawInk(
    c,
    new Path2D(glint),
    "#fff",
    Math.min(2.2, glass[0] * 0.38) * OUTLINE_WEIGHT,
  );
  c.globalAlpha = 1;
  c.restore();
}

/** A strap's end this much narrower than it is from the front lies along the
 *  head's edge: only ink would be left of it. */
const EDGE_ON = 0.3;
function drawStrap(c: Pen, look: Look, which: keyof typeof LOOPS) {
  const { k } = look,
    turned: { front: Loop; side?: Loop } = LOOPS[which],
    { front: a, side: b } = turned,
    strap = pathOf(GOGGLES_LINES[`${which}Strap`], k),
    x = goesRound(a.at[0], b?.at[0], SKULL, k),
    across = (at: number) => Math.sqrt(1 - ((at - 100) / SKULL) ** 2),
    left = b ? 1 : across(x) / across(a.at[0]);
  if (left < EDGE_ON) return;
  c.fillStyle = along(c, [0, 60, 0, 84], BLUE);
  c.fill(strap);
  drawInk(c, strap, INK);
  const [w, h] = pairBetween(a.size, (b ?? a).size, k),
    light = leaning(look, 1, 1),
    loop = new Path2D();
  c.save();
  c.translate(x, mix(a.at[1], (b ?? a).at[1], k));
  c.rotate(radians(mix(a.lean, (b ?? a).lean, k)));
  c.scale(left, 1);
  loop.roundRect(-w / 2, -h / 2, w, h, 1.6);
  c.fillStyle = along(
    c,
    [(-w / 2) * light, -h / 2, (w / 2) * light, h / 2],
    BRASS,
  );
  c.fill(loop);
  drawInk(c, loop, INK, WIDE.loop);
  c.restore();
}

export function drawGoggles(c: Pen, look: Look) {
  inItsHead(c, look, () => {
    const bridge = pathOf(GOGGLES_LINES.bridge, look.k);
    drawStrap(c, look, "far");
    drawStrap(c, look, "near");
    drawInk(c, bridge, INK, WIDE.bridge);
    drawInk(c, bridge, BRIDGE_LIT, WIDE.bridgeLit);
    drawCup(c, look, "far");
    drawCup(c, look, "near");
  });
}
