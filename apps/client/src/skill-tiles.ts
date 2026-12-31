/**
 * The skill, rite, blessing and boss attack tiles as the game shows them: pictures painted once by
 * scripts/skill-tiles from the drawings in skill-things/ (docs/skill-tiles.md).
 * The drawings themselves never reach the game.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  RAID_RITES,
  type RaidAttack,
  type RaidRite,
} from "../../../packages/shared/src/raid";
import {
  SPIRE_BLESSING_IDS,
  type SpireBlessingId,
} from "../../../packages/shared/src/spire";
import { pictureReady } from "./art/picture-ready";

const painted = import.meta.glob<string>("./skill-things/painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const urlOf = (id: string) => painted[`./skill-things/painted/tile-${id}.webp`];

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
  const url = urlOf(id);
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

/** A raid boss's attack, as the Raids pages show it. */
export const bossAttackTile = (id: RaidAttack) =>
  picture(`attack-${id}`, `data-attack-art="${id}"`)!;

/** Each picture asked for, and whether it has come (or can't be had). The
 * image is kept: the browser forgets one nobody holds, and a card shown in a
 * fight would fetch it again. */
const asked = new Map<string, { image: HTMLImageElement; done: boolean }>();
function ask(url: string) {
  const known = asked.get(url);
  if (known) return known.done;
  const image = new Image();
  const tile = { image, done: false };
  asked.set(url, tile);
  image.src = url;
  // One that can't be had must not hold a match back.
  void pictureReady(image)
    .catch(() => undefined)
    .then(() => (tile.done = true));
  return false;
}
const ready = (ids: readonly string[]) =>
  ids
    .map(urlOf)
    .filter((url) => !!url)
    .map((url) => ask(url!))
    .every(Boolean);
/** Whether these moves' tiles are here and decoded; asks for those that are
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
