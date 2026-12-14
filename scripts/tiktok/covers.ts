/**
 * The TikTok covers (docs/tiktok.md): what each one shows and says. Names
 * and counts come from the game's data (packages/shared), never typed in.
 * The battle backdrops are the game's own, recorded by scripts/site-clips
 * (scenes.spec.ts, the court only); the champions in front are drawn by the
 * game's creatureSvg (figures.ts).
 */
import { CHARACTERS } from "../../packages/shared/src/index";
import { CHAMPION_SKINS, RARITY_NAMES } from "../../packages/shared/src/shop";
import type { Art } from "./figures";
import { elementColour, rarityColour, token } from "./tokens";

type Champion = (typeof CHARACTERS)[keyof typeof CHARACTERS];

/** A champion by id; throws on an id the game doesn't have. */
export function champion(id: string): Champion {
  const c = (CHARACTERS as Record<string, Champion>)[id];
  if (!c)
    throw new Error(`tiktok covers: no champion "${id}" in packages/shared`);
  return c;
}

/** A champion's ultimate: the last skill slot (packages/shared RULES). */
export const ultimateOf = (id: string) => champion(id).skills.at(-1)!.name;

/** A Shop skin by id; throws on one the Shop doesn't sell. */
export function skin(id: string) {
  const s = CHAMPION_SKINS.find((s) => s.id === id);
  if (!s)
    throw new Error(
      `tiktok covers: no skin "${id}" in packages/shared/src/shop.ts`,
    );
  return s;
}

/** A recorded frame and the part of it to show (source pixels). */
export type Frame = {
  file: string;
  crop: { x: number; y: number; width: number; height: number };
};

/** A frame of a recorded battle scene (scripts/site-clips/scenes.ts). */
const sceneFrame = (name: string, frame: number, crop: Frame["crop"]) => ({
  file: `site-clips/scenes/${name}/${String(frame).padStart(3, "0")}.png`,
  crop,
});

/**
 * The art under the words: a battle running from `top` to the bottom edge,
 * full width, under TikTok's buttons (only words must stay clear of them),
 * or a spotlight from `top` down.
 */
export type Backdrop =
  | {
      kind: "battle";
      frame: Frame;
      top: number;
      /** Softened (px of blur), when the champions in front are the subject. */
      blur?: number;
    }
  | { kind: "spotlight"; top: number };

/** A cut-out figure, placed in cover pixels by its box's bottom-left corner. */
export type Figure = {
  art: Art;
  left: number;
  bottom: number;
  height: number;
};

/** A name tag: a champion in its element's colour. */
export type Tag = { label: string; colour: string };

export type Cover = {
  /** File name in docs/tiktok/, without extension. */
  file: string;
  /** The page's colour: the colour the game already gives what it shows. */
  colour: string;
  kicker: string;
  /** The hook: the big words. A second line goes in `accent`. */
  hook: string;
  accent?: string;
  backdrop: Backdrop;
  figures: Figure[];
  tags: Tag[];
  /** The rarity chip of a skin cover, in the rarity's own colour. */
  rarity?: { label: string; colour: string };
  /** The game's wordmark with its "Creature Battles" ribbon, or without. */
  ribbon: boolean;
};

const count = Object.keys(CHARACTERS).length;
const elements = new Set(Object.values(CHARACTERS).map((c) => c.element)).size;

const tagOf = (id: string): Tag => {
  const c = champion(id);
  return { label: c.name, colour: elementColour(c.element) };
};

/**
 * The free-for-all scene (scripts/site-clips/scenes.ts "ffa"), with real
 * players' names over the fighters. Frame 6: Shadopus' Kraken Grasp
 * sweeping, all four in sight. Frame 16: Pyranda's Chestnut Storm at its
 * widest, landing on Lumoth.
 */
const FFA = ["pyranda", "lumoth", "shadopus", "halcyra"];
const ULT_CHAMPION = "pyranda";
/** The Mythical skin in the spotlight: its lightning crown reads small. */
const SPOTLIGHT = "voltkit-stormcrown";

export const COVERS: Cover[] = [
  {
    file: "1-game-intro",
    // A free-for-all, so the free-for-all's colour (PLAY's mode picker).
    colour: token("--mode-ffa"),
    kicker: `Free to play · ${count} champions · ${elements} elements`,
    hook: "Cute creatures.",
    accent: "Zero chill.",
    backdrop: {
      kind: "battle",
      frame: sceneFrame("ffa", 6, { x: 1500, y: 0, width: 1250, height: 1150 }),
      top: 900,
      // The four cut-outs stand in front of their own fighters: softened,
      // the court reads as the arena rather than as half-hidden name tags.
      blur: 5,
    },
    // The four fighters of that free-for-all, two rows deep.
    figures: [
      { art: { champion: "shadopus" }, left: -10, bottom: 1400, height: 480 },
      { art: { champion: "halcyra" }, left: 500, bottom: 1380, height: 480 },
      { art: { champion: "pyranda" }, left: -40, bottom: 1760, height: 560 },
      { art: { champion: "lumoth" }, left: 440, bottom: 1780, height: 580 },
    ],
    tags: FFA.map(tagOf),
    ribbon: true,
  },
  (() => {
    const c = champion(ULT_CHAMPION);
    return {
      file: "2-ultimate-moment",
      colour: elementColour(c.element),
      kicker: `${c.name}'s ultimate · ${ultimateOf(c.id)}`,
      hook: "Wait for the ult.",
      accent: "Chef's kiss.",
      backdrop: {
        kind: "battle",
        frame: sceneFrame("ffa", 16, {
          x: 1700,
          y: 540,
          width: 1050,
          height: 1050,
        }),
        top: 800,
      },
      figures: [
        { art: { champion: c.id }, left: -300, bottom: 1840, height: 1040 },
      ],
      tags: [],
      ribbon: false,
    } satisfies Cover;
  })(),
  (() => {
    const s = skin(SPOTLIGHT);
    const c = champion(s.champion);
    return {
      file: "3-mythical-skin",
      colour: elementColour(c.element),
      // Mythicals are earned with the champion's Void Shards, never bought
      // (docs/mythic-shards.md, MYTHIC_SHARDS).
      kicker: `${c.name} skin · earned with Void Shards`,
      hook: s.name,
      accent: "Main character energy.",
      backdrop: { kind: "spotlight", top: 860 },
      figures: [
        {
          art: { champion: c.id, skin: s.id },
          left: -50,
          bottom: 1840,
          height: 1140,
        },
      ],
      // The kicker names the champion; a tag's swatch would vanish on its own colour.
      tags: [],
      rarity: { label: RARITY_NAMES[s.rarity], colour: rarityColour(s.rarity) },
      ribbon: false,
    } satisfies Cover;
  })(),
];
