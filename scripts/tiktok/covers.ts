/**
 * The TikTok covers (docs/tiktok.md): what each one shows and says. Names
 * and counts come from the game's data (packages/shared), never typed in;
 * the pictures are the game's own, recorded by scripts/site-clips
 * (scenes.spec.ts for battles, skins.spec.ts for the fitting room).
 */
import { CHARACTERS } from "../../packages/shared/src/index";
import { CHAMPION_SKINS, RARITY_NAMES } from "../../packages/shared/src/shop";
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

/** A recorded frame and the part of it the cover shows (source pixels). */
export type Frame = {
  file: string;
  /** Source pixels to show; the whole frame when left out. */
  crop?: { x: number; y: number; width: number; height: number };
};

const scene = (name: string, frame: number, crop: Frame["crop"]): Frame => ({
  file: `site-clips/scenes/${name}/${String(frame).padStart(3, "0")}.png`,
  crop,
});
const ultClip = (id: string, frame: number, crop: Frame["crop"]): Frame => ({
  file: `site-clips/ult/${id}-frames/${String(frame).padStart(4, "0")}.png`,
  crop,
});
const fittingRoom = (
  skinId: string,
  frame: number,
  crop?: Frame["crop"],
): Frame => ({
  file: `site-clips/skins/${skinId}/${String(frame).padStart(3, "0")}.jpg`,
  crop,
});

/** A name tag under the picture: whose move, in that thing's own colour. */
export type Tag = { label: string; detail: string; colour: string };

export type Cover = {
  /** File name in docs/tiktok/, without extension. */
  file: string;
  /** The page's colour: the colour the game already gives what it shows. */
  colour: string;
  kicker: string;
  /** The hook: the big words. A second line goes in `accent`. */
  hook: string;
  accent?: string;
  picture: Frame;
  /** A champion whose selection art stands large in front of the picture. */
  hero?: string;
  tags: Tag[];
  /** The rarity chip of a skin cover, in the rarity's own colour. */
  rarity?: { label: string; colour: string };
  /** The game's wordmark with its "Creature Battles" ribbon, or without. */
  ribbon: boolean;
};

const count = Object.keys(CHARACTERS).length;
const elements = new Set(Object.values(CHARACTERS).map((c) => c.element)).size;

/** The free-for-all scene (scripts/site-clips/scenes.ts "ffa"). */
const FFA = ["pyranda", "lumoth", "shadopus", "halcyra"];
/**
 * The Ultimate: a frame of scripts/ult-video's duel (the champion casts at
 * a training dummy), picked by eye. Frame 41: the game's own CHESTNUT STORM
 * call-out over Pyranda and a blast landing (−26); the crop stops short of
 * the touch controls on the right.
 */
const ULT = {
  champion: "pyranda",
  frame: 41,
  crop: { x: 600, y: 100, width: 760, height: 360 },
};
/**
 * The Mythical skin in the spotlight, in the Shop's fitting room casting
 * its Ultimate (skins.spec.ts). Picked by eye from four recorded (Storm
 * Revenant, Hellforge, Crimson Sovereign, Rimebane): its lightning reads
 * best at feed size. Frame 33: the bolts come down, the face stays clear.
 */
const SPOTLIGHT = {
  skin: "voltkit-stormcrown",
  frame: 33,
  crop: { x: 40, y: 200, width: 832, height: 582 },
};

export const COVERS: Cover[] = [
  {
    file: "1-game-intro",
    // A free-for-all, so the free-for-all's colour (PLAY's mode picker).
    colour: token("--mode-ffa"),
    kicker: `Free to play · ${count} champions · ${elements} elements`,
    hook: "Cute creatures.",
    accent: "Zero chill.",
    // Frame 13: Pyranda's Chestnut Storm marching, Shadopus' ink, all four in sight.
    picture: scene("ffa", 13, { x: 1450, y: 110, width: 1400, height: 900 }),
    tags: FFA.map((id) => {
      const c = champion(id);
      return {
        label: c.name,
        detail: c.element,
        colour: elementColour(c.element),
      };
    }),
    ribbon: true,
  },
  (() => {
    const c = champion(ULT.champion);
    return {
      file: "2-ultimate-moment",
      colour: elementColour(c.element),
      // The game's own call-out names the move in the picture; the kicker says whose.
      kicker: `${c.name}'s ultimate · ${ultimateOf(c.id)}`,
      hook: "Wait for the ult.",
      accent: "Chef's kiss.",
      picture: ultClip(ULT.champion, ULT.frame, ULT.crop),
      hero: c.id,
      tags: [],
      ribbon: false,
    } satisfies Cover;
  })(),
  (() => {
    const s = skin(SPOTLIGHT.skin);
    const c = champion(s.champion);
    return {
      file: "3-mythical-skin",
      colour: elementColour(c.element),
      // Mythicals are earned with the champion's Void Shards, never bought
      // (docs/mythic-shards.md, MYTHIC_SHARDS).
      kicker: `${c.name} skin · earned with Void Shards`,
      hook: s.name,
      accent: "Main character energy.",
      picture: fittingRoom(SPOTLIGHT.skin, SPOTLIGHT.frame, SPOTLIGHT.crop),
      // The kicker names the champion; a tag's swatch would vanish on its own colour.
      tags: [],
      rarity: { label: RARITY_NAMES[s.rarity], colour: rarityColour(s.rarity) },
      ribbon: false,
    } satisfies Cover;
  })(),
];
