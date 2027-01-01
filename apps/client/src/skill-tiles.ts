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
import { betweenMatches } from "./app/between-matches";
import { createPicturesAtHand } from "./art/pictures-at-hand";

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

const atHand = createPicturesAtHand();
const ready = (ids: readonly string[]) =>
  ids
    .map(urlOf)
    .filter((url) => !!url)
    .map((url) => atHand.ready(url!))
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
/** Every tile's address, those a player can reach first in front: the
 * champions' moves (the pick room, a fighter's page), then the rest. */
const inOrder = () => {
  const moves = Object.values(CHARACTERS).flatMap(({ basic, skills }) =>
    [basic, ...skills].map(({ id }) => urlOf(id)),
  );
  return [...new Set([...moves, ...Object.values(painted)])].filter(
    (url) => !!url,
  );
};
/** Downloads every tile once the first screen stands, none of them during a
 * match: none flashes in later. */
export const fetchSkillTiles = () =>
  atHand.stock("skill tiles", inOrder(), betweenMatches);
