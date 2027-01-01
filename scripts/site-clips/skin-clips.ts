/**
 * The website's skin loops, as data (docs/website.md, "Skins with their
 * effects"): what scripts/site-clips/skins.spec.ts records, and what
 * tests/unit/site.test.ts checks the page against. No Playwright here, so
 * a unit test can read it.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The square every loop is cut from, as shares of the stage (CSS pixels):
 * nearly its whole width, inside its colored border, round the middle of the
 * room its controls leave free. The stage's camera puts the fighter with its
 * whole move and scene there (shop-stage/camera.ts).
 */
export const CUT = { cx: 0.5, cy: 0.457, side: 0.99 };

export type Action = "entrance" | "victory";
export interface Clip {
  /** File name on the website. */
  name: string;
  champion: string;
  /** The Shop piece tried on; none for the Classic look. */
  item?: string;
  /** The Shop tab the piece is on (default: skins). */
  section?: "skins" | "collections";
  /** What the loop plays, one showcase cycle each, in this order. */
  actions: Action[];
}

/** Every champion's Classic look and featured skins (data/champions.json). */
const champions = JSON.parse(
  readFileSync(
    path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../../apps/site/data/champions.json",
    ),
    "utf8",
  ),
) as { id: string; skins: { id: string; rarity: string }[] }[];

/**
 * The heritage sets' figures on the website (gen-data.ts HERITAGE), picked
 * by eye from two or three recorded of each set. HERITAGE_TRY=a,b,c records
 * others to choose from. Every set is listed, Hồn Việt too: its figures
 * were featured skins until Goldmend took their place (14 Dec), and the
 * page's Hồn Việt loop then went unrecorded. A figure that is also a
 * featured skin is recorded once (CLIPS).
 */
const HERITAGE = (
  process.env.HERITAGE_TRY ??
  "halcyra-hon-viet,auralynx-wa-no-kokoro,mystowl-arirang,cindrake-hua-yun,coilemur-alma-mexicana"
).split(",");
/**
 * The Shop spotlight's pieces (gen-data.ts SHOWCASE) that are not featured
 * skins already: their loops are made the same way, under the item's id.
 */
export const SPOTLIGHT_EXTRA: Clip[] = [
  {
    name: "sunbara-sun-dynasty",
    champion: "sunbara",
    item: "sunbara-sun-dynasty",
    actions: ["victory"],
  },
  // The five heritage sets (owner, 4 Dec: promote what's new), one figure
  // each in the Shop's "Make it yours" stage.
  ...HERITAGE.map((item) => ({
    name: item,
    champion: item.split("-")[0],
    item,
    actions: ["victory"] as Action[],
  })),
  // A victory for every fighter, shown on Voltkit: a lake under the northern
  // lights as wide as the stage.
  {
    name: "borealis-victory",
    champion: "voltkit",
    item: "borealis-victory",
    section: "collections",
    actions: ["victory"],
  },
];

/** Every loop, each name once (a heritage figure can be a featured skin). */
export const CLIPS: Clip[] = [
  ...champions.flatMap((c) => [
    // The Classic look shows the champion's own moves: its entrance, then
    // its victory (apps/client/src/animation/champion-moves.ts).
    {
      name: c.id,
      champion: c.id,
      actions: ["entrance", "victory"] as Action[],
    },
    ...c.skins.map((s) => ({
      name: s.id,
      champion: c.id,
      item: s.id,
      actions: ["victory"] as Action[],
    })),
  ]),
  ...SPOTLIGHT_EXTRA,
].filter((c, i, all) => all.findIndex((o) => o.name === c.name) === i);

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
/** The loops' square on the stage, in whole CSS pixels. */
export function squareOn(stage: Box): Box {
  const { cx, cy, side: share } = CUT,
    side = Math.round(stage.width * share);
  return {
    x: Math.round(stage.x + stage.width * cx - side / 2),
    y: Math.round(stage.y + stage.height * cy - side / 2),
    width: side,
    height: side,
  };
}
