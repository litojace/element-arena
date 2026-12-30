/**
 * The skill, rite and blessing tiles as the game shows them: pictures painted once by
 * scripts/skill-tiles from the drawings in skill-things/ (docs/skill-tiles.md).
 * The drawings themselves never reach the game.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { RAID_RITES, type RaidRite } from "../../../packages/shared/src/raid";
import {
  SPIRE_BLESSING_IDS,
  type SpireBlessingId,
} from "../../../packages/shared/src/spire";
import { decodedPicture } from "./art/decoded-picture";

const painted = import.meta.glob<string>("./skill-things/painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const urlOf = (id: string) => painted[`./skill-things/painted/tile-${id}.webp`];

/**
 * Each picture asked for, by its file: whether it has come (or can't be had),
 * and its address in memory. The page holds the bytes itself: a card shown in
 * a fight draws from them, whatever the browser's cache has let go. (An Image
 * kept for the file's own address was not enough: Chromium 141 fetched it
 * again for the card's `<image>`.)
 */
const held = new Map<string, { done: boolean; src?: string }>();
async function hold(file: string) {
  // Low, as a picture's own request: the first screen's come before it.
  const response = await fetch(file, { priority: "low" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return decodedPicture(await response.blob(), file);
}
function ask(file: string) {
  const known = held.get(file);
  if (known) return known.done;
  const tile: { done: boolean; src?: string } = { done: false };
  held.set(file, tile);
  hold(file)
    .then((src) => (tile.src = src))
    // One that can't be had must not hold a match back: shown by its file.
    .catch((cause) => console.warn(`skill tile ${file} is not held:`, cause))
    .finally(() => (tile.done = true));
  return false;
}

/** A champion's basic attack and skills, by their English names. */
export const movesOf = (champion: CharacterId) => {
  const { basic, skills } = CHARACTERS[champion];
  return [basic, ...skills].map(({ name }) => name);
};
const idByName = new Map(
  Object.values(CHARACTERS).flatMap(({ basic, skills }) =>
    [basic, ...skills].map(({ name, id }) => [name, id] as const),
  ),
);

const picture = (id: string, data: string) => {
  const file = urlOf(id);
  const url = file && (held.get(file)?.src ?? file);
  return (
    url &&
    `<svg class="skill-icon skill-art" ${data} viewBox="0 0 64 64" aria-hidden="true" focusable="false"><image href="${url}" width="64" height="64"/></svg>`
  );
};

/** A champion's move, by its English name; nothing for any other name. */
export function skillTile(name: string) {
  const id = idByName.get(name);
  return id && picture(id, `data-skill-art="${name}"`);
}
export const raidRiteTile = (id: RaidRite) =>
  picture(`rite-${id}`, `data-rite-picture="${id}"`)!;

export const blessingTile = (id: SpireBlessingId) =>
  picture(`blessing-${id}`, `data-blessing-picture="${id}"`)!;

const ready = (ids: readonly string[]) =>
  ids
    .map(urlOf)
    .filter((url) => !!url)
    .map((url) => ask(url!))
    .every(Boolean);
/** Whether these moves' tiles are held and decoded; asks for those that are
 * not, so that a fight has none to load. */
export const skillTilesReady = (names: readonly string[]) =>
  ready(names.map((name) => idByName.get(name) ?? ""));
/** The same for what a raid deals its players between fights: the Spire's
 * blessings, or a raid's rites. */
export const dealtTilesReady = (spire: boolean) =>
  ready(
    spire
      ? SPIRE_BLESSING_IDS.map((id) => `blessing-${id}`)
      : Object.keys(RAID_RITES).map((id) => `rite-${id}`),
  );
/** Fetches every tile once the first screen stands: none flashes in later. */
export const fetchSkillTiles = () => Object.values(painted).forEach(ask);
