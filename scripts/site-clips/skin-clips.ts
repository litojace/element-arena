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
 * The square cut round the fighter, as shares of the stage (CSS pixels):
 * room above the head for a move that hops (Voltkit's glide rises a third
 * of its height).
 */
export const CUT = { cx: 0.5, cy: 0.365, side: 0.78 };

/**
 * Champions (or one look) whose moves need a taller picture:
 * Cindrake's crest flame and Astrabun's ears stand a head above them, and
 * their victory hops put the tips past the top.
 */
export const TALL: Record<string, Partial<typeof CUT>> = {
  cindrake: { cy: 0.315, side: 0.96 },
  astrabun: { cy: 0.331, side: 0.9 },
  // One look: Sunbara's Mythical raises an eclipse over its head.
  "sunbara-daybreak": { cy: 0.331, side: 0.9 },
  // Its victory's white ribbons whirl over its ears.
  "mystowl-arirang": { cy: 0.315, side: 0.96 },
};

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
  /** Another cut (a victory that fills the sky above the fighter). */
  cut?: Partial<typeof CUT>;
}
/** A victory wider than the fighter's square (a ship, a pavilion): nearly the
 *  stage's whole width, inside its coloured border. */
const WIDE: Partial<typeof CUT> = { cy: 0.38, side: 0.99 };
/** The cut a collection's own victory needs (skins/legend-moments/). */
const VICTORY_CUT: Record<string, Partial<typeof CUT>> = {
  "nova-vanguard": { cy: 0.35, side: 0.9 },
  "sky-pirates": WIDE,
  "hon-viet": WIDE,
  "sun-dynasty": WIDE,
  "wa-no-kokoro": WIDE,
  arirang: WIDE,
  "hua-yun": WIDE,
  "alma-mexicana": WIDE,
};
/** `skin` is `<champion>-<collection>`. */
const cutFor = (skin: string) => VICTORY_CUT[skin.slice(skin.indexOf("-") + 1)];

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
    cut: cutFor("sunbara-sun-dynasty"),
  },
  // The five heritage sets (owner, 4 Dec: promote what's new), one figure
  // each in the Shop's "Make it yours" stage.
  ...HERITAGE.map((item) => ({
    name: item,
    champion: item.split("-")[0],
    item,
    actions: ["victory"] as Action[],
    cut: cutFor(item),
  })),
  // A victory for every fighter, shown on Voltkit: a lake under the northern
  // lights as wide as the stage, so its square is cut just inside its border.
  {
    name: "borealis-victory",
    champion: "voltkit",
    item: "borealis-victory",
    section: "collections",
    actions: ["victory"],
    cut: { cy: 0.35, side: 0.98 },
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
      cut: s.rarity === "mythical" ? WIDE : cutFor(s.id),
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
/** The cut a clip's champion (or look) has whatever it plays. */
export const ownCut = (clip: Clip): typeof CUT => ({
  ...CUT,
  ...(TALL[clip.name] ?? TALL[clip.champion]),
});
/** The cut a clip's loop is recorded with. */
export const cutOf = (clip: Clip): typeof CUT => ({
  ...ownCut(clip),
  ...clip.cut,
});
/** A cut on the stage, in whole CSS pixels. */
export function squareOn(stage: Box, { cx, cy, side: share }: typeof CUT): Box {
  const side = Math.round(stage.width * share);
  return {
    x: Math.round(stage.x + stage.width * cx - side / 2),
    y: Math.round(stage.y + stage.height * cy - side / 2),
    width: side,
    height: side,
  };
}
