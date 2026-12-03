/**
 * The Shop's Pets tab (docs/pets.md): markup and rules only, wired up in
 * fitting-room.ts like the other tabs.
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
  PET_SPECIES_IDS,
  PET_TRIAL_HOURS,
  classicPetSkin,
  isPetSpecies,
  petPowerLeft,
  petSkinPrice,
  petTimeLeft,
  type PetPlanId,
  type PetSkin,
  type PetSpecies,
  type PetState,
} from "../../../../packages/shared/src/pets";
import type { Economy } from "../../../../packages/shared/src/shop";
import { petSvg } from "../pets/pet-art";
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
import { menuIcon } from "../menu-icons";

export interface PetsData {
  /** The player's pets (null: not loaded, or the database has no pets yet). */
  pets?: PetState | null;
  /** When `pets` arrived (this device's clock), to run its timers on. */
  petsAt?: number;
  economy: Economy | null;
  loading?: boolean;
  problem?: string;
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
const planLabel = (days: number) => (days === 1 ? "1 day" : `${days} days`);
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

export function petStageMarkup(view: PetsView, d: PetsData) {
  const skin = petSkinOf(view, d);
  const species = skin.species;
  const info = PETS[species];
  const power = PET_POWERS[info.power];
  const owned = d.pets?.pets[species];
  const following = d.pets?.active === species;
  const wearing = petWorn(species, d) === skin.id;
  const state =
    following && wearing
      ? "Following you"
      : ownsPetSkin(skin.id, d)
        ? wearing
          ? "Its look"
          : "Owned"
        : "Preview";
  const left = petLeft(species, d);
  const awake = left > 0;
  return `<section class="ui-split-stage fit-stage pet-stage" style="--pet-power:${PET_POWER_CSS[info.power]}" data-rarity="${skin.rarity}" aria-label="Pet stage" data-fit-region="stage"><div class="pet-stage-show" data-pet-stage="${skin.id}"><span class="pet-stage-pet">${petPicture(skin, "stage", true, `${info.name} in ${skin.name}`)}</span></div><div class="pet-stage-power${awake ? " is-awake" : ""}"><span class="pet-power-dot" aria-hidden="true"></span><b>${esc(power.name)}</b><small>${awake ? `Awake · ${petTimeLeft(left)}` : owned?.adopted ? "Asleep" : "Not adopted yet"}</small></div><div class="fit-stage-info"><span class="fit-row">${rarityTag(skin.rarity)}<span class="ui-note">${state}</span></span><b class="fit-stage-name">${esc(skin.name)}</b><small class="ui-note fit-stage-sub">${esc(info.name)} · ${esc(skin.description)}</small></div></section>`;
}

/* ---------------------------------------------------------------- body */

function speciesCard(species: PetSpecies, view: PetsView, d: PetsData) {
  const info = PETS[species];
  const power = PET_POWERS[info.power];
  const owned = d.pets?.pets[species];
  const left = petLeft(species, d);
  const status =
    left > 0
      ? `<span class="pet-card-status is-awake">${menuIcon("sparkle")}${petTimeLeft(left)}</span>`
      : owned?.adopted
        ? `<span class="pet-card-status">Power asleep</span>`
        : !owned?.trialUsed
          ? `<span class="pet-card-status is-free">Free day</span>`
          : `<span class="pet-card-status">Not adopted</span>`;
  const selected = petSpeciesOf(view, d) === species;
  const out = d.pets?.active === species;
  const skin = PET_SKIN_BY_ID[petWorn(species, d)];
  return `<button type="button" class="pet-card" style="--pet-power:${PET_POWER_CSS[info.power]}" aria-pressed="${selected}" data-pet-species="${species}" aria-label="${esc(`${info.name}: ${power.name}. ${left > 0 ? `Power awake, ${petTimeLeft(left)} left` : owned?.adopted ? "Power asleep" : "Not adopted"}${out ? ". Following you" : ""}`)}"><span class="pet-card-art">${petPicture(skin, `card-${species}`)}</span><b class="pet-card-name">${esc(info.name)}</b><small class="pet-card-power">${esc(power.name)}</small><span class="pet-card-line">${status}${out ? tag("Out", "ok") : ""}</span></button>`;
}

function powerPanel(species: PetSpecies, d: PetsData) {
  const info = PETS[species];
  const power = PET_POWERS[info.power];
  const owned = d.pets?.pets[species];
  const left = petLeft(species, d);
  const trial = !owned?.trialUsed
    ? button("Free", {
        kind: "ok",
        after: `<small class="pet-plan-sub">${PET_TRIAL_HOURS} hours</small>`,
        attrs: {
          "data-pet-try": species,
          "aria-label": `Wake ${info.name}'s power free for ${PET_TRIAL_HOURS} hours`,
        },
      })
    : "";
  const plans = PET_PLANS.map((p) => {
    const c = petPlanCheck(p.id, species, d);
    return button(planLabel(p.days), {
      after: `<small class="pet-plan-sub">${price(p.price)}</small>`,
      disabled: c.tooLong,
      attrs: {
        "data-pet-rent": p.id,
        "aria-label": `${planLabel(p.days)} of ${power.name} for ${n(p.price)} coins`,
        title: c.tooLong
          ? `Up to ${PET_MAX_DAYS} days of power ahead`
          : undefined,
      },
    });
  }).join("");
  const awake =
    left > 0
      ? `<span class="pet-power-left is-awake">${menuIcon("sparkle")}Awake · ${petTimeLeft(left)} left</span>`
      : `<span class="pet-power-left">${owned?.adopted ? "Asleep: wake it with a plan" : `Adopt ${esc(info.name)}: ${owned?.trialUsed ? "any plan" : "its free day or a plan"}`}</span>`;
  return `<section class="pet-power" style="--pet-power:${PET_POWER_CSS[info.power]}" aria-label="${esc(`${info.name}'s power`)}"><div class="pet-power-head"><b class="pet-power-name">${esc(power.name)}</b>${awake}</div><p class="pet-power-text">${esc(power.text)}</p><div class="pet-plans${trial ? " has-trial" : ""}" role="group" aria-label="Wake its power">${trial}${plans}</div><p class="ui-note pet-fair">${menuIcon("info")}${esc(PET_FAIR_NOTE)} Your pet stays yours after its power sleeps; skins are yours for good.</p></section>`;
}

function skinTile(skin: PetSkin, view: PetsView, d: PetsData) {
  const owns = ownsPetSkin(skin.id, d);
  const worn = petWorn(skin.species, d) === skin.id;
  const following = d.pets?.active === skin.species;
  const cost = costOf(skin);
  return itemTile({
    id: skin.id,
    art: petPicture(skin, `tile-${skin.id}`),
    name: skin.name,
    sub: cost ? `${PETS[skin.species].name}` : "Free",
    rarity: skin.rarity,
    foot: owns
      ? worn && following
        ? `${menuIcon("check")}Out`
        : worn
          ? "Its look"
          : "Owned"
      : price(cost),
    footKind: owns ? "ok" : "default",
    pressed: petSkinOf(view, d).id === skin.id,
    attrs: { "data-pet-skin": skin.id },
  });
}

export function petsBody(view: PetsView, d: PetsData) {
  if (!d.pets)
    return d.loading
      ? `<p class="ui-note" role="status">Loading your pets…</p>`
      : emptyState(
          "Pets aren't available",
          d.problem || "Pets need the latest database update. Try again soon.",
          button("Try again", {
            icon: "again",
            size: "s",
            attrs: { "data-fit-retry": true },
          }),
        );
  const species = petSpeciesOf(view, d);
  const skins = [
    PET_SKIN_BY_ID[classicPetSkin(species)],
    ...PET_SKINS.filter((s) => s.species === species),
  ].sort(
    (a, b) =>
      (costOf(a) ? 1 : 0) - (costOf(b) ? 1 : 0) ||
      RANK[a.rarity] - RANK[b.rarity],
  );
  const have = skins.filter((s) => ownsPetSkin(s.id, d)).length;
  return `<div class="pet-cards" role="group" aria-label="Pets">${PET_SPECIES_IDS.map((s) => speciesCard(s, view, d)).join("")}</div>${powerPanel(species, d)}<h3 class="pet-skins-head"><span>${esc(PETS[species].name)} skins</span><small class="ui-note">${have}/${skins.length} owned</small></h3><div class="ui-grid fit-grid pet-grid" style="--cols:4">${skins.map((s) => skinTile(s, view, d)).join("")}</div>`;
}

/* ---------------------------------------------------------------- foot */

const status =
  '<p class="fit-status ui-note" role="status" aria-live="polite"></p>';
const footText = (title: string, note: string, top = "") =>
  `<span class="fit-foot-text">${top}<b class="ui-h">${esc(title)}</b><small class="ui-note">${note}</small></span>`;

export function petsFoot(view: PetsView, d: PetsData) {
  if (!d.pets)
    return actionBar(
      `${footText("Pets", "A companion at your side in battle.")}${status}`,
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
    const buy = button("Buy", {
      kind: "primary",
      after: price(c.price),
      disabled: c.short > 0,
      attrs: {
        "data-pet-buy": skin.id,
        title: c.short ? `You need ${n(c.short)} more coins` : undefined,
      },
    });
    return actionBar(
      `${art}${footText(skin.name, c.unlimited ? "Testing: purchases don't spend coins" : c.short ? `You need ${n(c.short)} more coins` : `${esc(info.name)} skin · yours for good`, top)}${status}`,
      c.short
        ? actions(
            button("Earn coins", {
              icon: "missions",
              attrs: { "data-fit-missions": true },
            }),
            buy,
          )
        : actions(buy),
    );
  }
  // Not adopted yet: the power panel above wakes it (its free day or a
  // plan); one button for that, not a second one here.
  if (!owned.adopted)
    return actionBar(
      `${art}${footText(skin.name, owned.trialUsed ? `Wake ${esc(info.name)} with a plan above to take it along` : `Wake ${esc(info.name)} free above to take it along`, top)}${status}`,
      "",
    );
  const out = d.pets.active === species && petWorn(species, d) === skin.id;
  return actionBar(
    `${art}${footText(skin.name, out ? `${esc(info.name)} is following you` : `Take ${esc(info.name)} into battle in it`, top)}${status}`,
    actions(
      out
        ? button("Put away", {
            icon: "cancel",
            attrs: { "data-pet-hide": true },
          })
        : button("Take along", {
            kind: "ok",
            icon: "check",
            attrs: { "data-pet-wear": skin.id },
          }),
    ),
  );
}

/** Is this id a pet skin this build knows? */
export const isPetSkinId = (id: string | undefined) =>
  !!id && !!PET_SKIN_BY_ID[id];
export { isPetSpecies };
