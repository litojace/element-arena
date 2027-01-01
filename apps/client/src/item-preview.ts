import { CHARACTERS, type CharacterId } from "@arena/shared";
import { cosmeticTier } from "../../../packages/shared/src/cosmetic-tier";
import { stickerPack } from "../../../packages/shared/src/stickers";
import { packKind } from "./story/stickers/pack-words";
import { JOURNEY_ITEM_BY_ID } from "../../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../../packages/shared/src/raid";
import {
  CHAMPION_SKIN_BY_ID,
  LOOK_ITEM_BY_ID,
} from "../../../packages/shared/src/shop";
import { PET_SKIN_BY_ID } from "../../../packages/shared/src/pets";
import { menuIcon, type IconName as MenuIcon } from "./menu-icons";
import { itemPicture } from "./shop-ui";
import { fighterAvatar } from "./fighter-art";
import { avatarImage, frameItemPortrait, framePortrait } from "./portraits";
import { titleColorOf } from "./title-colors";
import { titleTag } from "./title-tag";
import {
  bar,
  button,
  esc,
  iconButton,
  rarityTag,
  type RarityName,
} from "./ui/components";
import { enter, fadeIn, leave } from "./ui/motion";
import { cosmeticName, cosmeticText } from "./cosmetic-names";
import { t } from "./i18n";

/**
 * The large preview of a reward or an item (owner, 2 Dec 2026: "tapping a
 * reward should open a bigger window to see it, not a tiny cell"). One
 * dialog for every screen that lists rewards (the Journey, the Raid Hall,
 * the Spire's floors): the screen hands it data (what to picture, the
 * words, the state) and it draws the same window each time.
 *
 * The picture is the item's own: an aura, entrance, finale or Colors set
 * plays its real effect, looping, by the same code as the Shop's and
 * Wardrobe's tiles (cosmetic-fx-preview.ts plays any item picture outside
 * a catalogue list); a frame shines by rarity; a skin is the fighter
 * wearing it. With Settings → Reduce motion it shows one still moment.
 *
 * A set shown in turn (a fighter's skills, `nav`) steps with ‹ › under the
 * words, or the arrow keys.
 *
 * Close: the ✕, a tap outside, or Escape. Focus stays inside while it is
 * open and goes back to the tile that opened it. Its scrim carries
 * data-ui-confirm, as a confirmation's does, so the screen under it (a hub
 * panel) leaves Escape and outside taps to it.
 */

/** What the window pictures. */
export type PreviewArt =
  | { cosmetic: string; champion: CharacterId; stars?: number }
  /** A title as it is worn: your fighter, a name, the title under it. */
  | {
      title: string;
      /** Whose portrait: your fighter, or your avatar (the Ranks screen). */
      champion?: CharacterId;
      avatar?: string | null;
      name?: string;
      /** Its colour; else the title catalogue's (title-colors.ts). */
      color?: string | null;
    }
  | { html: string };

/**
 * Where the item stands for you. `claimable`: earned, on its way to your
 * collection (rewards are added automatically).
 */
export type PreviewState = "locked" | "claimable" | "owned" | "worn";

export interface PreviewFact {
  label: string;
  /** Plain text. */
  text: string;
  /** Markup shown in place of the text (a title as worn, a coin price). */
  html?: string;
}

export interface ItemPreview {
  art: PreviewArt;
  /** The small line above the name: where it comes from. */
  kicker: string;
  name: string;
  /** What kind of thing it is, in a word or two ("Aura", "Title"). */
  kind: string;
  rarity?: RarityName;
  /** The words: what it is, how it is earned… */
  facts: PreviewFact[];
  progress?: { value: number; max: number; label: string };
  state?: { key: PreviewState; text: string };
  /** The window's one action (Equip), when the screen has one. */
  action?: {
    label: string;
    icon: MenuIcon;
    disabled?: boolean;
    /** The screen's main action (PLAY): gold, not a green yes. */
    main?: boolean;
    run(): unknown;
  };
  /** A quiet way elsewhere, before the action (the Cup's table). */
  second?: { label: string; icon: MenuIcon; run(): unknown };
  /** The accent the screen uses (a boss's colour, the season's). */
  accent?: string;
  /**
   * One of a set shown in turn (a fighter's skills): ‹ › and the arrow
   * keys step through it, `step` giving the neighbour's preview.
   */
  nav?: {
    index: number;
    count: number;
    /** What the set is, for the buttons' names ("skill"). */
    noun: string;
    step(by: -1 | 1): ItemPreview;
  };
  /** A variant of the window's look (`skill`: a skill's card). */
  variant?: string;
}

export interface ItemPreviewHandle {
  close(): void;
  /** Draw it again with new data (an equip finished). */
  update(p: ItemPreview): void;
  readonly isOpen: boolean;
}

const SLOT_KIND: Record<string, string> = {
  frame: "frame",
  aura: "aura",
  entrance: "entrance",
  victory: "victory",
  title: "title",
};

/**
 * An item's own facts from the shared data, wherever it is sold or won:
 * its name, kind, what it is and its rarity.
 */
export function itemFacts(id: string, stars = 0) {
  const skin = CHAMPION_SKIN_BY_ID[id];
  const pet = PET_SKIN_BY_ID[id];
  const item =
    LOOK_ITEM_BY_ID[id] ??
    RAID_COSMETICS[id as keyof typeof RAID_COSMETICS] ??
    JOURNEY_ITEM_BY_ID[id];
  const slot = skin ? "skin" : item?.slot;
  const pack = stickerPack(id);
  const kind = skin ? "skin" : (SLOT_KIND[slot ?? ""] ?? "item");
  return {
    name: cosmeticName(id) ?? item?.name ?? id,
    kind: pack
      ? packKind(pack)
      : pet
        ? t("shop.petBadge.pet")
        : t(`shop.preview.kind.${kind}` as "shop.preview.kind.item"),
    description:
      cosmeticText(id) ||
      (item && "description" in item ? item.description : "") ||
      (skin
        ? t("shop.preview.newLook", {
            champion: CHARACTERS[skin.champion].name,
          })
        : ""),
    rarity: pet?.rarity ?? (cosmeticTier(id, stars) as RarityName),
  };
}

const slotOf = (id: string) =>
  LOOK_ITEM_BY_ID[id]?.slot ??
  RAID_COSMETICS[id as keyof typeof RAID_COSMETICS]?.slot ??
  JOURNEY_ITEM_BY_ID[id]?.slot;

const STATE_ICON: Record<PreviewState, MenuIcon> = {
  locked: "lock",
  claimable: "sparkle",
  owned: "check",
  worn: "check",
};

function artMarkup(art: PreviewArt) {
  // A frame goes round your fighter's portrait, with the stars it has.
  if ("cosmetic" in art && slotOf(art.cosmetic) === "frame")
    return `<span class="ip-worn-frame">${frameItemPortrait(
      fighterAvatar(art.champion, `item-preview-${art.cosmetic}`),
      art.cosmetic,
      art.stars ?? 0,
    )}</span>`;
  if ("cosmetic" in art)
    return itemPicture(
      art.cosmetic,
      `item-preview-${art.cosmetic}`,
      1,
      art.stars ?? 0,
    );
  // A title as it is worn under your name, in its tier's lettering and
  // effect (title-tag.ts: a glint, stars, drifting colours).
  if ("title" in art) {
    const portrait = art.champion
      ? fighterAvatar(art.champion, "item-preview-title")
      : avatarImage(art.avatar);
    const color = art.color ?? titleColorOf(art.title);
    return `<span class="ip-title-art"><span class="ip-title-avatar" aria-hidden="true">${framePortrait(portrait)}</span><span class="ip-title-plate"><b class="ip-title-name">${esc(art.name || t("shop.preview.you"))}</b>${titleTag(art.title, color, { wrap: true })}</span><small>${t("shop.preview.underName")}</small></span>`;
  }
  return art.html;
}

export function itemPreviewMarkup(p: ItemPreview) {
  const facts = p.facts
    .filter((f) => f.text || f.html)
    .map(
      (f) =>
        `<div class="ip-fact"><dt>${esc(f.label)}</dt><dd>${f.html ?? esc(f.text)}</dd></div>`,
    )
    .join("");
  const progress = p.progress
    ? `<div class="ip-progress"><span class="ip-progress-line"><span>${esc(p.progress.label)}</span><b class="ui-num">${Math.min(p.progress.value, p.progress.max)} / ${p.progress.max}</b></span>${bar(p.progress.value, p.progress.max, { label: p.progress.label, color: p.progress.value >= p.progress.max ? "var(--ui-ok)" : "var(--ip-accent)" })}</div>`
    : "";
  const state = p.state
    ? `<span class="ip-state is-${p.state.key}">${menuIcon(STATE_ICON[p.state.key])}<span>${esc(p.state.text)}</span></span>`
    : "";
  const second = p.second
    ? button(p.second.label, {
        icon: p.second.icon,
        attrs: { "data-ip-second": true },
      })
    : "";
  const action = p.action
    ? `<div class="ip-actions">${second}${button(p.action.label, {
        kind: p.action.disabled ? "default" : p.action.main ? "primary" : "ok",
        icon: p.action.icon,
        disabled: p.action.disabled,
        attrs: { "data-ip-action": true },
      })}</div>`
    : "";
  const nav = p.nav
    ? `<div class="ip-nav" role="group" aria-label="${esc(p.nav.noun)}s"><button type="button" class="ui-icon-btn ip-step" data-ip-step="-1" aria-label="Previous ${esc(p.nav.noun)}">‹</button><span class="ip-count ui-num">${p.nav.index + 1} / ${p.nav.count}</span><button type="button" class="ui-icon-btn ip-step" data-ip-step="1" aria-label="Next ${esc(p.nav.noun)}">›</button></div>`
    : "";
  const kindLine = `<span class="ip-kind">${p.rarity ? rarityTag(p.rarity) : ""}<span class="ui-tag">${esc(p.kind)}</span></span>`;
  const style = p.accent ? ` style="--ip-accent:${esc(p.accent)}"` : "";
  return `<div class="ui-scrim item-preview-scrim" data-item-preview data-ui-confirm><div class="ui-modal item-preview" role="dialog" aria-modal="true" aria-labelledby="ip-name"${p.variant ? ` data-variant="${esc(p.variant)}"` : ""}${p.rarity ? ` data-rarity="${p.rarity}"` : ""}${style}><div class="ip-art">${artMarkup(p.art)}</div><div class="ip-body" tabindex="-1"><span class="ui-kicker ip-kicker">${esc(p.kicker)}</span><h2 class="ui-title ip-name" id="ip-name">${esc(p.name)}</h2>${kindLine}${state}<dl class="ip-facts">${facts}</dl>${progress}${action}${nav}</div>${iconButton("cancel", t("shop.preview.close"), { class: "ui-close ip-close", "data-ip-close": true })}</div></div>`;
}

let current: (ItemPreviewHandle & { finish(): void }) | null = null;

/** The preview that is open now, if any (one at a time). */
export const openItemPreviewNow = () => (current?.isOpen ? current : null);

export function openItemPreview(p: ItemPreview): ItemPreviewHandle {
  current?.finish();
  const returnFocus = document.activeElement as HTMLElement | null;
  const wrap = document.createElement("div");
  wrap.innerHTML = itemPreviewMarkup(p);
  const scrim = wrap.firstElementChild as HTMLElement;
  /**
   * The picture's markup as last drawn, read before it reaches the page.
   * An update compares the new markup with this, never with the live
   * picture: an effect adds its canvases there (cosmetic-fx-preview.ts),
   * so the live picture never matched, and every update (Equip, fresh data)
   * replaced it. Its effect then vanished for a frame and started over (#1433).
   */
  let shownArt = scrim.querySelector(".ip-art")!.outerHTML;
  let data = p;
  let open = true;
  let busy = false;

  const finish = () => {
    if (!open) return;
    open = false;
    document.removeEventListener("keydown", onKey, true);
    scrim.removeAttribute("data-item-preview");
    scrim.removeAttribute("data-ui-confirm");
    // The window fades away for a moment: its buttons stop counting now,
    // so one opened straight after is the only one with a close.
    scrim
      .querySelectorAll("[data-ip-close], [data-ip-action], [data-ip-second]")
      .forEach((el) => {
        el.removeAttribute("data-ip-close");
        el.removeAttribute("data-ip-action");
        el.removeAttribute("data-ip-second");
      });
    scrim.style.pointerEvents = "none";
    const modal = scrim.querySelector(".item-preview");
    void Promise.all([
      leave(scrim, { opacity: 0 }),
      modal &&
        leave(modal, { opacity: 0, transform: "translateY(10px) scale(.97)" }),
    ]).then(() => scrim.remove());
    if (current === handle) current = null;
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      finish();
    } else if (
      data.nav &&
      (event.key === "ArrowLeft" || event.key === "ArrowRight")
    ) {
      event.preventDefault();
      event.stopPropagation();
      step(event.key === "ArrowLeft" ? -1 : 1);
    } else if (event.key === "Tab") {
      const stops = Array.from(
        scrim.querySelectorAll<HTMLElement>("button:not([disabled])"),
      );
      const i = stops.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? i - 1 : i + 1;
      event.preventDefault();
      stops[(next + stops.length) % stops.length]?.focus();
    }
  };
  const step = (by: -1 | 1) => {
    if (data.nav) handle.update(data.nav.step(by));
  };
  scrim.addEventListener("click", (event) => {
    const t = event.target as Element;
    const stepper = t.closest<HTMLElement>("[data-ip-step]");
    if (t === scrim || t.closest("[data-ip-close]")) finish();
    else if (stepper) step(stepper.dataset.ipStep === "-1" ? -1 : 1);
    else if (t.closest("[data-ip-second]")) data.second?.run();
    else if (t.closest("[data-ip-action]") && data.action && !busy) {
      const result = data.action.run();
      if (result instanceof Promise) {
        busy = true;
        void result.finally(() => (busy = false));
      }
    }
  });
  const handle = {
    close: finish,
    finish,
    update(next: ItemPreview) {
      if (!open) return;
      const on = document.activeElement;
      const stepFrom =
        on?.closest<HTMLElement>("[data-ip-step]")?.dataset.ipStep;
      const focused = stepFrom
        ? `[data-ip-step="${stepFrom}"]`
        : on?.closest("[data-ip-action]")
          ? "[data-ip-action]"
          : on?.closest("[data-ip-second]")
            ? "[data-ip-second]"
            : on?.closest("[data-ip-close]")
              ? "[data-ip-close]"
              : "";
      data = next;
      const fresh = document.createElement("div");
      fresh.innerHTML = itemPreviewMarkup(next);
      const modal = scrim.querySelector(".item-preview")!;
      const nextModal = fresh.querySelector(".item-preview")!;
      const nextArt = nextModal.querySelector(".ip-art")!;
      // The picture stays (its effect keeps playing); the words change.
      if (nextArt.outerHTML !== shownArt) {
        shownArt = nextArt.outerHTML;
        modal.querySelector(".ip-art")!.replaceWith(nextArt);
      }
      modal
        .querySelector(".ip-body")!
        .replaceWith(nextModal.querySelector(".ip-body")!);
      for (const a of ["style", "data-rarity", "data-variant"]) {
        const v = nextModal.getAttribute(a);
        if (v === null) modal.removeAttribute(a);
        else modal.setAttribute(a, v);
      }
      const again = focused
        ? scrim.querySelector<HTMLButtonElement>(`${focused}:not([disabled])`)
        : null;
      (again ?? scrim.querySelector<HTMLElement>("[data-ip-close]"))?.focus({
        preventScroll: true,
      });
    },
    get isOpen() {
      return open;
    },
  };
  current = handle;
  document.addEventListener("keydown", onKey, true);
  document.body.append(scrim);
  fadeIn([scrim]);
  const modal = scrim.querySelector(".item-preview");
  if (modal)
    enter(modal, { opacity: 0, transform: "translateY(14px) scale(.95)" });
  scrim
    .querySelector<HTMLElement>("[data-ip-action]:not([disabled])")
    ?.focus({ preventScroll: true });
  if (!scrim.contains(document.activeElement))
    scrim
      .querySelector<HTMLElement>("[data-ip-close]")
      ?.focus({ preventScroll: true });
  return handle;
}
