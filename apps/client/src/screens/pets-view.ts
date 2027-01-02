/**
 * Pets (docs/pets.md): markup and rules only, wired up in fitting-room.ts
 * like the other tabs. Two places share it (owner, 6 Dec: one place to buy,
 * one place to manage):
 *
 * - The Shop's Pets tab gets you a pet: its free day or a first plan, and
 *   the skins you don't own yet. A pet you have already points to My Pets.
 * - My Pets, beside the Wardrobe, looks after the pets you have: renew a
 *   power, dress a pet in a skin you own, take it along or put it away.
 *
 * In both:
 *
 * - The stage shows the pet in focus, alive (its motion, glow and
 *   particles), instead of the fighter.
 * - The body: the three pets side by side (what each one's power does and
 *   how long it stays awake), the selected pet's power plans, then its 21
 *   skins (the free Classic and 20 to buy).
 * - The action bar acts on the skin in focus: buy it, take the pet along in
 *   it, or put the pet away.
 *
 * Every price and timer mirrors the database (migration 20261203100000);
 * the server's answer is what the screen shows afterwards.
 */
import {
  PETS,
  PET_FAIR_NOTE,
  PET_MAX_DAYS,
  PET_PLANS,
  PET_POWERS,
  PET_SKINS,
  PET_SKIN_BY_ID,
  PRIZE_PET_SKINS,
  PET_SPECIES_IDS,
  PET_TRIAL_HOURS,
  classicPetSkin,
  isPetSpecies,
  petPowerLeft,
  petSkinPrice,
  type PetPlanId,
  type PetSkin,
  type PetSpecies,
  type PetState,
} from "../../../../packages/shared/src/pets";
import type { Economy } from "../../../../packages/shared/src/shop";
import { petShadowShape, petSvg } from "../pets/pet-art";
import {
  actionBar,
  actions,
  button,
  emptyState,
  esc,
  itemTile,
  price,
  rarityTag,
  tag,
} from "../ui/components";
import { shortActions } from "../iap/short-of-coins";
import { retryButton } from "../ui/retry-button";
import { menuIcon } from "../menu-icons";
import { t, translated } from "../i18n";
import { petSkinName, petSkinText } from "../cosmetic-names";
import {
  holdsNew,
  itemMark,
  newFirst,
  quietMark,
  type NewMarks,
} from "../new-marks/marks";
import type { ItemPlace } from "../new-marks/item-place";
import {
  cartCell,
  cartToggle,
  footWithToggle,
  inCart,
} from "./cart/cart-toggle";

export interface PetsData extends NewMarks {
  /** The player's pets (null: not loaded, or the database has no pets yet). */
  pets?: PetState | null;
  /** When `pets` arrived (this device's clock), to run its timers on. */
  petsAt?: number;
  economy: Economy | null;
  loading?: boolean;
  problem?: string;
  /** What is in the Shop's cart (cart/cart-store.ts). */
  cart?: readonly string[];
}
export interface PetsView {
  /** The pet picked in the row (else the one following you). */
  petSpecies?: PetSpecies;
  /** The skin in focus (else the one the picked pet wears). */
  petSkin?: string;
}

const DAY = 86_400_000;
const n = (v: number) => v.toLocaleString("en-US");
/** The power colours, as the battle draws them (pet-follow.ts). */
export const PET_POWER_CSS = {
  mend: "#7dffb0",
  thorns: "#ff8a5b",
  guard: "#7fd8ff",
} as const;
/** Rarest first, as the rest of the Shop; the free Classic leads. */
const RANK = { mythical: 0, legendary: 1, epic: 2, rare: 3, common: 4 };

/** The pet in focus: picked, else following you, else the first. */
export function petSpeciesOf(view: PetsView, d: PetsData): PetSpecies {
  return view.petSpecies ?? d.pets?.active ?? PET_SPECIES_IDS[0];
}
/** The skin a pet wears (the Classic unless you chose another). */
export function petWorn(species: PetSpecies, d: PetsData) {
  const id = d.pets?.wearing[species];
  return id && PET_SKIN_BY_ID[id]?.species === species
    ? id
    : classicPetSkin(species);
}
/** The skin in focus: picked (if it is this pet's), else the one it wears. */
export function petSkinOf(view: PetsView, d: PetsData): PetSkin {
  const species = petSpeciesOf(view, d);
  const picked = view.petSkin ? PET_SKIN_BY_ID[view.petSkin] : undefined;
  return picked?.species === species
    ? picked
    : PET_SKIN_BY_ID[petWorn(species, d)];
}
/** The pets you have adopted (a free day or a plan, even asleep now). */
export const adoptedPets = (d: PetsData) =>
  PET_SPECIES_IDS.filter((s) => !!d.pets?.pets[s]?.adopted);
/**
 * My Pets' focus: the picked pet if you have it (else the one following
 * you, else your first), in the picked skin if you own it (else the one it
 * wears). The Shop's focus can be a pet or a skin you don't have yet.
 */
export function petsManageView(view: PetsView, d: PetsData): PetsView {
  const mine = adoptedPets(d);
  const pick = (s?: PetSpecies | null) => (s && mine.includes(s) ? s : null);
  const petSpecies =
    pick(view.petSpecies) ?? pick(d.pets?.active) ?? mine[0] ?? undefined;
  if (!petSpecies) return {};
  const skin = view.petSkin ? PET_SKIN_BY_ID[view.petSkin] : undefined;
  return {
    petSpecies,
    petSkin:
      skin?.species === petSpecies && ownsPetSkin(skin.id, d)
        ? skin.id
        : undefined,
  };
}
export const ownsPetSkin = (id: string, d: PetsData) => {
  const skin = PET_SKIN_BY_ID[id];
  return !!skin && (costOf(skin) === 0 || !!d.pets?.skins.includes(id));
};
/** Milliseconds of power left now. */
export function petLeft(species: PetSpecies, d: PetsData) {
  const p = d.pets;
  if (!p) return 0;
  return petPowerLeft(
    p.pets[species],
    p.now,
    d.petsAt ? Math.max(0, Date.now() - d.petsAt) : 0,
  );
}
/** A plan's purchase as it stands: the price, what you'd have after, and
 * whether it fits under the 120-day limit. */
export function petPlanCheck(
  plan: PetPlanId,
  species: PetSpecies,
  d: PetsData,
) {
  const info = PET_PLANS.find((p) => p.id === plan)!;
  const unlimited = !!d.economy?.unlimitedCoins;
  const balance = d.pets?.balance ?? d.economy?.balance ?? 0;
  const left = petLeft(species, d);
  return {
    ...info,
    unlimited,
    balance,
    after: unlimited ? balance : balance - info.price,
    short: unlimited ? 0 : Math.max(0, info.price - balance),
    tooLong: left + info.days * DAY > PET_MAX_DAYS * DAY,
  };
}
export function petSkinCheck(id: string, d: PetsData) {
  const skin = PET_SKIN_BY_ID[id];
  const cost = skin ? costOf(skin) : 0;
  const unlimited = !!d.economy?.unlimitedCoins;
  const balance = d.pets?.balance ?? d.economy?.balance ?? 0;
  return {
    price: cost,
    unlimited,
    balance,
    after: unlimited ? balance : balance - cost,
    short: unlimited ? 0 : Math.max(0, cost - balance),
  };
}
/** A skin's price in coins (the Classic: 0). */
const costOf = (skin: PetSkin) => petSkinPrice(skin.id) ?? 0;
const planLabel = (days: number) =>
  t(days === 1 ? "progress.pets.plan.one" : "progress.pets.plan.other", {
    n: days,
  });
/**
 * A pet's power time left, short ("6d 23h", "5h 12m", "<1m"), in the
 * player's language: pets.ts's petTimeLeft, worded here. Plain text:
 * escape it into markup.
 */
export function petTimeWords(ms: number) {
  const m = Math.floor(ms / 60_000);
  if (m < 1) return `<${t("progress.pets.time.m", { m: 1 })}`;
  const d = Math.floor(m / 1440),
    h = Math.floor((m % 1440) / 60),
    min = m % 60;
  return d
    ? t("progress.pets.time.dh", { d, h })
    : h
      ? t("progress.pets.time.hm", { h, m: min })
      : t("progress.pets.time.m", { m: min });
}
/** A power's name and what it does, in the player's language. */
const powerName = (id: keyof typeof PET_POWERS) =>
  translated(`progress.pets.power.${id}`, PET_POWERS[id].name);
const powerText = (id: keyof typeof PET_POWERS) =>
  translated(`progress.pets.power.${id}.text`, PET_POWERS[id].text);
/** The art, alive (the stage) or still (tiles, cards, the action bar). */
export const petPicture = (
  skin: PetSkin,
  scope: string,
  live = false,
  label?: string,
) =>
  petSvg(skin, {
    scope,
    fx: live,
    shadow: true,
    className: live ? "is-live" : "is-still",
    label,
  });

/* --------------------------------------------------------------- stage */

/** The lit floor's width on the stage, in pet boxes (pets.css: 12% past each side). */
const FLOOR_WIDTH = 124;

/** The stage's floor round a pet's shadow: its middle and its flatness. */
export function petFloorStyle(skin: PetSkin) {
  const { cy, rx, ry } = petShadowShape(skin);
  return `--pet-floor-y:${cy}%;--pet-floor-h:${Math.round((FLOOR_WIDTH * ry) / rx)}%`;
}

/** The pet alive on its lit floor, as the stage shows it. `scope`: ids of its
 *  own, where a second stage may stand on the page. */
export const petStageShow = (skin: PetSkin, scope = "stage") =>
  `<div class="pet-stage-show" data-pet-stage="${skin.id}"><span class="pet-stage-pet" style="${petFloorStyle(skin)}">${petPicture(skin, scope, true, t("progress.pets.inSkin", { pet: PETS[skin.species].name, skin: petSkinName(skin) }))}</span></div>`;

export function petStageMarkup(view: PetsView, d: PetsData) {
  const skin = petSkinOf(view, d);
  const species = skin.species;
  const info = PETS[species];
  const owned = d.pets?.pets[species];
  const following = d.pets?.active === species;
  const wearing = petWorn(species, d) === skin.id;
  const state = t(
    following && wearing
      ? "progress.pets.state.following"
      : ownsPetSkin(skin.id, d)
        ? wearing
          ? "progress.pets.state.itsLook"
          : "progress.pets.state.owned"
        : "progress.pets.state.preview",
  );
  const left = petLeft(species, d);
  const awake = left > 0;
  return `<section class="ui-split-stage fit-stage pet-stage" style="--pet-power:${PET_POWER_CSS[info.power]}" data-rarity="${skin.rarity}" aria-label="${t("progress.pets.stageLabel")}" data-fit-region="stage">${petStageShow(skin)}<div class="pet-stage-power${awake ? " is-awake" : ""}"><b>${esc(powerName(info.power))}</b><small>${awake ? t("progress.pets.awake", { time: esc(petTimeWords(left)) }) : t(owned?.adopted ? "progress.pets.asleep" : "progress.pets.notAdoptedYet")}</small></div><div class="fit-stage-info"><span class="fit-row">${rarityTag(skin.rarity)}<span class="ui-note">${state}</span></span><b class="fit-stage-name">${esc(petSkinName(skin))}</b><small class="ui-note fit-stage-sub">${esc(info.name)} · ${esc(petSkinText(skin))}</small></div></section>`;
}

/* ---------------------------------------------------------------- body */

function speciesCard(
  species: PetSpecies,
  view: PetsView,
  d: PetsData,
  place: PetsPlace,
) {
  const info = PETS[species];
  const power = powerName(info.power);
  const owned = d.pets?.pets[species];
  const left = petLeft(species, d);
  const status =
    left > 0
      ? `<span class="pet-card-status is-awake">${menuIcon("sparkle")}${esc(petTimeWords(left))}</span>`
      : owned?.adopted
        ? `<span class="pet-card-status">${t("progress.pets.powerAsleep")}</span>`
        : !owned?.trialUsed
          ? `<span class="pet-card-status is-free">${t("progress.pets.freeDay")}</span>`
          : `<span class="pet-card-status">${t("progress.pets.notAdopted")}</span>`;
  const said = t(
    left > 0
      ? "progress.pets.card.awake"
      : owned?.adopted
        ? "progress.pets.powerAsleep"
        : "progress.pets.notAdopted",
    { time: petTimeWords(left) },
  );
  const selected = petSpeciesOf(view, d) === species;
  const out = d.pets?.active === species;
  const skin = PET_SKIN_BY_ID[petWorn(species, d)];
  // The card is the pet's own tile: "New" until it is tapped; then a quiet
  // mark while one of its skins is still new. The Shop marks neither.
  const under = (p: ItemPlace) => p.picker === "pets" && p.species === species;
  const mine = place === "mine";
  const isNew = mine && holdsNew(d, under);
  const petNew = !!d.fresh?.has(classicPetSkin(species));
  const mark = !mine
    ? ""
    : petNew
      ? itemMark(d, classicPetSkin(species))
      : quietMark(d, under);
  return `<button type="button" class="pet-card" style="--pet-power:${PET_POWER_CSS[info.power]}" aria-pressed="${selected}" data-pet-species="${species}" aria-label="${esc(t(out ? "progress.pets.card.labelOut" : "progress.pets.card.label", { pet: info.name, power, status: said }) + (isNew ? `, ${t("fighters.new")}` : ""))}">${mark}<span class="pet-card-art">${petPicture(skin, `card-${species}`)}</span><b class="pet-card-name">${esc(info.name)}</b><small class="pet-card-power">${esc(power)}</small><span class="pet-card-line">${status}${out ? tag(t("progress.pets.out"), "ok") : ""}</span></button>`;
}

/** Where pets are shown: the Shop's Pets tab, or My Pets. */
export type PetsPlace = "shop" | "mine";

function powerPanel(species: PetSpecies, d: PetsData, place: PetsPlace) {
  const info = PETS[species];
  const power = powerName(info.power);
  const owned = d.pets?.pets[species];
  const left = petLeft(species, d);
  const awake =
    left > 0
      ? `<span class="pet-power-left is-awake">${menuIcon("sparkle")}${t("progress.pets.awakeLeft", { time: esc(petTimeWords(left)) })}</span>`
      : `<span class="pet-power-left">${owned?.adopted ? t("progress.pets.asleepPlan") : t(owned?.trialUsed ? "progress.pets.adoptAny" : "progress.pets.adoptFree", { pet: esc(info.name) })}</span>`;
  const head = `<div class="pet-power-head"><b class="pet-power-name">${esc(power)}</b>${awake}</div><p class="pet-power-text">${esc(powerText(info.power))}</p>`;
  // A pet you have is renewed in My Pets: the Shop says how long it has
  // and where, never a second set of plans (the action bar's My Pets and
  // the switch above take you there: no third button here).
  if (place === "shop" && owned?.adopted)
    return `<section class="pet-power is-yours" style="--pet-power:${PET_POWER_CSS[info.power]}" aria-label="${esc(t("progress.pets.powerLabel", { pet: info.name }))}">${head}<p class="pet-power-mine">${t("progress.pets.yoursAlready", { pet: esc(info.name) })}</p></section>`;
  const trial = !owned?.trialUsed
    ? button(t("progress.pets.free"), {
        kind: "ok",
        after: `<small class="pet-plan-sub">${t("progress.pets.trialHours", { hours: PET_TRIAL_HOURS })}</small>`,
        attrs: {
          "data-pet-try": species,
          "aria-label": t("progress.pets.trialLabel", {
            pet: info.name,
            hours: PET_TRIAL_HOURS,
          }),
        },
      })
    : "";
  // In My Pets renewing is the panel's main action: gold.
  const kind = place === "mine" && owned?.adopted ? "primary" : "default";
  const plans = PET_PLANS.map((p) => {
    const c = petPlanCheck(p.id, species, d);
    return button(planLabel(p.days), {
      kind,
      after: `<small class="pet-plan-sub">${price(p.price)}</small>`,
      disabled: c.tooLong,
      attrs: {
        "data-pet-rent": p.id,
        "aria-label": t("progress.pets.planLabel", {
          plan: planLabel(p.days),
          power,
          price: n(p.price),
        }),
        title: c.tooLong
          ? t("progress.pets.planTooLong", { days: PET_MAX_DAYS })
          : undefined,
      },
    });
  }).join("");
  const group = t(
    place === "mine" && owned?.adopted
      ? "progress.pets.renewGroup"
      : "progress.pets.wakeGroup",
  );
  return `<section class="pet-power" style="--pet-power:${PET_POWER_CSS[info.power]}" aria-label="${esc(t("progress.pets.powerLabel", { pet: info.name }))}">${head}<div class="pet-plans${trial ? " has-trial" : ""}" role="group" aria-label="${group}">${trial}${plans}</div><p class="ui-note pet-fair">${menuIcon("info")}${esc(translated("progress.pets.fair", `${PET_FAIR_NOTE} Your pet stays yours even when its power naps; skins are yours for good.`))}</p></section>`;
}

function skinTile(
  skin: PetSkin,
  view: PetsView,
  d: PetsData,
  place: PetsPlace,
) {
  const owns = ownsPetSkin(skin.id, d);
  const worn = petWorn(skin.species, d) === skin.id;
  const following = d.pets?.active === skin.species;
  const cost = costOf(skin);
  const tile = itemTile({
    id: skin.id,
    // The free Classic is the pet itself: its card has the mark.
    corner: place === "mine" && cost ? itemMark(d, skin.id) : "",
    art: petPicture(skin, `tile-${skin.id}`),
    name: petSkinName(skin),
    sub: cost ? `${PETS[skin.species].name}` : t("progress.pets.free"),
    rarity: skin.rarity,
    foot: owns
      ? worn && following
        ? `${menuIcon("check")}${t("progress.pets.out")}`
        : worn
          ? t("progress.pets.state.itsLook")
          : t("progress.pets.state.owned")
      : price(cost),
    footKind: owns ? "ok" : "default",
    pressed: petSkinOf(view, d).id === skin.id,
    attrs: { "data-pet-skin": skin.id },
  });
  return place === "shop" && !owns
    ? cartCell(tile, skinCartToggle(skin, d))
    : tile;
}
/** A skin for sale, in the cart or out of it. */
const skinCartToggle = (skin: PetSkin, d: PetsData) =>
  cartToggle(skin.id, petSkinName(skin), inCart(skin.id, d));

/** A pet's 21 skins, the free Classic, then rarest first, and those only
 *  Story mode or the Spire gives, once you have them (never sold, so never offered). */
const skinsOf = (species: PetSpecies, d: PetsData) =>
  [
    PET_SKIN_BY_ID[classicPetSkin(species)],
    ...[
      ...PET_SKINS,
      ...PRIZE_PET_SKINS.filter((s) => ownsPetSkin(s.id, d)),
    ].filter((s) => s.species === species),
  ].sort(
    (a, b) =>
      (costOf(a) ? 1 : 0) - (costOf(b) ? 1 : 0) ||
      RANK[a.rarity] - RANK[b.rarity],
  );
/** The tile that opens the Shop's Pets tab, as the Wardrobe's does. */
const shopLink = (className: string, name: string, sub: string, to: string) =>
  `<button type="button" class="${className}" data-fit-more="${to}"><span class="ui-tile-art">${menuIcon("shop")}</span><span class="ui-rarity is-none"></span><b class="ui-tile-name">${esc(name)}</b><small class="ui-tile-sub">${esc(sub)}</small><span class="ui-tile-foot is-dim">${t("fighters.wardrobe.openShop")}</span></button>`;

/**
 * My Pets: your pets side by side (and a card to adopt the others in the
 * Shop), the picked pet's power with its renew plans, then the skins you
 * own for it (and a tile for the rest, in the Shop).
 */
function mineBody(view: PetsView, d: PetsData) {
  const mine = adoptedPets(d);
  if (!mine.length)
    return emptyState(
      t("progress.pets.none.title"),
      t("progress.pets.none.text"),
      button(t("progress.pets.findOne"), {
        kind: "primary",
        icon: "shop",
        attrs: { "data-fit-more": "pets" },
      }),
    );
  const v = petsManageView(view, d);
  const species = v.petSpecies!;
  const others = PET_SPECIES_IDS.length - mine.length;
  // Shaped as a pet card (art, name, a line), in the Shop's calm dashes.
  const adoptCard = others
    ? `<button type="button" class="pet-card pet-card-more" data-fit-more="pets"><span class="pet-card-art">${menuIcon("shop")}</span><b class="pet-card-name">${t("progress.pets.morePets")}</b><span class="pet-card-line"><span class="pet-card-status">${t("progress.pets.morePetsSub", { n: others })}</span></span></button>`
    : "";
  const all = skinsOf(species, d);
  const classic = classicPetSkin(species);
  const owned = [
    PET_SKIN_BY_ID[classic],
    ...newFirst(
      all.filter((s) => s.id !== classic && ownsPetSkin(s.id, d)),
      d,
    ),
  ];
  const missing = all.length - owned.length;
  const moreTile = missing
    ? shopLink(
        "ui-tile fit-more",
        t("fighters.wardrobe.more"),
        t("progress.pets.moreSkins", { n: missing }),
        `pets:${species}`,
      )
    : "";
  return `<div class="pet-cards${adoptCard ? " has-more" : ""}" role="group" aria-label="${t("progress.pets.mine")}">${mine.map((s) => speciesCard(s, v, d, "mine")).join("")}${adoptCard}</div>${powerPanel(species, d, "mine")}<h3 class="pet-skins-head"><span>${t("progress.pets.skins", { pet: esc(PETS[species].name) })}</span><small class="ui-note">${t("progress.pets.ownedCount", { have: owned.length, total: all.length })}</small></h3><div class="ui-grid fit-grid pet-grid" style="--cols:4">${owned.map((s) => skinTile(s, v, d, "mine")).join("")}${moreTile}</div>`;
}

export function petsBody(
  view: PetsView,
  d: PetsData,
  place: PetsPlace = "shop",
) {
  if (!d.pets)
    return d.loading
      ? `<p class="ui-note" role="status">${t("progress.pets.loading")}</p>`
      : emptyState(
          t("progress.pets.unavailable.title"),
          d.problem || t("progress.pets.unavailable.text"),
          retryButton("data-fit-retry"),
        );
  if (place === "mine") return mineBody(view, d);
  const species = petSpeciesOf(view, d);
  const skins = skinsOf(species, d);
  const have = skins.filter((s) => ownsPetSkin(s.id, d)).length;
  return `<div class="pet-cards" role="group" aria-label="${t("progress.pets.group")}">${PET_SPECIES_IDS.map((s) => speciesCard(s, view, d, "shop")).join("")}</div>${powerPanel(species, d, "shop")}<h3 class="pet-skins-head"><span>${t("progress.pets.skins", { pet: esc(PETS[species].name) })}</span><small class="ui-note">${t("progress.pets.ownedCount", { have, total: skins.length })}</small></h3><div class="ui-grid fit-grid pet-grid" style="--cols:4">${skins.map((s) => skinTile(s, view, d, "shop")).join("")}</div>`;
}

/* ---------------------------------------------------------------- foot */

const status =
  '<p class="fit-status ui-note" role="status" aria-live="polite"></p>';
const footText = (title: string, note: string, top = "") =>
  `<span class="fit-foot-text">${top}<b class="ui-h">${esc(title)}</b><small class="ui-note">${note}</small></span>`;

export function petsFoot(
  view: PetsView,
  d: PetsData,
  place: PetsPlace = "shop",
) {
  if (place === "mine") view = petsManageView(view, d);
  if (!d.pets || (place === "mine" && !view.petSpecies))
    return actionBar(
      `${footText(t("progress.pets.foot.title"), t("progress.pets.foot.note"))}${status}`,
      "",
    ).replace(
      '<footer class="ui-panel-foot"',
      '<footer class="ui-panel-foot" data-idle',
    );
  const skin = petSkinOf(view, d);
  const species = skin.species;
  const info = PETS[species];
  const owned = d.pets.pets[species];
  const art = `<span class="fit-foot-art pet-foot-art">${petPicture(skin, "foot")}</span>`;
  const top = rarityTag(skin.rarity);
  if (!ownsPetSkin(skin.id, d)) {
    const c = petSkinCheck(skin.id, d);
    const need = t("progress.pets.needMore", { n: n(c.short) });
    const buy = button(t("progress.pets.buy"), {
      kind: "primary",
      after: price(c.price),
      disabled: c.short > 0,
      attrs: {
        "data-pet-buy": skin.id,
        title: c.short ? need : undefined,
      },
    });
    const bar = actionBar(
      `${art}${footText(petSkinName(skin), c.unlimited ? t("progress.pets.testing") : c.short ? need : t("progress.pets.skinForGood", { pet: esc(info.name) }), top)}${status}`,
      c.short ? shortActions(t("progress.pets.earnCoins"), buy) : actions(buy),
    );
    return footWithToggle(bar, skinCartToggle(skin, d));
  }
  // Not adopted yet: the power panel above wakes it (its free day or a
  // plan); one button for that, not a second one here.
  if (!owned.adopted)
    return actionBar(
      `${art}${footText(petSkinName(skin), t(owned.trialUsed ? "progress.pets.wakePlan" : "progress.pets.wakeFree", { pet: esc(info.name) }), top)}${status}`,
      "",
    );
  const following = d.pets.active === species;
  const out = following && petWorn(species, d) === skin.id;
  const note = t(
    out
      ? "progress.pets.following"
      : following
        ? "progress.pets.wearNote"
        : "progress.pets.takeInto",
    { pet: esc(info.name) },
  );
  // The Shop gets you a skin; dressing your pet in it is My Pets' job.
  if (place === "shop")
    return actionBar(
      `${art}${footText(petSkinName(skin), out ? note : t("progress.pets.dressIn", { pet: esc(info.name) }), top)}${status}`,
      actions(
        button(t("fighters.myPets"), {
          icon: "paw",
          attrs: { "data-fit-pets": skin.id },
        }),
      ),
    );
  return actionBar(
    `${art}${footText(petSkinName(skin), note, top)}${status}`,
    actions(
      out
        ? button(t("progress.pets.putAway"), {
            icon: "cancel",
            attrs: { "data-pet-hide": true },
          })
        : button(
            t(following ? "progress.pets.wear" : "progress.pets.takeAlong"),
            {
              kind: "primary",
              icon: "check",
              attrs: { "data-pet-wear": skin.id },
            },
          ),
    ),
  );
}

/** Is this id a pet skin this build knows? */
export const isPetSkinId = (id: string | undefined) =>
  !!id && !!PET_SKIN_BY_ID[id];
export { isPetSpecies };

/**
 * The toast after Take along: the pet and the look it wears, or the pet
 * alone in its own Classic look, whose name is the pet's ("Quillpup tags
 * along, in Quillpup" read oddly; LEAD for the owner, 17 Dec).
 */
export function petFollowsLine(skin: PetSkin) {
  const pet = PETS[skin.species].name;
  return skin.id === classicPetSkin(skin.species)
    ? t("fighters.pet.followsClassic", { pet })
    : t("fighters.pet.follows", { pet, skin: petSkinName(skin) });
}
