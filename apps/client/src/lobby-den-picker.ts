/**
 * Your den (docs/lobby-dens.md): a sheet beside the Lobby's stage, so the
 * den you tap shows behind it at once. Each den is a tile with its picture
 * (a small thumbnail made with the den's paintings, never its whole drawing):
 * in use, free or yours (tap to stand in it), a level still ahead (tap says
 * which), or a price in coins (tap to buy, after the usual confirm).
 *
 * The server decides what is open and charges; this sheet only asks.
 */
import {
  DEN_IDS,
  DENS,
  denOpen,
  type DenId,
  type DenState,
} from "../../../packages/shared/src/lobby-dens";
import { esc, panel, price } from "./ui/components";
import { askConfirm, openHubPanel, type HubPanel } from "./ui/hub-panel";
import { denInk, denThumb, ownIds } from "./lobby-dens";
import { menuIcon } from "./menu-icons";
import { t } from "./i18n";
import { showItemMark } from "./new-marks/live-marks";
import { openBought } from "./screens/bought/bought-popup";
import { denStage, playDen } from "./screens/bought/bought-stages";

export interface DenPickerHooks {
  /** What the sheet shows: your dens, your level and coins (undefined: still loading). */
  state(): {
    dens: DenState;
    level?: number;
    balance?: number;
    unlimited?: boolean;
  };
  /** Yours, and not looked at yet (docs/new-marks.md). */
  isNew(id: DenId): boolean;
  choose(id: DenId): Promise<unknown>;
  buy(id: DenId): Promise<unknown>;
  toast(message: string, kind?: "ok" | "error"): void;
}

export const denName = (id: DenId) => t(`hub.den.name.${id}`);

const STATES = ["use", "open", "level", "coins"] as const;
type TileState = (typeof STATES)[number];
function tileState(
  id: DenId,
  s: ReturnType<DenPickerHooks["state"]>,
): TileState {
  if (s.dens.den === id) return "use";
  if (denOpen(id, s.level ?? 0, s.dens.owned)) return "open";
  return DENS[id].unlock.kind === "level" ? "level" : "coins";
}
function tileTag(id: DenId, state: TileState) {
  const unlock = DENS[id].unlock;
  if (state === "use")
    return `${menuIcon("check")}<span>${esc(t("hub.den.inUse"))}</span>`;
  if (state === "level" && unlock.kind === "level")
    return `${menuIcon("lock")}<span>${esc(t("hub.den.level", { level: unlock.level }))}</span>`;
  if (state === "coins" && unlock.kind === "coins") return price(unlock.price);
  return `<span>${esc(unlock.kind === "coins" ? t("hub.den.owned") : t("hub.den.free"))}</span>`;
}
function tile(id: DenId, state: TileState) {
  return `<button type="button" class="den-tile is-${state}" data-den="${id}" data-ui-item="den-${id}" aria-pressed="${state === "use"}"><span class="den-art is-still den-thumb" data-den-thumb="${id}" aria-hidden="true">${denThumb(id)}</span><span class="den-tile-foot"><b>${esc(denName(id))}</b><span class="den-tile-tag">${tileTag(id, state)}</span></span></button>`;
}
export function denPickerMarkup(s: ReturnType<DenPickerHooks["state"]>) {
  return panel({
    kind: "sheet",
    title: t("hub.den.title"),
    attrs: { id: "den-picker", class: "den-picker" },
    body: `<p class="den-picker-note">${esc(t("hub.den.note"))}</p><div class="den-grid">${DEN_IDS.map((id) => tile(id, tileState(id, s))).join("")}</div>`,
  });
}

/**
 * Each tile's picture is the den's thumbnail, in the markup from the start
 * (index.ts denThumb: loaded behind the loading screen). One that didn't
 * load (offline, a first visit cut short) gives way to the den's ink
 * drawing.
 */
function watchThumbs(root: HTMLElement) {
  root
    .querySelectorAll<HTMLImageElement>("img[data-den-pic]")
    .forEach((img) => {
      const ink = () => {
        const box = img.parentElement;
        if (!box?.isConnected) return;
        void denInk(img.dataset.denPic as DenId).then(
          (art) => {
            if (box.isConnected && img.isConnected) box.innerHTML = ownIds(art);
          },
          () => {},
        );
      };
      if (img.complete && !img.naturalWidth) ink();
      else img.addEventListener("error", ink, { once: true });
    });
}

let open: HubPanel | undefined;
/** Open the sheet (or bring it up to date if it is open). */
export function openDenPicker(hooks: DenPickerHooks) {
  let busy = false;
  const draw = () => denPickerMarkup(hooks.state());
  const markNew = () =>
    open?.root
      .querySelectorAll<HTMLElement>("[data-den]")
      .forEach((tile) =>
        showItemMark(tile, hooks.isNew(tile.dataset.den as DenId)),
      );
  const refresh = () => {
    if (!open) return;
    // Only the tiles' states change: each tile's class and tag in place,
    // and only where they differ. The sheet drawn again took every den's
    // picture out of the page and put it back, which the browser styled
    // and laid out again: most of the wait between a tap and the den
    // (owner, 9 Dec: switching dens had a delay).
    const s = hooks.state();
    const tiles = DEN_IDS.map((id) =>
      open!.root.querySelector<HTMLElement>(`.den-tile[data-den="${id}"]`),
    );
    if (tiles.every((tile) => tile?.querySelector(".den-tile-tag"))) {
      DEN_IDS.forEach((id, i) => {
        const tile = tiles[i]!,
          state = tileState(id, s);
        if (tile.classList.contains(`is-${state}`)) return;
        tile.classList.remove(...STATES.map((name) => `is-${name}`));
        tile.classList.add(`is-${state}`);
        tile.setAttribute("aria-pressed", String(state === "use"));
        tile.querySelector(".den-tile-tag")!.innerHTML = tileTag(id, state);
      });
      markNew();
      return;
    }
    // (A sheet still loading, or one another screen replaced: all of it.)
    open.update(draw());
    watchThumbs(open.root);
    markNew();
  };
  /** "It's yours!": the den bought, and the button that moves you in. */
  const celebrate = (id: DenId) =>
    openBought(
      {
        name: denName(id),
        note: t("hub.den.note"),
        stage: denStage(id),
        pieces: [],
        wear: t("hub.den.moveIn"),
        failed: () => t("fighters.bought.failed"),
      },
      {
        async wear() {
          await hooks.choose(id);
          hooks.toast(t("hub.den.moved", { name: denName(id) }), "ok");
          refresh();
        },
        missed: (message) => hooks.toast(message, "error"),
        play: (modal) => playDen(modal, id),
      },
    );
  const press = async (id: DenId) => {
    const s = hooks.state();
    const state = tileState(id, s);
    if (state === "use") return;
    const unlock = DENS[id].unlock;
    if (state === "level" && unlock.kind === "level") {
      hooks.toast(t("hub.den.reachLevel", { level: unlock.level }));
      return;
    }
    if (
      state === "coins" &&
      unlock.kind === "coins" &&
      s.balance !== undefined &&
      !s.unlimited &&
      s.balance < unlock.price
    ) {
      hooks.toast(t("hub.den.needCoins", { n: unlock.price - s.balance }));
      return;
    }
    if (state === "open") {
      // Yours to stand in: it shows behind the sheet at once, and the
      // server hears of it behind that (accounts.ts chooseDen), so the next
      // tap never waits for this one's answer (owner, 9 Dec: switching had
      // a delay). The sheet is brought up to date by the account's change.
      hooks.choose(id).catch(() => {
        hooks.toast(t("hub.den.failed"), "error");
        refresh();
      });
      return;
    }
    busy = true;
    open?.root.classList.add("is-busy");
    try {
      if (state === "coins" && unlock.kind === "coins") {
        const picture = denThumb(id);
        const sure = await askConfirm({
          kicker: t("hub.den.buyKicker"),
          title: denName(id),
          art: picture
            ? `<span class="den-art is-still den-thumb">${picture}</span>`
            : undefined,
          lines: [[t("hub.den.price"), price(unlock.price)]],
          ...(s.balance !== undefined && !s.unlimited
            ? {
                total: [
                  t("hub.den.after"),
                  price(Math.max(0, s.balance - unlock.price)),
                ] as [string, string],
              }
            : {}),
          confirm: t("hub.den.buy"),
          confirmIcon: "coin",
          confirmAfter: price(unlock.price),
        });
        if (!sure) return;
        await hooks.buy(id);
        celebrate(id);
      }
    } catch {
      // The server's reasons are in English; the sheet already said the
      // usual ones (a level ahead, coins short), so this is the rare rest.
      hooks.toast(t("hub.den.failed"), "error");
    } finally {
      busy = false;
      open?.root.classList.remove("is-busy");
      refresh();
    }
  };
  if (open) {
    refresh();
    return { refresh };
  }
  // The den icon in the top bar stays lit while its sheet is open (on the
  // switch, whose markup is redrawn: hub-scene.ts).
  const lit = (on: boolean) =>
    document.getElementById("hub-scenes")?.classList.toggle("is-den-open", on);
  lit(true);
  open = openHubPanel(draw(), {
    onClose: () => {
      open = undefined;
      lit(false);
    },
  });
  watchThumbs(open.root);
  markNew();
  // On the panel's frame: update() swaps the sheet inside it.
  open.root.parentElement!.addEventListener("click", (event) => {
    const pressed = (event.target as Element).closest<HTMLButtonElement>(
      "[data-den]",
    );
    if (!pressed || busy) return;
    void press(pressed.dataset.den as DenId);
  });
  return { refresh };
}
/** The open sheet, brought up to date (your dens or coins changed elsewhere). */
export function refreshDenPicker(hooks: DenPickerHooks) {
  if (open) openDenPicker(hooks);
}
export const denPickerOpen = () => !!open;
/** Close the sheet (a second tap on the den icon). */
export const closeDenPicker = () => open?.close();
