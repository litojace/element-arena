import { askConfirm, openHubPanel, type HubPanel } from "../ui/hub-panel";
import { focusForTyping } from "../screen-pin";
import { parse, patch } from "../ui/patch";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import {
  profileMarkup,
  profileView,
  type ProfileData,
  type ProfileTab,
  type ProfileView,
} from "./profile-view";
import { friendAvatarLocked } from "./avatar-picker";
import { currentTitle } from "../../../../packages/shared/src/title-tier";
import { AVATAR_BY_ID } from "../../../../packages/shared/src/avatars";
import { sharePlayerCard } from "./profile-card";
import { historyController, type HistoryQuery } from "./match-history";
import type { MatchHistory } from "../../../../packages/shared/src/accounts";
import { checkName } from "../../../../packages/shared/src/accounts";
import { nameBill, nameConfirm } from "./name-change";
import type { CharacterId } from "../../../../packages/shared/src/index";
import { t } from "../i18n";
import { showRoad } from "./mastery/mastery-tab";
import { titlesController } from "./titles/titles-control";
import { titlesWindow } from "./titles/titles-window";
import { DELETE_WORD, saysDelete } from "./delete-account-form";
import { untoldPurchases } from "../net/api-problem";
import "./profile.css";
import "./match-history.css";

/**
 * The player card's behaviour (UI remodel step 7). Markup comes from
 * profile-view.ts. It opens inside the Lobby as a panel from the HUD's
 * profile button. Wear puts a title on at once (the server's
 * answer, or its reason); Share card draws the card as a picture.
 */
export interface ProfileHooks {
  /** Where to mount (the Plaza's layer); defaults to the Lobby. */
  host?: HTMLElement;
  data(): ProfileData;
  /** Wear your own picture (a file from the device); resolves once worn. */
  photo(file: File): Promise<void>;
  /** Wear a library avatar: data() has it at once; rejects if refused. */
  avatar(id: string): Promise<void>;
  /** Say what went wrong over the screen: an avatar or a title refused
   * after the card closed, a share card not drawn. */
  missed?(message: string): void;
  /** The player tapped this title: its NEW mark goes. */
  looked?(titleId: string): void;
  /** Wear a title ("" for none), the same way. */
  equip(titleId: string): Promise<void>;
  /** Change your name for the price shown (0: free); resolves with the
   * name the server kept. */
  rename(name: string, price: number): Promise<string>;
  /** Load what a name change costs and your coins, when they aren't here. */
  nameTerms(): Promise<void>;
  /** A guest adds an email; resolves with what to say. */
  save(email: string): Promise<string>;
  /** Delete the account for good; resolves once it's gone (signed out). */
  deleteAccount(): Promise<void>;
  /** Claim a title won, answering the coins it paid. */
  claimTitle(ref: string): Promise<number>;
  /** Load the records again (after a problem). */
  retry(): Promise<void>;
  ranks(): void;
  journey(): void;
  raids(boss?: RaidBossId): void;
  spire(): void;
  /** A page of your match history (docs/match-history.md). */
  history?(q: HistoryQuery): Promise<MatchHistory>;
  /** Play a bot of that level again (an opened bot match's button). */
  playBot?(level: "easy" | "normal" | "hard"): void;
  /** Open a fighter's page, where there is one to open. */
  fighterPage?(id: CharacterId): void;
  /** Whether a player's card can be opened (a friend), and opening it. */
  isFriend?(id: string): boolean;
  friendCard?(id: string, name: string): void;
  /** `byPlayer`: they dismissed it themselves (ui/hub-panel.ts). */
  onClose?(byPlayer: boolean): void;
}
export interface ProfileScreen {
  refresh(): void;
  close(): void;
  readonly isOpen: boolean;
  readonly view: ProfileView;
}

export function openProfile(hooks: ProfileHooks): ProfileScreen {
  const view = profileView();
  let template: HTMLElement;
  let panel: HubPanel;
  let closed = false;
  const root = () => panel.root;

  const history = hooks.history
    ? historyController(
        hooks.history,
        () => render(),
        (id, name) => {
          panel.close();
          hooks.friendCard?.(id, name);
        },
        hooks.playBot &&
          ((level) => {
            panel.close();
            hooks.playBot!(level);
          }),
      )
    : null;
  /** The titles new at any moment since the card opened (NewMarks.led). */
  const led = new Set<string>();
  const withLed = (d: ProfileData) => {
    for (const id of d.fresh ?? []) led.add(id);
    return { ...d, led };
  };
  const data = () => ({
    ...withLed(hooks.data()),
    history: history?.state,
    canOpen: hooks.friendCard ? hooks.isFriend : undefined,
    replay: !!hooks.playBot,
    fighterPages: !!hooks.fighterPage,
  });
  function render() {
    if (closed) return;
    const next = parse(profileMarkup(view, data()));
    patch(root(), template, next);
    template = next;
    titlesList.rendered(view.titles.kind);
  }
  const focusOn = (selector: string) =>
    root().querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });

  const failure = (error: unknown) =>
    error instanceof Error ? error.message : t("players.failed");

  /**
   * Avatars and titles go on at the tap (hooks.data() has them at once) and
   * to the server behind it, so the next tap never waits. `said` is where
   * the card tells how it went; only the last tap's answer is told.
   */
  let taps = 0;
  async function wearAtOnce(
    save: () => Promise<void>,
    said: (text: string, refused: boolean) => void,
    worn: string,
  ) {
    const tap = ++taps;
    const saving = save();
    said(worn, false);
    render();
    try {
      await saving;
    } catch (error) {
      if (closed) hooks.missed?.(failure(error));
      else if (tap === taps) {
        said(failure(error), true);
        render();
      }
    }
  }
  function wearAvatar(id: string) {
    if (view.photoBusy) return;
    const at = AVATAR_BY_ID.get(id)!.style;
    void wearAtOnce(
      () => hooks.avatar(id),
      (text) => (view.avatarStatus = { at, text }),
      t("players.avatar.on"),
    );
  }
  async function wearPhoto(file: File) {
    if (view.photoBusy) return;
    view.photoBusy = true;
    view.avatarStatus = { at: "photo", text: t("players.photo.making") };
    render();
    try {
      await hooks.photo(file);
      view.avatarStatus = { at: "photo", text: t("players.photo.on") };
    } catch (error) {
      view.avatarStatus = { at: "photo", text: failure(error) };
    }
    view.photoBusy = false;
    render();
  }
  const titlesList = titlesWindow(() =>
    closed ? null : root().querySelector<HTMLElement>("[data-titles-list]"),
  );
  const titles = titlesController({
    view: view.titles,
    root,
    render: () => render(),
    idOf: (name) =>
      hooks.data().titles.find((x) => currentTitle(x.name) === name)?.id,
    looked: (id) => hooks.looked?.(id),
    wear: (id, said) =>
      void wearAtOnce(
        () => hooks.equip(id),
        said,
        id ? t("players.titles.on") : t("players.titles.off"),
      ),
    claim: (ref) => hooks.claimTitle(ref),
    go: (way, boss) => {
      panel.close();
      if (way === "raids") hooks.raids(boss);
      else hooks[way]();
    },
  });
  async function share(button: HTMLButtonElement) {
    button.disabled = true;
    try {
      const result = await sharePlayerCard(hooks.data());
      // The picture opens large to share or save (share-preview.ts).
      if (result === "failed") hooks.missed?.(t("players.card.shareFailed"));
    } catch {
      hooks.missed?.(t("players.card.shareFailed"));
    }
    button.disabled = false;
    render();
    // Back on Share card once the picture closes (render made it anew).
    focusOn("[data-profile-share]");
  }

  /** Open or close the name form (focus goes where you'd type or were). */
  function nameForm(open: boolean) {
    view.renaming = open;
    if (open) view.nameMessage = "";
    render();
    const input = root().querySelector<HTMLInputElement>(
      "[data-profile-name-form] input",
    );
    if (open && input) {
      input.value = hooks.data().name;
      focusForTyping(input, { selectAll: true });
    } else focusOn("[data-profile-rename]");
  }
  /** What changing it costs you now, asking the server if it isn't known. */
  async function currentNameBill() {
    const known = nameBill(hooks.data());
    if (known) return known;
    view.nameBusy = true;
    render();
    await hooks.nameTerms().catch(() => {});
    view.nameBusy = false;
    const bill = nameBill(hooks.data());
    if (!bill) view.nameMessage = t("players.failed");
    render();
    return bill;
  }
  /** Check the name, show what it costs and ask once more, then send. */
  async function rename(raw: string) {
    if (view.nameBusy) return;
    const current = hooks.data().name;
    const { name, problem } = checkName(raw, current);
    if (problem) {
      view.nameMessage = problem;
      render();
      return;
    }
    const bill = await currentNameBill();
    if (!bill || closed) return;
    const sure = await askConfirm(nameConfirm(current, name, bill));
    if (!sure || closed) return;
    view.nameBusy = true;
    view.nameMessage = "";
    render();
    try {
      const kept = await hooks.rename(name, bill.price);
      view.renaming = false;
      view.nameMessage = t("players.name.changed", { name: kept });
    } catch (error) {
      view.nameMessage =
        error instanceof Error ? error.message : t("players.failed");
    }
    view.nameBusy = false;
    render();
    if (view.renaming)
      focusForTyping(
        root().querySelector<HTMLInputElement>(
          "[data-profile-name-form] input",
        ),
      );
    else focusOn("[data-profile-rename]");
  }

  /** Open or close the delete form (focus goes to the box or the button). */
  function deleteForm(open: boolean) {
    view.deleting = open;
    view.deleteMessage = "";
    render();
    const input = root().querySelector<HTMLInputElement>(
      "[data-profile-delete-form] input",
    );
    if (open && input) {
      input.value = "";
      focusForTyping(input);
      // On a phone the form opens below the fold: bring all of it in.
      input
        .closest("form")
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else focusOn("[data-profile-delete]");
  }
  async function deleteAccount(typed: string) {
    if (view.deleteBusy) return;
    if (!saysDelete(typed)) {
      view.deleteMessage = t("players.delete.typeToDelete", {
        word: DELETE_WORD,
      });
      render();
      return;
    }
    view.deleteBusy = true;
    view.deleteMessage = t("players.delete.busy");
    render();
    try {
      await hooks.deleteAccount();
      // Signed out: the card closes with the session.
      if (!closed) panel.close();
    } catch (error) {
      view.deleteBusy = false;
      // Refused until the player knows what they bought goes too: the form
      // now says so itself.
      view.deleteMessage = untoldPurchases(error)
        ? ""
        : error instanceof Error
          ? error.message
          : t("players.failed");
      render();
      // The box was disabled while waiting, which took the focus away: put
      // it back so Enter tries again (as the name form does).
      focusForTyping(
        root().querySelector<HTMLInputElement>(
          "[data-profile-delete-form] input",
        ),
      );
    }
  }

  const onClick = (event: MouseEvent) => {
    const t = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!t || !root().contains(t) || t.disabled) return;
    const d = t.dataset;
    if (history?.click(t) || titles.click(t)) return;
    if (d.uiProfileTab) {
      view.tab = d.uiProfileTab as ProfileTab;
      render();
      root()
        .querySelector<HTMLElement>("[data-profile-main]")
        ?.scrollTo({ top: 0 });
      focusOn(`[data-ui-profile-tab="${view.tab}"]`);
    } else if (d.masteryFighter) {
      const id = d.masteryFighter as CharacterId;
      view.masteryOpen = view.masteryOpen === id ? null : id;
      render();
      showRoad(root());
    } else if (d.masteryPage) {
      panel.close();
      hooks.fighterPage?.(d.masteryPage as CharacterId);
    } else if (d.profileAvatarLocked) {
      const avatar = AVATAR_BY_ID.get(d.profileAvatarLocked)!;
      view.avatarStatus = {
        at: avatar.style,
        text: friendAvatarLocked(avatar, hooks.data()),
      };
      render();
    } else if (d.profileAvatar) wearAvatar(d.profileAvatar);
    else if (d.profilePhoto !== undefined)
      root()
        .querySelector<HTMLInputElement>("[data-profile-photo-input]")
        ?.click();
    else if (d.profileRename !== undefined) nameForm(true);
    else if (d.profileNameCancel !== undefined) nameForm(false);
    else if (d.profileDelete !== undefined) deleteForm(true);
    else if (d.profileDeleteCancel !== undefined) deleteForm(false);
    else if (d.profileShare !== undefined) void share(t);
    else if (d.profileGo || d.profileBoss) {
      const go = d.profileGo,
        boss = d.profileBoss as RaidBossId | undefined;
      panel.close();
      if (go === "ranks") hooks.ranks();
      else if (go === "journey") hooks.journey();
      else hooks.raids(boss);
    } else if (d.profileRetry !== undefined) void hooks.retry().then(render);
  };
  const onSubmit = (event: SubmitEvent) => {
    const deleting = (event.target as Element).closest<HTMLFormElement>(
      "[data-profile-delete-form]",
    );
    if (deleting) {
      event.preventDefault();
      void deleteAccount(String(new FormData(deleting).get("confirm") ?? ""));
      return;
    }
    const named = (event.target as Element).closest<HTMLFormElement>(
      "[data-profile-name-form]",
    );
    if (named) {
      event.preventDefault();
      void rename(String(new FormData(named).get("name") ?? ""));
      return;
    }
    const form = (event.target as Element).closest<HTMLFormElement>(
      "[data-profile-save]",
    );
    if (!form) return;
    event.preventDefault();
    const email = String(new FormData(form).get("email") ?? "").trim();
    const submit = form.querySelector<HTMLButtonElement>("button")!;
    submit.disabled = true;
    view.saveStatus = t("players.wait");
    render();
    void hooks
      .save(email)
      .then((text) => (view.saveStatus = text))
      .catch(
        (error) =>
          (view.saveStatus =
            error instanceof Error ? error.message : t("players.save.failed")),
      )
      .finally(() => {
        submit.disabled = false;
        render();
      });
  };
  const onKey = (event: KeyboardEvent) => {
    // Escape closes the name form before the card.
    if (event.key === "Escape" && view.renaming && !view.nameBusy) {
      event.preventDefault();
      event.stopPropagation();
      nameForm(false);
      return;
    }
    if (event.key === "Escape" && view.deleting && !view.deleteBusy) {
      event.preventDefault();
      event.stopPropagation();
      deleteForm(false);
      return;
    }
    titles.key(event);
  };

  const html = profileMarkup(view, data());
  template = parse(html);
  // The name's countdown is redrawn while the card is open.
  const tick = setInterval(render, 30_000);
  panel = openHubPanel(html, {
    host: hooks.host,
    onClose: (byPlayer) => {
      closed = true;
      clearInterval(tick);
      hooks.onClose?.(byPlayer);
    },
  });
  titlesList.rendered(view.titles.kind);
  root().addEventListener("click", onClick);
  root().addEventListener("submit", onSubmit);
  root().addEventListener("keydown", onKey);
  // A photo picked for your own picture.
  root().addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    if (!input.matches("[data-profile-photo-input]")) return;
    const file = input.files?.[0];
    input.value = "";
    if (file) void wearPhoto(file);
  });
  history?.ensure();
  return {
    refresh: render,
    close: () => panel.close(),
    get isOpen() {
      return !closed;
    },
    get view() {
      return view;
    },
  };
}
