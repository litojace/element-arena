import { CHARACTERS } from "@arena/shared";
import { PETS, type PetSkin } from "../../../../../packages/shared/src/pets";
import {
  BUNDLE_BY_ID,
  CHAMPION_SKIN_BY_ID,
} from "../../../../../packages/shared/src/shop";
import { bundleName, petSkinName } from "../../cosmetic-names";
import { t } from "../../i18n";
import {
  elVar,
  fitItem,
  pictureOf,
  rarityOf,
  setNote,
  SLOT_NAME,
  stageFigure,
  type FitData,
  type FitView,
} from "../fitting-room-view";
import { PET_POWER_CSS, petPicture, petStageShow } from "../pets-view";
import type { BoughtMoment } from "./bought-view";

/** What wearing a purchase does: one item, a look on one champion, or a skin
 *  on each of several champions (it replaces what each of them wears). */
const dressesMany = (items: readonly string[]) =>
  new Set(items.flatMap((id) => CHAMPION_SKIN_BY_ID[id]?.champion ?? [])).size >
  1;
/** The gold button. A champion's skin is worn; an aura, an entrance, a victory
 *  or a frame isn't in every language, nor is a set or a cart that holds one:
 *  those are equipped (vi "Dùng", never "Mặc"). */
function wearWords(items: readonly string[]) {
  const n = items.length;
  if (dressesMany(items)) return t("fighters.bought.wearEach", { n });
  if (n > 1) return t("fighters.bought.useAll");
  return t(
    CHAMPION_SKIN_BY_ID[items[0]]
      ? "fighters.bought.wear"
      : "fighters.bought.use",
  );
}
/** What is said once several pieces are on. */
export const wornWords = (items: readonly string[]) =>
  dressesMany(items)
    ? t("fighters.bought.wornEach", { n: items.length })
    : t("fighters.bought.worn");

/** The items a purchase holds: a set's pieces, or the item itself. */
const itemsOf = (id: string) => BUNDLE_BY_ID[id]?.items ?? [id];
/** Everything a bill's lines hold, each once. */
export const boughtItems = (ids: readonly string[]) => [
  ...new Set(ids.flatMap(itemsOf)),
];

const nameOf = (id: string) =>
  BUNDLE_BY_ID[id] ? bundleName(BUNDLE_BY_ID[id]) : (fitItem(id)?.name ?? id);

/** One line about what was bought: whose skin, what kind, what a set holds,
 *  what a cart held. */
function noteOf(ids: readonly string[]) {
  const [id] = ids;
  if (ids.length > 1) return ids.map(nameOf).join(" · ");
  if (BUNDLE_BY_ID[id]) return setNote(id);
  const skin = CHAMPION_SKIN_BY_ID[id];
  return skin
    ? t("fighters.item.skinOf", { name: CHARACTERS[skin.champion].name })
    : t("fighters.cart.slotEveryone", { slot: SLOT_NAME[fitItem(id)!.slot] });
}

/**
 * The room's view with only what was bought put on: other things tried on
 * aren't the player's, so they stay off this stage. A skin brings its own
 * champion; a full-roster set shows the one looked at.
 */
function boughtView(ids: readonly string[], view: FitView): FitView {
  const items = boughtItems(ids),
    skins = items.flatMap((id) => CHAMPION_SKIN_BY_ID[id] ?? []),
    skin = skins.find((s) => s.champion === view.champion) ?? skins[0],
    one = items.length === 1 ? fitItem(items[0])?.slot : undefined;
  const tryOn: FitView["tryOn"] = {};
  for (const id of items) {
    const slot = fitItem(id)?.slot;
    if (slot && slot !== "champion") tryOn[slot] = id;
  }
  if (skin) tryOn.champion = skin.id;
  return {
    ...view,
    champion: skin?.champion ?? view.champion,
    selected: ids.length === 1 ? ids[0] : null,
    tryOn,
    stage: undefined,
    frameStars: undefined,
    action: one === "entrance" || one === "victory" ? one : "idle",
  };
}

/** What was bought in the Shop: one item, a set, or a cart of them. */
export function shopMoment(
  ids: readonly string[],
  view: FitView,
  d: FitData,
): BoughtMoment {
  const items = boughtItems(ids),
    many = items.length > 1,
    shown = boughtView(ids, view),
    rarities = new Set(items.map((id) => rarityOf(id)));
  return {
    name:
      ids.length > 1
        ? t("fighters.bought.count", { n: items.length })
        : nameOf(ids[0]),
    note: noteOf(ids),
    rarity: rarities.size === 1 ? [...rarities][0] : undefined,
    stage: {
      wide: shown.action !== "idle",
      style: `--el:${elVar(shown.champion)}`,
      art: stageFigure(shown, d, "bought", shown.action !== "idle" || d.low),
    },
    pieces: many
      ? items.map((id) => ({
          name: nameOf(id),
          kind: SLOT_NAME[fitItem(id)!.slot],
          art: pictureOf(id, shown, d, `bought-${id}`),
        }))
      : [],
    wear: wearWords(items),
    failed: (worn) =>
      worn
        ? t("fighters.bought.stopped", { n: worn, total: items.length })
        : t("fighters.bought.failed"),
  };
}

/** A pet's new skin. A pet not adopted yet can't come along: it says so.
 *  `also`: the others a cart held, in view beside it. */
export function petMoment(
  skin: PetSkin,
  adopted: boolean,
  also: readonly PetSkin[] = [],
): BoughtMoment {
  const pet = PETS[skin.species],
    all = [skin, ...also],
    many = all.length > 1;
  return {
    name: many
      ? t("fighters.bought.count", { n: all.length })
      : petSkinName(skin),
    note: !adopted
      ? t("fighters.bought.wakePet", { pet: pet.name })
      : many
        ? all.map(petSkinName).join(" · ")
        : t("fighters.item.skinOf", { name: pet.name }),
    rarity: many ? undefined : skin.rarity,
    stage: {
      cls: "pet-stage",
      style: `--pet-power:${PET_POWER_CSS[pet.power]}`,
      art: petStageShow(skin, "bought"),
    },
    pieces: many
      ? all.map((s) => ({
          name: petSkinName(s),
          kind: PETS[s.species].name,
          art: petPicture(s, `bought-${s.id}`),
        }))
      : [],
    wear: adopted ? t("progress.pets.takeAlong") : undefined,
    failed: () => t("fighters.bought.failed"),
  };
}
