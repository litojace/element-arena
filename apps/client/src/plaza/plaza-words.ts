/**
 * The Plaza's shared data in the player's language (i18n/areas/plaza/):
 * quests, places, spots, fish and pair emotes are named in
 * packages/shared/src/plaza.ts in English and translated here by id, as
 * they are shown. The data's English stays the fallback.
 *
 * And `fitText`, for words painted on a sign: a translation can run longer
 * than the English the sign was drawn round, so the font steps down (then
 * squeezes) until the words fit their board. Signs are painted once, so
 * this never runs per frame.
 */
import { translated } from "../i18n";
import {
  PLAZA_FISH_RARITY,
  type PlazaFish,
  type PlazaFishRarity,
  type PlazaFishTitle,
  type PlazaPlace,
} from "../../../../packages/shared/src/plaza";
import {
  playOfDayHeading,
  playOfDayMode,
  type PlayOfDay,
} from "../../../../packages/shared/src/play-of-day";

export const questText = (q: { id: string; text: string }) =>
  translated(`plaza.quest.${q.id}`, q.text);
export const spotLabel = (s: { id: string; label: string }) =>
  translated(`plaza.spot.${s.id}`, s.label);
export const placeName = (p: PlazaPlace) =>
  translated(`plaza.place.${p.id}.name`, p.name);
export const placeBlurb = (p: PlazaPlace) =>
  translated(`plaza.place.${p.id}.blurb`, p.blurb);
/** A pin's name on the map: its short one where it has one. */
export const placePin = (p: PlazaPlace) =>
  p.pin ? translated(`plaza.place.${p.id}.pin`, p.pin) : placeName(p);
export const fishName = (f: PlazaFish) =>
  translated(`plaza.fish.name.${f.id}`, f.name);
export const fishRarity = (r: PlazaFishRarity) =>
  translated(`plaza.fish.rarity.${r}`, PLAZA_FISH_RARITY[r].name);
/** A fish's element, in the words the fighters' elements use. */
export const fishElement = (f: PlazaFish) =>
  translated(`fighters.element.${f.element.toLowerCase()}`, f.element);
/** What earns one of the Fish book's titles; `n`: how many it takes. */
export const fishGoal = (x: PlazaFishTitle, n: number) =>
  translated(`plaza.fish.goal.${x.id}`, x.description, {
    n: n.toLocaleString("en-US"),
  });
export const pairLabel = (p: { id: string; label: string }) =>
  translated(`plaza.pair.${p.id}`, p.label);
/**
 * The townsfolk and the pitch bots are named for their role, in English, by
 * the shared cast (plaza-cast.ts TOWNSFOLK and PITCH_BOTS): each name's key. Only a bot's name goes through here, so a player who calls
 * themselves "Captain" keeps their name.
 */
export const FOLK_KEYS: Readonly<Record<string, string>> = {
  Stroller: "stroller",
  "Runway Model": "runwayModel",
  Jogger: "jogger",
  Dancer: "dancer",
  "Café Regular": "cafeRegular",
  Photographer: "photographer",
  Sightseer: "sightseer",
  Sprinter: "sprinter",
  Striker: "striker",
  Winger: "winger",
  Captain: "captain",
  Goalie: "goalie",
};
export const folkName = (name: string) =>
  Object.hasOwn(FOLK_KEYS, name)
    ? translated(`plaza.folk.${FOLK_KEYS[name]}`, name)
    : name;
export const ledHeading = (span: PlayOfDay["span"]) =>
  translated(`plaza.led.heading.${span}`, playOfDayHeading(span));
export const ledMode = (mode: string) =>
  translated(`plaza.led.mode.${mode}`, playOfDayMode(mode));

/**
 * Set `font(size)` on `g` at the largest size from `size` down to `min`
 * at which `text` fits `width`; the width to pass to fillText as its
 * maxWidth, which squeezes what still doesn't fit at `min`.
 */
export function fitText(
  g: CanvasRenderingContext2D,
  text: string,
  font: (size: number) => string,
  size: number,
  min: number,
  width: number,
): number {
  let s = size;
  g.font = font(s);
  while (s > min && g.measureText(text).width > width) g.font = font(--s);
  return width;
}
