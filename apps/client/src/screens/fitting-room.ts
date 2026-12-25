import { watchRowEdges } from "../new-marks/row-edges";
import { onHidden } from "../app/lifecycle";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  BUNDLE_BY_ID,
  CHAMPION_SKIN_BY_ID,
  SHOP_BUNDLES,
  isSkinBundle,
} from "../../../../packages/shared/src/shop";
import {
  rewardBoss,
  type RaidSlot,
} from "../../../../packages/shared/src/raid";
import { liftedViewBox, stageLift } from "../fighter-art";
import { lowGraphics } from "../graphics-quality";
import { STAGE_FLOOR_Y } from "../ground";
import type { ShopPreviewHandle } from "../shop-preview";
import { itemPicture } from "../shop-ui";
import { askConfirm, openHubPanel, type HubPanel } from "../ui/hub-panel";
import { esc, price, rarityTag, shardPrice } from "../ui/components";
import { parse, patch } from "../ui/patch";
import {
  fitDrop,
  previewViewBox,
  SHOP_PREVIEW,
  stageSideRoom,
  stageSideZoom,
} from "../shop-preview-layout";
import { sceneRoom } from "../skins/collection-fx";
import {
  cartArt,
  cartBill,
  cartLines,
  dropUnownedTryOns,
  fitItem,
  setNote,
  setPreview,
  fitPlace,
  fitTitle,
  fitView,
  fittingRoomMarkup,
  ownedFor,
  owns,
  pendingChanges,
  purchase,
  shardsGuide,
  rarityOf,
  reachedStage,
  stageOutfit,
  wornIn,
  type FitData,
  type FitMode,
  type FitSlot,
  type FitView,
  type ShopSection,
} from "./fitting-room-view";
import type { FitPlace } from "./fit-places";
import {
  PETS,
  PET_PLAN_BY_ID,
  PET_POWERS,
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
  classicPetSkin,
  isPetSpecies,
  type PetPlanId,
  type PetSpecies,
} from "../../../../packages/shared/src/pets";
import {
  petPicture,
  petPlanCheck,
  petFollowsLine,
  petSkinCheck,
  petSkinOf,
  petSpeciesOf,
  petsManageView,
  ownsPetSkin,
} from "./pets-view";
import { createPetFidget } from "./pet-stage-motion";
import { createPetStageRig, type StageEnv } from "./pet-stage-rig";
import { createPetStageStill } from "./pet-stage-still";
import { reducedMotion } from "../reduced-motion";
import { t as tr, translated } from "../i18n";
import { bundleName, petSkinName } from "../cosmetic-names";
import { founderPreview, type FounderPiece } from "../iap/founder-preview";
import {
  buyFounder,
  founderState,
  loadFounder,
  onFounderChange,
  restoreFounder,
  watchFounderPrice,
  type FounderDeps,
} from "../iap/founder-purchase";
import { openItemPreview } from "../item-preview";
import "./fitting-room.css";

/**
 * The last closed Shop, for the next open: its live fighter, asleep, and
 * the screen itself, built (ui/hub-panel.ts park). Booting the fighter (a
 * renderer, its textures decoded again) on every open was 26 canvases and a
 * third of a second on a 4× slowed CPU (Nov 2026); building the screen's
 * 1,500 elements again and taking the fighter back into it was most of
 * what was left: 530-580 ms frames at 4× here, 0-300 ms kept (issue #244).
 * The next Shop takes them over: the screen is patched to its own markup
 * while still hidden, and the fighter stays on its stage unless that
 * changed. Dropped
 * after PARKED_MS, when a battle starts, or when the app goes to the
 * background, so it never holds memory for long.
 */
interface Parked {
  preview?: ShopPreviewHandle;
  /** The parked screen's host, its markup and the stage holding the canvas. */
  wrap?: HTMLElement;
  template?: HTMLElement;
  previewHost?: Element | null;
  timer: number;
  watch: MutationObserver;
}
let parked: Parked | undefined;
export const PARKED_MS = 60_000;
/**
 * Shops open now. One closed and opened again before it had finished
 * leaving gets a new screen; the old one must not then be parked as well
 * (two Shops in the page, one hidden, until the next close).
 */
let openShops = 0;
/**
 * Fitting rooms open over the Plaza: while any is, body has
 * `plaza-shop-open`, and the toast moves up onto the header row, off the
 * panel's words, as it does over a Lobby screen (plaza.css). Counted, so a
 * Shop still leaving doesn't take the class from the one that replaced it.
 */
let plazaShops = 0;
const syncPlazaShop = () =>
  document.body.classList.toggle("plaza-shop-open", plazaShops > 0);
/** Drop what a parked Shop holds (its renderer, its screen). */
const drop = (p: Omit<Parked, "timer" | "watch"> | undefined) => {
  p?.preview?.();
  p?.wrap?.remove();
};
function park(keep: Omit<Parked, "timer" | "watch">) {
  drop(unpark());
  keep.preview?.suspend(true);
  const watch = new MutationObserver(() => {
    if (document.body.classList.contains("battle-active")) drop(unpark());
  });
  watch.observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });
  parked = {
    ...keep,
    timer: window.setTimeout(() => drop(unpark()), PARKED_MS),
    watch,
  };
}
/** Take what the last Shop left (its fighter still asleep), if anything. */
function unpark(): Omit<Parked, "timer" | "watch"> | undefined {
  if (!parked) return undefined;
  clearTimeout(parked.timer);
  parked.watch.disconnect();
  const { timer: _timer, watch: _watch, ...kept } = parked;
  parked = undefined;
  return kept;
}
if (typeof document !== "undefined") onHidden(() => drop(unpark()));

/**
 * The fitting room's behaviour (UI remodel step 2). Markup comes from
 * fitting-room-view.ts. The screen opens inside the Lobby (openHubPanel),
 * keeps one live fighter renderer on its stage (a still one on Low
 * graphics), and only ever sends the existing calls: /api/shop/buy after
 * askConfirm(), /api/shop/equip for fighter skins and /api/raids/equip for
 * the shared looks. What the server answers is what the screen shows.
 */
export interface FittingRoomHooks {
  /** The player's current state (economy, raid progress, equipped looks). */
  data(): Omit<FitData, "low" | "seenDay">;
  /** The player looked at these (tapped, or put on): their NEW marks go.
   * `sure`: theirs, even if not known to be new yet (just bought). */
  looked?(ids: string[], sure?: boolean): void;
  buy(id: string): Promise<void>;
  equipSkin(
    champion: CharacterId,
    skin: string | null,
    stage?: number,
  ): Promise<void>;
  equipLook(slot: RaidSlot, item: string | null): Promise<void>;
  /**
   * A pet call (/api/pets/<action>): wake a pet's free day, rent a plan,
   * buy a skin, or choose the pet that follows you. The answer is the new
   * pet state, which data() then shows.
   */
  pets(
    action: "try" | "rent" | "skin" | "choose",
    body: Record<string, string | null>,
  ): Promise<void>;
  /** Make this fighter your Lobby fighter (it collects its Void Shards). */
  playAs(champion: CharacterId): void;
  /** Open daily missions (they pay coins). */
  missions(): void;
  /** Load the player's state again. */
  retry(): void;
  /** A toast; `kind` colours it (main.ts toast: "ok" done, "error" failed). */
  notify(message: string, kind?: "ok" | "warn" | "error"): void;
  /** The Founder pack's purchases (iap/founder-purchase.ts); none in tests. */
  founder?: FounderDeps;
  onClose?(): void;
}
/** Where the Wardrobe opens: on an item you own (`"original"`: the
 * fighter's own look), for that fighter. */
export interface FitFocus {
  item?: string;
  champion?: CharacterId;
}
export interface FittingRoomOptions {
  section?: ShopSection;
  /** The Wardrobe on this item (mode "wardrobe"). */
  focus?: FitFocus;
  champion: CharacterId;
  /**
   * Where it opens: the Plaza's layer while you are on it (the header's
   * coins open the Shop over the Plaza, owner 2 Dec). None: the Lobby.
   */
  host?: HTMLElement;
}
export interface FittingRoom {
  /** Switch to the Shop or the Wardrobe (the stage and try-ons stay);
   * `focus`: the Wardrobe on that item. */
  show(mode: FitMode, section?: ShopSection, focus?: FitFocus): void;
  /** Re-render from fresh data (keeps the canvas, pictures, focus, scroll). */
  refresh(): void;
  close(): void;
  readonly isOpen: boolean;
  readonly view: FitView;
}

const SEEN_KEY = "ea-shop-seen-day";
const seenDay = () => {
  try {
    return localStorage.getItem(SEEN_KEY) ?? undefined;
  } catch {
    return undefined;
  }
};
/** Attributes that say which control had focus, to find it again after a refresh. */
const FOCUS_KEYS = [
  "data-ui-item",
  "data-ui-section",
  "data-ui-mode",
  "data-fit-place",
  "data-ui-own",
  "data-ui-rarity",
  "data-fit-slot",
  "data-fit-fighter",
  "data-fit-collection",
  "data-fit-awaken",
  "data-fit-stars",
  "data-fit-play",
  "data-fit-more",
  "data-fit-buy",
  "data-fit-save",
  "data-fit-sort",
  "data-fit-revert",
  "data-fit-shards-help",
  "data-pet-species",
  "data-pet-skin",
  "data-pet-try",
  "data-pet-rent",
  "data-pet-buy",
  "data-pet-wear",
  "data-pet-hide",
  "data-fit-pets",
  "data-fit-cart",
  "data-fit-cart-back",
  "data-fit-uncart",
  "data-fit-buy-all",
  "data-fit-to-wardrobe",
];

export function openFittingRoom(
  mode: FitMode,
  hooks: FittingRoomHooks,
  options: FittingRoomOptions,
): FittingRoom {
  const view = fitView(mode, options.champion, {
    section: options.section ?? "today",
  });
  // Over the Plaza no rail stands beside it: its own Shop | Wardrobe tabs.
  view.places = !!options.host;
  const low = lowGraphics();
  let seen = seenDay();
  // A phone held sideways gets the one-fighter Mythic Hall; turning a
  // tablet or resizing a window across the line redraws it.
  const compactQuery = matchMedia("(max-height: 500px)");
  /** What was new at any moment since the screen opened (NewMarks.led). */
  const led = new Set<string>();
  const rowEdges = watchRowEdges();
  const data = (): FitData => ({
    ...withLed(hooks.data()),
    low,
    seenDay: seen,
    compact: compactQuery.matches,
  });
  function withLed(d: ReturnType<FittingRoomHooks["data"]>) {
    for (const id of d.fresh ?? []) led.add(id);
    return { ...d, led };
  }
  /** The player tapped this item to look at it: its NEW mark goes, if it is
   * theirs (a tap on something in the Shop they don't own is no such look). */
  const looked = (id: string) => {
    const d = data();
    const species = PET_SKIN_BY_ID[id]?.species;
    const theirs = species
      ? !!d.pets?.pets[species]?.adopted && ownsPetSkin(id, d)
      : owns(id, d);
    if (theirs) hooks.looked?.([id]);
  };
  const onCompact = () => render();
  // The Founder pack's card redraws as its purchase moves on; its state is
  // asked for again each time the Shop opens, and its price while it is
  // open and the store hasn't given one.
  const stopFounderRedraw = onFounderChange(() => {
    if (!closed) render();
  });
  const stopFounderPrice = hooks.founder ? watchFounderPrice() : undefined;
  const stopFounder = () => {
    stopFounderRedraw();
    stopFounderPrice?.();
  };
  if (hooks.founder) void loadFounder(hooks.founder);
  let template: HTMLElement;
  let panel: HubPanel;
  let closed = false;
  let busy = false;
  let preview: ShopPreviewHandle | undefined;
  let importing = false;
  let previewHost: Element | null = null;

  const root = () => panel.root;
  const q = <T extends HTMLElement>(s: string) => root().querySelector<T>(s);
  const stageEl = () => q<HTMLElement>("[data-fit-region=stage]")!;
  const body = () => q<HTMLElement>("[data-fit-region=body]");

  /* ------------------------------------------------------------ render */
  const markSeen = () => {
    const day = data().economy?.picks.day;
    if (view.mode !== "shop" || view.section !== "today" || !day) return;
    if (seen === day) return;
    seen = day;
    try {
      localStorage.setItem(SEEN_KEY, day);
    } catch {
      /* The NEW tag simply stays. */
    }
  };
  const focusKey = () => {
    const el = document.activeElement;
    if (!el || !root().contains(el)) return "";
    const target = el.closest(FOCUS_KEYS.map((k) => `[${k}]`).join(","));
    if (!target) return "";
    const key = FOCUS_KEYS.find((k) => target.hasAttribute(k))!;
    return `[${key}="${CSS.escape(target.getAttribute(key)!)}"]`;
  };
  /** The rail's button for where you are is lit: the Shop, or the
   * Wardrobe on either of its tabs (one screen, switched in place). */
  const syncRail = () => {
    const here = closed ? null : fitPlace(view.mode);
    for (const place of ["shop", "wardrobe"] as const) {
      const b = document.querySelector<HTMLElement>(
        `.lobby-rail [data-lobby-action="${place}"]`,
      );
      if (place === here) b?.setAttribute("aria-current", "page");
      else b?.removeAttribute("aria-current");
    }
  };
  function render(resetScroll = false) {
    if (closed) return;
    const key = focusKey();
    const html = fittingRoomMarkup(view, data());
    const next = parse(html);
    keepFrame(template, next);
    patch(root(), template, next);
    template = next;
    root().setAttribute("aria-label", fitTitle(view.mode));
    if (resetScroll) body()?.scrollTo({ top: 0 });
    // Lost, or on a control that just became disabled (the browser blurs
    // it a moment later).
    const active = document.activeElement as HTMLButtonElement | null;
    if (key && (!root().contains(active) || active?.disabled)) {
      // The same control if it is still usable, else the next action, else
      // the screen itself: focus never falls out to the page.
      const same = q<HTMLButtonElement>(key);
      const target =
        same && !same.disabled
          ? same
          : (q<HTMLElement>(".ui-panel-foot .ui-btn:not([disabled])") ??
            root());
      target.focus({ preventScroll: true });
    }
    afterRender();
  }
  /**
   * Another star level (or tier) on the same frame: update the frame in
   * place, so the portrait under it doesn't flicker and its effects stay.
   * The kept host is copied into the old markup, so patch() leaves it be.
   */
  function keepFrame(
    prev: HTMLElement,
    next: HTMLElement,
    within: HTMLElement = root(),
  ) {
    const sel = ".fit-frame-stage";
    const live = within.querySelector<HTMLElement>(sel);
    const old = prev.querySelector<HTMLElement>(sel);
    const now = next.querySelector<HTMLElement>(sel);
    if (!live || !old || !now) return;
    const disc = (e: Element) => e.querySelector(".portrait-disc");
    if (
      old.dataset.previewItem !== now.dataset.previewItem ||
      old.dataset.previewChampion !== now.dataset.previewChampion ||
      !disc(old)?.isEqualNode(disc(now))
    )
      return;
    const frame = live.querySelector<HTMLElement>(".portrait-frame");
    const nextFrame = now.querySelector<HTMLElement>(".portrait-frame");
    if (!frame || !nextFrame) return;
    for (const name of ["data-tier", "aria-label"])
      live.setAttribute(name, now.getAttribute(name) ?? "");
    for (const name of [
      "class",
      "data-cosmetic",
      "data-portrait-frame",
      "data-frame-stars",
    ])
      if (frame.getAttribute(name) !== nextFrame.getAttribute(name))
        frame.setAttribute(name, nextFrame.getAttribute(name) ?? "");
    frame.dataset.tier = now.dataset.tier;
    old.replaceWith(now.cloneNode(true));
  }
  /**
   * Frame the stage light (and the still fighter) on the stage's real size,
   * as the live rig frames its camera (shop-preview.ts resizeStage): the
   * markup can only carry the default size, and the light, unlike the still
   * fighter, stays in view over the rig.
   */
  function frameStage() {
    const host = stageEl()?.querySelector<HTMLElement>(
      ".shop-live-stage:not(.is-frame)",
    );
    if (!host) return;
    const { width, height } = host.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;
    // A phone's band for Entrance and Victory (--fit-drop), as the rig reads it.
    const band = fitDrop(host);
    const action = host.dataset.previewAction ?? "idle";
    // A drawn scene as wide as the stage zooms the camera out (the rig's
    // own camera: shop-preview.ts sideZoom).
    let look: { entrance?: string; victory?: string };
    try {
      look = JSON.parse(
        decodeURIComponent(host.dataset.previewLook ?? "%7B%7D"),
      );
    } catch {
      look = {};
    }
    const scene = sceneRoom(action, look);
    const box = previewViewBox(
      action,
      Math.max(1, Math.round((SHOP_PREVIEW.width * height) / width)),
      (band * SHOP_PREVIEW.width) / width,
      stageSideZoom(
        stageSideRoom(host, host.closest(".fit-stage")),
        scene.half,
      ),
      scene.top,
    );
    host.querySelector(":scope > .stage-light")?.setAttribute("viewBox", box);
    // The still fighter is raised onto the light's floor, as the rig is.
    const lift = stageLift(
      host.dataset.previewChampion as CharacterId,
      STAGE_FLOOR_Y,
    );
    host
      .querySelectorAll(".shop-preview-fallback > svg")
      .forEach((svg) => svg.setAttribute("viewBox", liftedViewBox(box, lift)));
  }
  const stageSize = new ResizeObserver(() => frameStage());
  // The Pets tab's pet fidgets now and then (pet-stage-motion.ts).
  const fidget = createPetFidget({
    pet: () =>
      closed
        ? null
        : (root()?.querySelector<SVGSVGElement>(
            ".pet-stage-show .pet-art.is-live",
          ) ?? null),
    still: () => document.hidden || reducedMotion() || low,
    setTimeout: (run, ms) => window.setTimeout(run, ms),
    clearTimeout: (handle) => window.clearTimeout(handle as number),
    frame: (run) => requestAnimationFrame(() => run()),
  });
  // ...and moves part by part, as in the Plaza (pet-stage-rig.ts); where
  // nothing moves, a Mythical shows its aura still (pet-stage-still.ts).
  const petStage: StageEnv = {
    pet: () =>
      closed
        ? null
        : (root()?.querySelector<SVGSVGElement>(
            ".pet-stage-show .pet-art.is-live",
          ) ?? null),
    still: () => reducedMotion() || low,
  };
  const petRig = createPetStageRig(petStage);
  const petStill = createPetStageStill(petStage);
  function afterRender() {
    fidget.sync();
    petRig.sync();
    petStill.sync();
    rowEdges.sync(root());
    markSeen();
    syncRail();
    frameStage();
    const stage = stageEl();
    const host = stage.querySelector(".shop-live-stage");
    if (low) return;
    // The Pets tab's stage has no fighter: the live one sleeps until
    // another tab brings it back (update() then finds its new host).
    if (!host) {
      preview?.suspend(true);
      previewHost = null;
      return;
    }
    preview?.suspend(false);
    if (preview) {
      if (host !== previewHost) {
        preview.update(stage);
        previewHost = host;
      }
    } else if (!importing) {
      importing = true;
      void import("../shop-preview")
        .then(({ mountShopPreview }) => {
          if (closed) return;
          preview = mountShopPreview(stageEl());
          previewHost = stageEl().querySelector(".shop-live-stage");
        })
        .catch(() => {
          // The still fighter stays: the screen works without the live rig.
        });
    }
  }
  const say = (message: string, failed = false) => {
    const box = q<HTMLElement>(".fit-status");
    if (box) {
      box.textContent = message;
      box.setAttribute("role", failed ? "alert" : "status");
    }
    hooks.notify(message, failed ? "error" : "ok");
  };
  /** Run a server call; the screen re-renders from what the server answered. */
  const work = async (
    button: HTMLElement | null,
    job: () => Promise<string>,
  ) => {
    if (busy) return;
    busy = true;
    root().setAttribute("aria-busy", "true");
    button?.setAttribute("aria-busy", "true");
    try {
      const message = await job();
      if (closed) return;
      render();
      if (message) say(message);
    } catch (error) {
      if (closed) return;
      render();
      say(
        error instanceof Error ? error.message : tr("fighters.toast.failed"),
        true,
      );
    } finally {
      busy = false;
      if (!closed) {
        root().removeAttribute("aria-busy");
        button?.removeAttribute("aria-busy");
      }
    }
  };

  /* ---------------------------------------------------------- try-on */
  const setChampion = (c: CharacterId) => {
    if (c === view.champion) return;
    view.champion = c;
    delete view.tryOn.champion;
    view.stage = undefined;
    const sel = view.selected ? CHAMPION_SKIN_BY_ID[view.selected] : undefined;
    if (sel && sel.champion !== c) view.selected = null;
  };
  const tryOn = (id: string) => {
    if (id === "original") {
      view.tryOn.champion = null;
      view.stage = undefined;
      view.selected = null;
      view.action = "idle";
      return;
    }
    if (id === "none") {
      view.tryOn[view.slot] = null;
      if (view.selected && fitItem(view.selected)?.slot === view.slot)
        view.selected = null;
      view.action = "idle";
      return;
    }
    const set = BUNDLE_BY_ID[id];
    if (set) {
      // A Look set dresses every slot; a skin set shows this fighter's skin.
      for (const piece of setPreview(id, view.champion)) {
        const item = fitItem(piece);
        if (item) view.tryOn[item.slot] = piece;
      }
      view.selected = id;
      view.action = "idle";
      return;
    }
    const item = fitItem(id);
    if (!item) return;
    const skin = CHAMPION_SKIN_BY_ID[id];
    if (skin) setChampion(skin.champion);
    if (item.slot === "champion" && view.tryOn.champion !== id)
      view.stage = undefined;
    if (view.selected !== id) view.frameStars = undefined;
    view.tryOn[item.slot] = id;
    view.selected = id;
    view.action =
      item.slot === "entrance" || item.slot === "victory" ? item.slot : "idle";
  };
  /** The Frame slot shows a frame on the stage: the one worn, else a boss frame. */
  const pickFrame = () => {
    const d = data();
    if (!d.economy) return;
    if (view.selected && fitItem(view.selected)?.slot === "frame") return;
    const frames = ownedFor("frame", view.champion, d.economy, d.progress);
    const shown =
      "frame" in view.tryOn ? view.tryOn.frame : wornIn("frame", view, d);
    view.selected =
      frames.find((i) => i.id === shown)?.id ??
      frames.find((i) => rewardBoss(i.id))?.id ??
      frames[0]?.id ??
      null;
    view.frameStars = undefined;
  };
  const setSlot = (slot: FitSlot) => {
    view.slot = slot;
    if (slot === "frame") pickFrame();
    else if (view.selected && fitItem(view.selected)?.slot === "frame")
      view.selected = null;
  };
  const setMode = (mode: FitMode) => {
    if (mode === view.mode) return;
    view.mode = mode;
    view.cart = false;
    // My Pets shows a pet you have, in a skin you own: a Shop pick of
    // another gives way (pets-view.ts petsManageView).
    if (mode === "pets") Object.assign(view, petsManageView(view, data()));
    if (mode !== "wardrobe") return;
    // A Shop skin of another fighter brought that fighter on: your own
    // fighter comes back with your look.
    if (dropUnownedTryOns(view, data())) {
      setChampion(options.champion);
      view.fighter = options.champion;
    }
    if (view.slot === "frame") pickFrame();
  };
  /**
   * The Wardrobe on an item you own (owner, 16 Dec: the Shop only sells,
   * and its owned items lead here): that fighter, the item's tab, and the
   * item picked and on, as a tap on its tile there does.
   */
  const focusWardrobe = (focus: FitFocus) => {
    setMode("wardrobe");
    const skin = focus.item ? CHAMPION_SKIN_BY_ID[focus.item] : undefined;
    const fighter = skin?.champion ?? focus.champion;
    if (fighter) {
      setChampion(fighter);
      view.fighter = fighter;
    }
    if (!focus.item) return;
    const slot =
      focus.item === "original" ? "champion" : fitItem(focus.item)?.slot;
    if (!slot) return;
    setSlot(slot);
    tryOn(focus.item);
    looked(focus.item);
  };

  /* -------------------------------------------------------- spending */
  const buy = async (button: HTMLElement, id: string) => {
    const e = data().economy;
    const p = e ? purchase(id, e) : null;
    if (!e || !p || p.locked || p.short) return;
    const set = BUNDLE_BY_ID[id];
    const item = fitItem(id);
    const skin = CHAMPION_SKIN_BY_ID[id];
    const art = set
      ? `<span class="fit-confirm-set">${setPreview(id, view.champion)
          .map((i) => itemPicture(i, `fit-confirm-${i}`))
          .join("")}</span>`
      : itemPicture(id, `fit-confirm-${id}`);
    const answer = askConfirm({
      kicker: p.shards
        ? tr("fighters.confirm.unlock")
        : tr("fighters.confirm.purchase"),
      title: set ? bundleName(set) : (item?.name ?? id),
      sub: set
        ? `<span class="ui-note">${setNote(id)}</span>`
        : `${rarityTag(rarityOf(id))}<span class="ui-note">${item?.source ?? ""}</span>`,
      art,
      // A Mythical spends its fighter's Void Shards, not coins.
      lines: p.shards
        ? [
            [tr("fighters.confirm.shards"), shardPrice(p.shards.need)],
            [
              skin
                ? tr("fighters.confirm.shardsOf", {
                    name: CHARACTERS[skin.champion].name,
                  })
                : tr("fighters.confirm.yourShards"),
              p.unlimited
                ? tr("fighters.confirm.unlimited")
                : shardPrice(p.shards.have),
            ],
          ]
        : [
            [tr("fighters.confirm.price"), price(p.price, p.was)],
            [
              tr("fighters.confirm.coins"),
              p.unlimited ? tr("fighters.confirm.unlimited") : price(p.balance),
            ],
          ],
      total: p.shards
        ? [
            tr("fighters.confirm.after"),
            p.unlimited
              ? tr("fighters.confirm.unlimited")
              : shardPrice(p.shards.have - p.shards.need),
          ]
        : [
            tr("fighters.confirm.after"),
            p.unlimited ? tr("fighters.confirm.unlimited") : price(p.after),
          ],
      extra: set
        ? `<p class="ui-note">${tr(isSkinBundle(id) ? "fighters.confirm.setSkins" : "fighters.confirm.setPieces")}</p>`
        : `<label class="fit-wear"><input type="checkbox" data-fit-wear checked> ${tr("fighters.confirm.wear")}</label>${p.unlimited ? `<p class="ui-note">${tr("fighters.confirm.testing")}</p>` : ""}`,
      confirm: p.shards ? tr("fighters.unlock") : tr("fighters.buy"),
      confirmAfter: p.shards ? shardPrice(p.shards.need) : price(p.price),
    });
    // The confirmation is on the page now; note the "Equip it now" box.
    const box = document.querySelector<HTMLInputElement>(
      "[data-ui-confirm] [data-fit-wear]",
    );
    let wear = !!box?.checked;
    box?.addEventListener("change", () => (wear = box.checked));
    if (!(await answer) || closed) return;
    await work(button, async () => {
      await hooks.buy(id);
      const name = set
        ? bundleName(set)
        : (item?.name ?? tr("fighters.toast.it"));
      if (!set && item && wear) {
        try {
          await equip(id);
        } catch (error) {
          throw new Error(
            tr("fighters.toast.wornFail", {
              name,
              why:
                error instanceof Error
                  ? error.message
                  : tr("fighters.toast.tryEquip"),
            }),
          );
        }
        return tr("fighters.toast.wearing", { name });
      }
      return set
        ? tr("fighters.toast.setYours", { name })
        : tr("fighters.toast.yours", { name });
    });
  };
  /**
   * The cart's Buy all: one confirmation for the bill, then each line
   * bought in turn with the same call as Buy (the server prices and checks
   * every one; its answers are what shows). One that fails stops the rest,
   * and the message says what is yours already. "Wear this look" then
   * saves the stage's outfit, as the Wardrobe's Equip does.
   */
  const buyAll = async (button: HTMLElement) => {
    const d = data();
    const bill = cartBill(view, d);
    if (!d.economy || !bill.lines.length || bill.short) return;
    const name = (id: string) =>
      fitItem(id)?.name ??
      (BUNDLE_BY_ID[id] ? bundleName(BUNDLE_BY_ID[id]) : id);
    const count = bill.lines.length;
    const answer = askConfirm({
      kicker: tr("fighters.confirm.purchase"),
      title: tr(
        count === 1
          ? "fighters.cart.heading.one"
          : "fighters.cart.heading.other",
        { n: count },
      ),
      sub: `<span class="ui-note">${bill.lines.map((l) => esc(name(l.id))).join(" · ")}</span>`,
      // Each in a square of its own (the cart's picture box): the
      // pictures differ in size and shape, and a grid of them as they are
      // ran out of the dialog on a phone.
      art: `<span class="fit-confirm-set is-cart">${bill.lines
        .map((l) => cartArt(l.id, view, d))
        .join("")}</span>`,
      lines: [
        [tr("fighters.confirm.price"), price(bill.total, bill.was)],
        [
          tr("fighters.confirm.coins"),
          bill.unlimited
            ? tr("fighters.confirm.unlimited")
            : price(bill.balance),
        ],
      ],
      total: [
        tr("fighters.confirm.after"),
        bill.unlimited ? tr("fighters.confirm.unlimited") : price(bill.after),
      ],
      extra: `<label class="fit-wear"><input type="checkbox" data-fit-wear checked> ${tr("fighters.confirm.wearLook")}</label>${bill.unlimited ? `<p class="ui-note">${tr("fighters.confirm.testing")}</p>` : ""}`,
      // "Buy", as one item's: the title says it is the cart, and the
      // dialog's two buttons keep one width.
      confirm: tr("fighters.buy"),
      confirmAfter: price(bill.total),
    });
    const box = document.querySelector<HTMLInputElement>(
      "[data-ui-confirm] [data-fit-wear]",
    );
    let wear = !!box?.checked;
    box?.addEventListener("change", () => (wear = box.checked));
    if (!(await answer) || closed) return;
    const ids = bill.lines.map((l) => l.id);
    await work(button, async () => {
      const bought: string[] = [];
      const list = (names: string[]) =>
        names.length > 1
          ? tr("fighters.toast.and", {
              list: names.slice(0, -1).join(", "),
              last: names[names.length - 1],
            })
          : names[0];
      for (const id of ids) {
        // Yours meanwhile (another device): nothing to pay.
        const e = data().economy;
        if (e && !purchase(id, e)) continue;
        try {
          await hooks.buy(id);
          bought.push(name(id));
        } catch (error) {
          const why =
            error instanceof Error
              ? error.message
              : tr("fighters.toast.moment");
          throw new Error(
            bought.length
              ? tr(
                  bought.length === 1
                    ? "fighters.toast.partial.one"
                    : "fighters.toast.partial.other",
                  { list: list(bought), name: name(id), why },
                )
              : why,
          );
        }
      }
      view.cart = false;
      const one = bought.length === 1 ? bought[0] : null;
      if (!wear)
        return one
          ? tr("fighters.toast.yours", { name: one })
          : tr("fighters.toast.allYours");
      try {
        await save();
      } catch (error) {
        const why =
          error instanceof Error
            ? error.message
            : tr("fighters.toast.tryWardrobe");
        throw new Error(
          one
            ? tr("fighters.toast.lookFail", { name: one, why })
            : tr("fighters.toast.lookFailAll", { why }),
        );
      }
      return one
        ? tr("fighters.toast.wearingLook", { name: one })
        : tr("fighters.toast.wearingLookAll");
    });
  };
  /** Take a cart line off the stage (and so out of the cart). */
  const uncart = (id: string) => {
    const line = cartLines(view, data()).find((l) => l.id === id);
    if (!line) return;
    for (const slot of line.slots) {
      delete view.tryOn[slot];
      if (slot === "champion") view.stage = undefined;
    }
    // What the bar and the stage were about went with it (a frame shown
    // large on the stage included).
    const sel = view.selected ? fitItem(view.selected) : undefined;
    if (view.selected === id || (sel && line.slots.includes(sel.slot)))
      view.selected = null;
    view.action = "idle";
    // The last line gone: back to the catalogue.
    if (!cartLines(view, data()).length) view.cart = false;
  };
  /** Wear one owned item now (the Shop's Equip). */
  const equip = async (id: string) => {
    const item = fitItem(id);
    if (!item) return;
    const skin = CHAMPION_SKIN_BY_ID[id];
    if (skin) {
      const stage =
        view.tryOn.champion === id && view.stage
          ? Math.min(view.stage, reachedStage(id, data().economy))
          : reachedStage(id, data().economy);
      await hooks.equipSkin(skin.champion, id, stage);
      if (skin.champion === view.champion) {
        delete view.tryOn.champion;
        view.stage = undefined;
      }
    } else {
      await hooks.equipLook(item.slot as RaidSlot, id);
      delete view.tryOn[item.slot];
    }
    hooks.looked?.([id], true);
  };
  /** The Wardrobe's Equip: save every pending change, one call each. */
  const save = async () => {
    const changes = pendingChanges(view, data());
    let saved = 0;
    for (const c of changes) {
      if (c.slot === "champion")
        await hooks.equipSkin(view.champion, c.to, c.to ? c.stage : undefined);
      else await hooks.equipLook(c.slot, c.to);
      if (c.to) hooks.looked?.([c.to], true);
      delete view.tryOn[c.slot];
      if (c.slot === "champion") view.stage = undefined;
      saved++;
    }
    // A previewed star level is never saved; show the frame as it is.
    view.frameStars = undefined;
    view.selected = view.slot === "frame" ? view.selected : null;
    return tr(
      saved === 1 ? "fighters.toast.saved.one" : "fighters.toast.saved.other",
      { fighter: CHARACTERS[view.champion].name, n: saved },
    );
  };

  /* ------------------------------------------------------------- pets */
  /** The Pets tab's buttons; true if it was one of them. */
  const petClick = (t: HTMLElement) => {
    const d = t.dataset;
    if (d.petSpecies && isPetSpecies(d.petSpecies)) {
      view.petSpecies = d.petSpecies;
      view.petSkin = undefined;
      looked(classicPetSkin(d.petSpecies));
    } else if (d.petSkin && PET_SKIN_BY_ID[d.petSkin]) {
      view.petSkin = d.petSkin;
      view.petSpecies = PET_SKIN_BY_ID[d.petSkin].species;
      looked(d.petSkin);
    } else if (d.petTry && isPetSpecies(d.petTry)) {
      const species = d.petTry;
      void work(t, async () => {
        await hooks.pets("try", { species });
        return tr("fighters.pet.trial", { pet: PETS[species].name });
      });
      return true;
    } else if (d.petRent && d.petRent in PET_PLAN_BY_ID) {
      void rent(t, petSpeciesOf(view, data()), d.petRent as PetPlanId);
      return true;
    } else if (d.petBuy && PET_SKIN_BY_ID[d.petBuy]) {
      void buyPetSkin(t, d.petBuy);
      return true;
    } else if (d.petWear && PET_SKIN_BY_ID[d.petWear]) {
      const skin = PET_SKIN_BY_ID[d.petWear];
      void work(t, async () => {
        await hooks.pets("choose", { species: skin.species, skin: skin.id });
        hooks.looked?.([skin.id, classicPetSkin(skin.species)], true);
        return petFollowsLine(skin);
      });
      return true;
    } else if (d.petHide !== undefined) {
      void work(t, async () => {
        await hooks.pets("choose", { species: null, skin: null });
        return tr("fighters.pet.home");
      });
      return true;
    } else return false;
    render();
    return true;
  };
  const rent = async (t: HTMLElement, species: PetSpecies, plan: PetPlanId) => {
    const c = petPlanCheck(plan, species, data());
    if (c.tooLong) return;
    const info = PETS[species];
    const power = {
      name: translated(
        `progress.pets.power.${info.power}`,
        PET_POWERS[info.power].name,
      ),
      text: translated(
        `progress.pets.power.${info.power}.text`,
        PET_POWERS[info.power].text,
      ),
    };
    if (c.short) {
      hooks.notify(
        tr("fighters.pet.needCoins", { n: c.short.toLocaleString("en-US") }),
        "warn",
      );
      return;
    }
    const yes = await askConfirm({
      kicker: tr("fighters.pet.wake"),
      title: `${info.name} · ${power.name}`,
      sub: `<span class="ui-note">${power.text}</span>`,
      art: petPicture(petSkinOf(view, data()), "confirm"),
      lines: [
        [
          tr("fighters.pet.plan"),
          c.days === 1
            ? tr("fighters.pet.day")
            : tr("fighters.pet.days", { n: c.days }),
        ],
        [tr("fighters.confirm.price"), price(c.price)],
        [
          tr("fighters.confirm.coins"),
          c.unlimited ? tr("fighters.confirm.unlimited") : price(c.balance),
        ],
      ],
      total: [
        tr("fighters.confirm.after"),
        c.unlimited ? tr("fighters.confirm.unlimited") : price(c.after),
      ],
      extra: `<p class="ui-note">${tr("fighters.pet.note")}</p>`,
      confirm: tr("fighters.buy"),
      confirmIcon: "coin",
      confirmAfter: price(c.price),
    });
    if (!yes || closed) return;
    await work(t, async () => {
      await hooks.pets("rent", { species, plan });
      return c.days === 1
        ? tr("fighters.pet.awakeDay", { pet: info.name, power: power.name })
        : tr("fighters.pet.awakeDays", {
            pet: info.name,
            power: power.name,
            n: c.days,
          });
    });
  };
  const buyPetSkin = async (t: HTMLElement, id: string) => {
    const skin = PET_SKIN_BY_ID[id];
    const c = petSkinCheck(id, data());
    if (c.short) return;
    const answer = askConfirm({
      kicker: tr("fighters.confirm.purchase"),
      title: petSkinName(skin),
      sub: `${rarityTag(skin.rarity)}<span class="ui-note">${tr("fighters.item.skinOf", { name: PETS[skin.species].name })}</span>`,
      art: petPicture(skin, "confirm"),
      lines: [
        [tr("fighters.confirm.price"), price(c.price)],
        [
          tr("fighters.confirm.coins"),
          c.unlimited ? tr("fighters.confirm.unlimited") : price(c.balance),
        ],
      ],
      total: [
        tr("fighters.confirm.after"),
        c.unlimited ? tr("fighters.confirm.unlimited") : price(c.after),
      ],
      extra: `<label class="fit-wear"><input type="checkbox" data-fit-wear checked> ${tr("fighters.pet.takeAlong")}</label>`,
      confirm: tr("fighters.buy"),
      confirmAfter: price(c.price),
    });
    const box = document.querySelector<HTMLInputElement>(
      "[data-ui-confirm] [data-fit-wear]",
    );
    let wear = !!box?.checked;
    box?.addEventListener("change", () => (wear = box.checked));
    if (!(await answer) || closed) return;
    await work(t, async () => {
      await hooks.pets("skin", { skin: id });
      const adopted = data().pets?.pets[skin.species].adopted;
      if (wear && adopted) {
        try {
          await hooks.pets("choose", { species: skin.species, skin: id });
        } catch (error) {
          throw new Error(
            tr("fighters.toast.wornFail", {
              name: petSkinName(skin),
              why:
                error instanceof Error
                  ? error.message
                  : tr("fighters.toast.tryAgain"),
            }),
          );
        }
        return tr("fighters.pet.wears", {
          skin: petSkinName(skin),
          pet: PETS[skin.species].name,
        });
      }
      return adopted
        ? tr("fighters.toast.yours", { name: petSkinName(skin) })
        : tr("fighters.pet.wakeToTake", {
            skin: petSkinName(skin),
            pet: PETS[skin.species].name,
          });
    });
  };

  /** Wear an item you own, with a toast that says on whom. */
  const equipNow = (button: HTMLElement | null, id: string) =>
    work(button, async () => {
      await equip(id);
      const name = fitItem(id)?.name ?? tr("fighters.toast.it");
      const skin = CHAMPION_SKIN_BY_ID[id];
      return skin
        ? tr("fighters.toast.equippedOn", {
            name,
            fighter: CHARACTERS[skin.champion].name,
          })
        : tr("fighters.toast.equippedAll", { name });
    });

  /* ----------------------------------------------------------- input */
  const onClick = (event: MouseEvent) => {
    const t = (event.target as Element).closest<HTMLElement>(
      "button, [data-ui-item]",
    );
    if (!t || !root().contains(t) || (t as HTMLButtonElement).disabled) return;
    const d = t.dataset;
    if (busy && !d.uiSection && !d.uiMode && !d.fitPlace) return;
    let scroll = false;
    if (petClick(t)) return;
    if (d.fitPlace) {
      // The place you are in (the Wardrobe on My Pets too) stays as it is.
      if (d.fitPlace === fitPlace(view.mode)) return;
      setMode(d.fitPlace as FitPlace);
      scroll = true;
    } else if (d.uiMode) {
      setMode(d.uiMode as FitMode);
      scroll = true;
    } else if (d.uiSection) {
      view.section = d.uiSection as ShopSection;
      view.cart = false;
      scroll = true;
    } else if (d.fitCart !== undefined) {
      view.cart = !view.cart;
      scroll = true;
    } else if (d.fitCartBack !== undefined) {
      view.cart = false;
      scroll = true;
    } else if (d.fitUncart) uncart(d.fitUncart);
    else if (d.fitBuyAll !== undefined) return void buyAll(t);
    else if (d.uiItem) {
      tryOn(d.uiItem);
      looked(d.uiItem);
      if (view.action !== "idle") preview?.replay();
    } else if (d.fitFighter) {
      // A fighter picked in a fighter row is the one you chose (view.fighter);
      // a tile that brings another fighter on only changes the stage.
      setChampion(d.fitFighter as CharacterId);
      view.fighter = d.fitFighter as CharacterId;
    } else if (d.fitSlot) {
      if (view.mode !== "wardrobe") {
        setMode("wardrobe");
        scroll = true;
      }
      setSlot(d.fitSlot as FitSlot);
    } else if (d.fitPets) {
      // The Shop's Pets tab, on a pet or skin you have: My Pets, on it.
      const skin = PET_SKIN_BY_ID[d.fitPets];
      if (skin) {
        view.petSpecies = skin.species;
        view.petSkin = skin.id;
        looked(skin.id);
      } else if (isPetSpecies(d.fitPets)) {
        view.petSpecies = d.fitPets;
        view.petSkin = undefined;
      }
      setMode("pets");
      scroll = true;
    } else if (d.fitMore?.startsWith("pets")) {
      // My Pets, for what you don't have: the Shop's Pets tab ("pets:<id>":
      // on that pet's skins; else on the first pet you haven't adopted).
      const [, species] = d.fitMore.split(":");
      const pets = data().pets;
      view.petSpecies =
        species && isPetSpecies(species)
          ? species
          : PET_SPECIES_IDS.find((s) => !pets?.pets[s]?.adopted);
      view.petSkin = undefined;
      setMode("shop");
      view.section = "pets";
      scroll = true;
    } else if (d.fitMore) {
      view.mode = "shop";
      if (d.fitMore === "champion") {
        view.section = "skins";
        view.ownership = "unowned";
      } else view.section = "collections";
      scroll = true;
    } else if (d.fitPlay) {
      view.action =
        view.action === d.fitPlay ? "idle" : (d.fitPlay as FitView["action"]);
      // A Mythical's ultimate is its Stage III effect: show that stage, as
      // the stage buttons do (Equip saves it if reached; Revert undoes it).
      if (view.action === "ultimate") {
        const shown = stageOutfit(view, data()).skin?.skin;
        if (shown) view.tryOn.champion = shown;
        view.stage = 3;
      }
      render();
      if (view.action !== "idle") preview?.replay();
      return;
    } else if (d.fitAwaken) {
      // Choosing a stage tries the shown Mythical on at that stage, so it
      // counts as a change (Equip saves it if reached; Revert undoes it).
      const shown = stageOutfit(view, data()).skin?.skin;
      if (shown) view.tryOn.champion = shown;
      view.stage = Number(d.fitAwaken);
    } else if (d.fitStars !== undefined) view.frameStars = Number(d.fitStars);
    else if (d.fitCollection) {
      view.collection = d.fitCollection as FitView["collection"];
      // The chip shows its set on your fighter: the set's first piece.
      const first = SHOP_BUNDLES.find((b) => b.collection === view.collection)
        ?.items[0];
      if (first) tryOn(first);
    } else if (d.fitSort) view.sort = d.fitSort as FitView["sort"];
    else if (d.uiOwn) view.ownership = d.uiOwn as FitView["ownership"];
    else if (d.uiRarity) view.rarity = d.uiRarity as FitView["rarity"];
    else if (d.fitReset !== undefined) {
      view.ownership = "all";
      view.rarity = "all";
    } else if (d.fitRevert !== undefined) {
      // Back to what you wear. In the Shop a skin of another fighter took
      // the stage with it: back to your own fighter too.
      if (view.mode === "shop") {
        setChampion(options.champion);
        view.fighter = options.champion;
      }
      view.tryOn = {};
      view.stage = undefined;
      view.frameStars = undefined;
      view.action = "idle";
      view.cart = false;
      if (view.selected && fitItem(view.selected)?.slot !== "frame")
        view.selected = null;
    } else if (d.fitBuy) return void buy(t, d.fitBuy);
    else if (d.fitToWardrobe) {
      // The Shop's owned item: into the Wardrobe on it, put on as it goes.
      const id = d.fitToWardrobe;
      const andEquip = d.fitToWardrobeEquip !== undefined;
      focusWardrobe({ item: id });
      render(true);
      if (andEquip) void equipNow(null, id);
      return;
    } else if (d.fitSave !== undefined) return void work(t, save);
    else if (d.fitMissions !== undefined) return hooks.missions();
    else if (d.fitShardsHelp !== undefined) {
      // How to earn Void Shards (shardsGuide): a dialog, so Mythic Hall
      // keeps one line (owner, 1 Dec). Its action: play the fighter shown.
      const e = data().economy;
      if (!e) return;
      const g = shardsGuide(e),
        c = view.champion;
      void askConfirm({
        kicker: tr("fighters.confirm.shards"),
        title: tr("fighters.guide.title"),
        lines: g.lines,
        total: g.total,
        extra: `<p class="ui-note">${g.note}</p>`,
        cancel: tr("fighters.close"),
        confirm: tr("fighters.playAs", { name: CHARACTERS[c].name }),
        confirmIcon: "enter",
      }).then((yes) => {
        if (!yes || closed) return;
        hooks.playAs(c);
        hooks.notify(
          tr("fighters.toast.playing", { name: CHARACTERS[c].name }),
        );
      });
      return;
    } else if (d.fitPlayAs) {
      const c = d.fitPlayAs as CharacterId;
      hooks.playAs(c);
      hooks.notify(tr("fighters.toast.playing", { name: CHARACTERS[c].name }));
      return;
    } else if (d.fitRetry !== undefined) return hooks.retry();
    else if (d.founderBuy !== undefined && hooks.founder)
      return void buyFounder(hooks.founder);
    else if (d.founderRestore !== undefined && hooks.founder)
      return void restoreFounder(hooks.founder);
    else if (d.founderPreview)
      return void openItemPreview(
        founderPreview(
          d.founderPreview as FounderPiece,
          view.champion,
          !!founderState().status?.owned,
        ),
      );
    else return;
    render(scroll);
  };

  // Hold to compare: the original look while pressed (pointer or key).
  const compare = (on: boolean) => {
    const b = q<HTMLButtonElement>("[data-preview-compare]");
    if (!b || !low) return;
    b.setAttribute("aria-pressed", String(on));
    const stage = stageEl();
    const [shown, original] = Array.from(
      stage.querySelectorAll<HTMLElement>(
        ".shop-live-stage > .shop-preview-fallback",
      ),
    );
    if (shown && original) {
      shown.hidden = on;
      original.hidden = !on;
    }
  };
  const onDown = (event: PointerEvent) => {
    if ((event.target as Element).closest("[data-preview-compare]"))
      compare(true);
  };
  const onUp = () => compare(false);

  const onKey = (event: KeyboardEvent) => {
    const t = event.target as HTMLElement;
    if (
      (event.key === " " || event.key === "Enter") &&
      !event.repeat &&
      t.matches("[data-preview-compare]")
    ) {
      event.preventDefault();
      compare(true);
      return;
    }
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const step = arrows[event.key];
    if (!step) return;
    // Tabs, choices and grids move with the arrow keys.
    const group = t.closest<HTMLElement>(
      ".ui-tabs, .fit-slots, .ui-seg, .ui-chips, .ui-grid, .fit-stars, .fit-awaken",
    );
    if (!group || !root().contains(group)) return;
    const items = Array.from(
      group.querySelectorAll<HTMLElement>(":scope > button"),
    ).filter((b) => !(b as HTMLButtonElement).disabled);
    const i = items.indexOf(t.closest(":scope > button") ?? t);
    if (i < 0) return;
    let cols = items.length;
    if (group.classList.contains("ui-grid"))
      cols = getComputedStyle(group).gridTemplateColumns.split(" ").length;
    else if (step[1]) return;
    const next = items[i + step[0] + step[1] * cols];
    if (!next) return;
    event.preventDefault();
    next.focus();
    // Tabs follow focus (automatic activation).
    if (next.getAttribute("role") === "tab") next.click();
  };
  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key === " " || event.key === "Enter") compare(false);
  };

  /* ------------------------------------------------------------ open */
  if (view.mode === "wardrobe") setSlot(view.slot);
  if (options.focus) focusWardrobe(options.focus);
  const html = fittingRoomMarkup(view, data());
  template = parse(html);
  // What the last Shop left: its fighter, and its screen if the browser
  // kept it. The screen takes this Shop's markup while still hidden, so it
  // is styled and laid out once, as it appears.
  const kept = unpark();
  const keptRoot =
    kept?.wrap?.isConnected && kept.template
      ? (kept.wrap.firstElementChild as HTMLElement | null)
      : null;
  if (keptRoot && kept?.template) {
    keepFrame(kept.template, template, keptRoot);
    patch(keptRoot, kept.template, template);
  } else kept?.wrap?.remove();
  if (kept?.preview && !low) {
    preview = kept.preview;
    preview.suspend(false);
    // Still on its stage when the screen came back and that stage stayed.
    previewHost =
      keptRoot && kept.previewHost?.isConnected ? kept.previewHost : null;
  } else kept?.preview?.();
  const listeners = [
    ["click", onClick],
    ["pointerdown", onDown],
    ["pointerup", onUp],
    ["pointercancel", onUp],
    ["pointerleave", onUp],
    ["keydown", onKey],
    ["keyup", onKeyUp],
  ] as const;
  openShops++;
  if (options.host) plazaShops++;
  syncPlazaShop();
  panel = openHubPanel(html, {
    host: options.host,
    reuse: keptRoot ? kept?.wrap : undefined,
    onClose: () => {
      closed = true;
      openShops--;
      if (options.host) plazaShops--;
      syncPlazaShop();
      stopFounder();
      compactQuery.removeEventListener("change", onCompact);
      stageSize.disconnect();
      clearInterval(clock);
      fidget.stop();
      petRig.stop();
      petStill.stop();
      rowEdges.stop();
      // (Its screen may be taken over by the next Shop: let go of it.)
      for (const [type, fn] of listeners)
        root().removeEventListener(type, fn as EventListener);
      // Kept asleep for the next Shop while the Lobby stays (not when the
      // Lobby itself is leaving: a match, the Plaza).
      const lobby = !!document.querySelector(".lobby-layer")?.isConnected;
      if (preview && !low && lobby) park({ preview });
      else preview?.();
      preview = undefined;
      syncRail();
      hooks.onClose?.();
    },
    // Once it has left: the screen too, with what it was drawn from (the
    // fighter was parked above, at once). Not if what was parked has gone
    // since (a battle started), nor once the Lobby is leaving, nor when a
    // Shop has opened again meanwhile (it has its own screen), nor one
    // opened over the Plaza (the Lobby comes up before the Plaza goes, so
    // its screen would stay hidden there).
    park: (wrap) => {
      if (openShops > 0) return false;
      if (!document.querySelector(".lobby-layer")?.isConnected) return false;
      if (!wrap.parentElement?.classList.contains("lobby-layer")) return false;
      if (document.body.classList.contains("battle-active")) return false;
      if (parked && parked.wrap) return false;
      const fighter = unpark();
      park({
        ...fighter,
        wrap,
        template,
        previewHost: wrap.querySelector(".shop-live-stage"),
      });
      return true;
    },
  });
  // (Not taken back after all, the Lobby having been rebuilt: let it go.)
  if (keptRoot && root() !== keptRoot) kept?.wrap?.remove();
  for (const [type, fn] of listeners)
    root().addEventListener(type, fn as EventListener);
  // Countdowns (server time) move on while the screen is open.
  const clock = setInterval(() => render(), 30_000);
  compactQuery.addEventListener("change", onCompact);
  afterRender();
  stageSize.observe(root());

  return {
    show(mode, section, focus) {
      if (closed) return;
      const changed =
        mode !== view.mode ||
        (!!section && section !== view.section) ||
        !!focus;
      setMode(mode);
      if (focus) focusWardrobe(focus);
      if (section) view.section = section;
      if (section) view.cart = false;
      render(changed);
    },
    refresh: () => render(),
    close: () => panel.close(),
    get isOpen() {
      return !closed;
    },
    get view() {
      return view;
    },
  };
}
