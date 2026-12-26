/**
 * The pet on the Plaza's card (tap someone, plaza-scene.ts; docs/pets.md):
 * the pet that follows them, as a small picture with its rarity and its
 * skin's name. Styled in themes/poster/pets.css. (Your own player card
 * shows no pet: owner, 4 Dec.)
 */
import {
  PETS,
  isPetSpecies,
  petLook,
} from "../../../../packages/shared/src/pets";
import { esc, rarityName, rarityTag } from "../ui/components";
import { petSkinName } from "../cosmetic-names";
import { t } from "../i18n";
import { petSvg } from "./pet-art";

/** Who a pet follows, as a card has it (PlazaProfile.pet, or yours). */
export type PetOnCard = { species: string; skin: string } | null | undefined;

/**
 * The badge, or nothing without a pet. `scope` keeps the art's gradient ids
 * apart where several are on a page.
 */
export function petBadge(pet: PetOnCard, scope: string) {
  if (!pet || !isPetSpecies(pet.species)) return "";
  const skin = petLook(pet.species, pet.skin);
  const kind = PETS[pet.species].name;
  // The Classic look is the pet itself: its name is the species'.
  const classic = skin.name === kind;
  const name = petSkinName(skin);
  return `<span class="pet-badge" data-rarity="${skin.rarity}" role="img" aria-label="${esc(petLabel(skin, kind, classic))}">${petSvg(skin, { scope: `badge-${scope}`, shadow: false, className: "pet-badge-art" })}<span class="pet-badge-text" aria-hidden="true"><span class="pet-badge-kind">${rarityTag(skin.rarity)}<small>${esc(classic ? t("shop.petBadge.pet") : kind)}</small></span><b class="pet-badge-name">${esc(name)}</b></span></span>`;
}

/** What the badge or line says aloud: whose pet it is and what it wears. */
const petLabel = (
  skin: ReturnType<typeof petLook>,
  kind: string,
  classic: boolean,
) =>
  classic
    ? t("shop.petBadge.label", { pet: kind })
    : t("shop.petBadge.labelSkin", {
        skin: petSkinName(skin),
        rarity: rarityName(skin.rarity).toLocaleLowerCase(),
        pet: kind,
      });

/**
 * The pet in one line of small print, for the Plaza's card on a phone held
 * sideways: there a player's card (title, pair emotes, friend and party,
 * report and block) has no height left for the badge's row, so the pet
 * goes beside their level, under their name: its picture and its skin's
 * name in its rarity's colour. Says the same as the badge.
 */
export function petLine(pet: PetOnCard, scope: string) {
  if (!pet || !isPetSpecies(pet.species)) return "";
  const skin = petLook(pet.species, pet.skin);
  const kind = PETS[pet.species].name;
  const classic = skin.name === kind;
  return `<span class="pet-line" data-rarity="${skin.rarity}" role="img" aria-label="${esc(petLabel(skin, kind, classic))}">${petSvg(skin, { scope: `line-${scope}`, shadow: false, className: "pet-line-art" })}<span class="pet-line-name" aria-hidden="true">${esc(petSkinName(skin))}</span></span>`;
}
