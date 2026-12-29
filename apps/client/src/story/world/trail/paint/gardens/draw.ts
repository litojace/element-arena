/**
 * How each of the Gardens' kinds (shapes.ts) is drawn: the comic's own
 * things (story/comic/scenery/paint/gardens-*.ts), its houses painted at
 * their size and drawn down, the small ones straight at the trail's.
 * Everything in daylight's colours: the night is laid on after (land.ts),
 * with the lamps each hands to its `burner`.
 */
import { css, pen, type Ctx } from "../../../../comic/scenery/paint/brush";
import { timberPost } from "../../../../comic/scenery/paint/gardens-build";
import { teahouse } from "../../../../comic/scenery/paint/gardens-houses";
import type { Depth } from "../../../../comic/scenery/paint/gardens-lamps";
import {
  lanternString,
  stoneLantern,
} from "../../../../comic/scenery/paint/gardens-lanterns";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import {
  CHERRY,
  EVERGREEN,
  MAPLE,
  cloudTree,
  petals,
  shrub,
  topiaryCat,
  type Crown,
} from "../../../../comic/scenery/paint/gardens-plants";
import {
  eaveHook,
  house,
  type House,
} from "../../../../comic/scenery/paint/gardens-street";
import { lanternPost } from "../../../../comic/scenery/paint/gardens-yard";
import { Lamps, type Lamp } from "../../../../comic/scenery/paint/night";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import { rowboat } from "../../../../comic/scenery/paint/shallows-village";
import type { Stand } from "../stand";
import { drumBridge } from "./drum-bridge";
import { hedgeMaze, hedgeWall } from "./hedges";
import { drawLit, inkCopy } from "./lit-art";
import {
  ART_BOXES,
  GARDENS_SHAPES,
  type ArtKind,
  type GardensKind,
} from "./shapes";
import { afloat, lilyPond } from "./water";
import { yardGate, yardWall } from "./yard";

type Burn = (...lamps: Lamp[]) => void;

/** The houses, in the comic's street units (gardens-street.ts, House). */
const HOUSES = {
  rowHouse: {
    x0: 62,
    x1: 408,
    tall: 218,
    bays: ["screen", "door", "lattice"],
    roof: 128,
    cloth: GARDEN.lanterns[4],
    seed: 1,
  },
  tallHouse: {
    x0: 62,
    x1: 458,
    tall: 226,
    bays: ["screen", "door", "screen"],
    roof: 120,
    upper: { from: 0.14, to: 0.86, tall: 112 },
    cloth: GARDEN.maple,
    seed: 2,
  },
  workshop: {
    x0: 62,
    x1: 538,
    tall: 226,
    bays: ["screen", "screen", "door", "screen"],
    roof: 116,
    upper: { from: 0.3, to: 0.94, tall: 104 },
    cloth: GARDEN.lanterns[1],
    seed: 4,
  },
} as const satisfies Record<string, House>;

/** Every lamp of a comic painter that sorts its own into groups. */
class OneBurn extends Lamps<Depth | "always"> {
  constructor(
    c: Ctx,
    private readonly burn: Burn,
  ) {
    super(c, new Set());
  }
  override add(_group: Depth | "always", ...lamps: Lamp[]) {
    this.burn(...lamps);
  }
}

/** Each borrowed thing, painted where its box (ART_BOXES) says it lies. */
const ART: Readonly<
  Record<ArtKind, (c: Ctx, burn: Burn, seed: number) => void>
> = {
  rowHouse: (c, burn) => house(c, HOUSES.rowHouse, burn),
  tallHouse: (c, burn) => house(c, HOUSES.tallHouse, burn),
  // Lanterns out to dry along its eaves.
  workshop: (c, burn) => {
    const h = HOUSES.workshop;
    house(c, h, burn);
    burn(
      ...lanternString(
        c,
        eaveHook(c, h, -1, -30),
        eaveHook(c, h, 1, -30),
        26,
        8,
        20,
        2,
      ),
    );
  },
  teahouse: (c, burn) => teahouse(c, new OneBurn(c, burn)),
  mooredBoat: (c, _burn, seed) => {
    rowboat(c, 130, 88, 220, { band: SHALLOWS.paintCoral, tilt: 0.05, seed });
    afloat(c, 130, 74, 74);
  },
};

const borrowed = (kind: ArtKind) => (c: Ctx, s: Stand) =>
  drawLit(c, s, ART_BOXES[kind], GARDENS_SHAPES[kind].w * s.k, (own, burn) =>
    ART[kind](own, burn, s.seed),
  );
const BORROWED = Object.fromEntries(
  (Object.keys(ART) as ArtKind[]).map((kind) => [kind, borrowed(kind)]),
) as Record<ArtKind, (c: Ctx, s: Stand) => void>;

/** A tree of the garden, its fallen petals under it if it is in flower. */
const tree = (crown: Crown, h: number) => (c: Ctx, s: Stand) => {
  if (crown === CHERRY)
    petals(c, s.x + 6 * s.k, s.y + 5, 46 * s.k, 9 * s.k, 26, s.seed, 2.2);
  cloudTree(c, s.x, s.y, h * s.k, s.seed, crown, s.flip ? -1 : 1);
};

/** How far the wall's last stretch is drawn right of its middle, so its
 * first pillar stands where the run before it ends. */
const YARD_PAST = 31;

/** Tidefin's boat, afloat: tied by its bow to a post of the jetty. */
function mooredBoat(c: Ctx, s: Stand) {
  BORROWED.mooredBoat(c, s);
  const post = [s.x + 58 * s.k, s.y + 14 * s.k] as const;
  const bow = [s.x + 41 * s.k, s.y - 25 * s.k] as const;
  timberPost(c, post[0], post[1], 24 * s.k, s.seed);
  const top = post[1] - 19 * s.k;
  for (const [colour, wide] of [
    [css(GARDEN.timberDeep), 3],
    [css(GARDEN.barkLit), 1.5],
  ] as const) {
    c.beginPath();
    c.moveTo(...bow);
    c.quadraticCurveTo((bow[0] + post[0]) / 2, top + 9 * s.k, post[0], top);
    c.strokeStyle = colour;
    c.lineWidth = pen(wide);
    c.stroke();
  }
}

/** Paper lanterns on a cord between two posts. */
function lanternLine(c: Ctx, s: Stand) {
  const half = 48 * s.k,
    h = 98 * s.k;
  const posts = [-1, 1].map((side) => s.x + side * half);
  for (const x of posts) timberPost(c, x, s.y, h, s.seed);
  const hook = (x: number) => [x, s.y - h * 0.94] as const;
  s.burner?.light(
    ...lanternString(
      c,
      hook(posts[0]),
      hook(posts[1]),
      9 * s.k,
      4,
      8.4 * s.k,
      s.seed,
    ),
  );
}

export const GARDENS_DRAW: Readonly<
  Record<GardensKind, (c: Ctx, s: Stand) => void>
> = {
  ...BORROWED,
  bridge: drumBridge,
  mooredBoat,
  roofCopy: (c, s) => {
    BORROWED.tallHouse(c, s);
    // The pot stands on the ridge, not on the tiles before it.
    const ridge = GARDENS_SHAPES.tallHouse.h + 1;
    inkCopy(
      c,
      s,
      [s.x + 6 * s.k, s.y - ridge * s.k],
      0.32 * s.k,
      s.flip ? 7 : 1,
      "up",
    );
  },
  stoneLantern: (c, s) =>
    s.burner?.light(stoneLantern(c, s.x, s.y, 63 * s.k, s.seed)),
  lanternLine,
  topiaryCat: (c, s) =>
    topiaryCat(c, s.x, s.y, 72 * s.k, s.seed, s.flip ? -1 : 1),
  hedgeMaze: (c, s) => hedgeMaze(c, s),
  // No green cat behind Inkpurr's copy: two dark cats would read as one.
  mazeCopy: (c, s) => {
    hedgeMaze(c, s, { cat: false });
    const side = s.flip ? -1 : 1;
    inkCopy(
      c,
      s,
      [s.x - 26 * side * s.k, s.y - 48 * s.k],
      0.32 * s.k,
      1,
      "rest",
    );
  },
  hedgeCopy: (c, s) => {
    hedgeWall(c, s, 112 * s.k, 56 * s.k);
    inkCopy(c, s, [s.x - 18 * s.k, s.y - 50 * s.k], 0.32 * s.k, 1, "rest");
  },
  cherry: tree(CHERRY, 112),
  maple: tree(MAPLE, 104),
  evergreen: tree(EVERGREEN, 98),
  shrub: (c, s) => shrub(c, s.x, s.y, 24 * s.k, s.seed),
  lilyPond,
  yardPost: (c, s) => s.burner?.light(lanternPost(c, s.x, s.y, 114 * s.k)),
  yardWall: (c, s) => yardWall(c, s, 1),
  yardRun: (c, s) => yardWall(c, s, 3, 20),
  yardEnd: (c, s) => yardWall(c, { ...s, x: s.x + YARD_PAST * s.k }, 8, 20),
  yardGate,
};
