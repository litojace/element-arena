/**
 * The pet on a player card (docs/pets.md): the pet that follows them, as a
 * small picture with its rarity and its skin's name. One look on every
 * card: the Plaza's (tap someone, plaza-scene.ts) and your own player card
 * (screens/profile-view.ts). Styled in themes/poster/pets.css.
 *
 * On a phone held sideways your player card has no height to spare for the
 * badge (the avatar would shrink under 85 px): there the pet stands beside
 * your portrait instead (`petCompanion`), and the badge's words stay for
 * screen readers.
 */
import {
  PETS,
  isPetSpecies,
  petLook,
} from "../../../../packages/shared/src/pets";
import { esc, rarityTag } from "../ui/components";
import { petSvg } from "./pet-art";

/** Who a pet follows, as a card has it (PlazaProfile.pet, or yours). */
export type PetOnCard = { species: string; skin: string } | null | undefined;

/**
 * The badge, or nothing without a pet. `scope` keeps the art's gradient ids
 * apart where several are on a page; `whose` starts its spoken name
 * ("Their pet", "Your pet").
 */
export function petBadge(pet: PetOnCard, scope: string, whose = "Their") {
  if (!pet || !isPetSpecies(pet.species)) return "";
  const skin = petLook(pet.species, pet.skin);
  const kind = PETS[pet.species].name;
  // The Classic look is the pet itself: its name is the species'.
  const classic = skin.name === kind;
  const name = classic ? kind : skin.name;
  const label = classic
    ? `${whose} pet: ${kind}`
    : `${whose} pet: ${name}, a ${skin.rarity} ${kind}`;
  return `<span class="pet-badge" data-rarity="${skin.rarity}" role="img" aria-label="${esc(label)}">${petSvg(skin, { scope: `badge-${scope}`, shadow: false, className: "pet-badge-art" })}<span class="pet-badge-text" aria-hidden="true"><span class="pet-badge-kind">${rarityTag(skin.rarity)}<small>${esc(classic ? "Pet" : kind)}</small></span><b class="pet-badge-name">${esc(name)}</b></span></span>`;
}

/**
 * The pet alone, standing beside your portrait on your player card (shown
 * on phones held sideways, where the badge's row would shrink the avatar).
 * A picture only: the badge says who it is.
 */
export function petCompanion(pet: PetOnCard, scope: string) {
  if (!pet || !isPetSpecies(pet.species)) return "";
  const skin = petLook(pet.species, pet.skin);
  return `<span class="pet-companion" data-rarity="${skin.rarity}" aria-hidden="true">${petSvg(skin, { scope: `companion-${scope}`, shadow: false, className: "pet-companion-art" })}</span>`;
}

/**
 * The pet in one line of small print, for the Plaza's card on a phone held
 * sideways: there a player's card (title, pair emotes, friend and party,
 * report and block) has no height left for the badge's row, so the pet
 * goes beside their level, under their name: its picture and its skin's
 * name in its rarity's colour. Says the same as the badge.
 */
export function petLine(pet: PetOnCard, scope: string, whose = "Their") {
  if (!pet || !isPetSpecies(pet.species)) return "";
  const skin = petLook(pet.species, pet.skin);
  const kind = PETS[pet.species].name;
  const classic = skin.name === kind;
  const label = classic
    ? `${whose} pet: ${kind}`
    : `${whose} pet: ${skin.name}, a ${skin.rarity} ${kind}`;
  return `<span class="pet-line" data-rarity="${skin.rarity}" role="img" aria-label="${esc(label)}">${petSvg(skin, { scope: `line-${scope}`, shadow: false, className: "pet-line-art" })}<span class="pet-line-name" aria-hidden="true">${esc(skin.name)}</span></span>`;
}
