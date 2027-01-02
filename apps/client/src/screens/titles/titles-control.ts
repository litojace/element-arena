import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import type { TitleKind, TitleWay } from "./titles-model";
import { t } from "../../i18n";
import { TITLE_PLACES, type TitleSaid, type TitlesView } from "./titles-tab";

/** What the Titles tab's taps and keys do; screens/profile.ts wires it. */
export interface TitlesHooks {
  view: TitlesView;
  root(): HTMLElement;
  render(): void;
  /** The id of a title of yours, by its English name. */
  idOf(name: string): string | undefined;
  /** The player looked at this title: its NEW mark goes. */
  looked(id: string): void;
  /** Wear a title ("" for none), telling how it went. */
  wear(id: string, said: (text: string, refused: boolean) => void): void;
  /** Claim a title won, answering the coins it paid; refused, it throws words
   *  for the player. */
  claim(ref: string): Promise<number>;
  /** Close the card and open the screen where a title is won. */
  go(way: TitleWay, boss?: RaidBossId): void;
}

export function titlesController(hooks: TitlesHooks) {
  const { view } = hooks;
  const q = (selector: string) =>
    hooks.root().querySelector<HTMLElement>(selector);
  const say = (text: string, tone: TitleSaid["tone"]) =>
    (view.said = { text, tone });
  /** Another title is shown: what was said of the last one goes. */
  function quiet() {
    view.claimed = null;
    say("", "quiet");
  }

  function show(kind: TitleKind) {
    view.kind = kind;
    quiet();
    hooks.render();
  }
  function pick(name: string) {
    view.picked = name;
    quiet();
    const id = hooks.idOf(name);
    if (id) hooks.looked(id);
    hooks.render();
  }
  function wear(id: string) {
    // Taken off, it stays the one shown.
    view.picked =
      q('.tl-row[aria-pressed="true"]')?.dataset.titlePick ?? view.picked;
    hooks.wear(id, (text, refused) => say(text, refused ? "refused" : "quiet"));
    // The button pressed became another one.
    q(".tl-acts button")?.focus({ preventScroll: true });
  }
  async function claim(ref: string, name: string) {
    if (view.claiming) return;
    view.claiming = true;
    quiet();
    view.claimed = view.picked = name;
    hooks.render();
    let result: TitleSaid;
    try {
      const coins = await hooks.claim(ref);
      result = {
        text: coins
          ? t("titles.claimed", { n: coins.toLocaleString("en-US") })
          : t("titles.claimedOnly"),
        tone: "paid",
      };
    } catch (error) {
      result = {
        text: error instanceof Error ? error.message : t("players.failed"),
        tone: "refused",
      };
    }
    view.claiming = false;
    // Told only while its title is still the one shown.
    const shown = view.claimed === name;
    if (shown) view.said = result;
    hooks.render();
    if (shown) q(".tl-acts button")?.focus({ preventScroll: true });
  }
  function nextPlace() {
    const at = TITLE_PLACES.indexOf(view.place);
    view.place = TITLE_PLACES[(at + 1) % TITLE_PLACES.length];
    hooks.render();
  }

  return {
    /** Whether the tap was this tab's. */
    click(button: HTMLButtonElement) {
      const d = button.dataset;
      if (d.titleKind) show(d.titleKind as TitleKind);
      else if (d.titlePick !== undefined) pick(d.titlePick);
      else if (d.profileTitle !== undefined) wear(d.profileTitle);
      else if (d.titleClaim) {
        const name = q(".tl-stage")?.dataset.title;
        if (name) void claim(d.titleClaim, name);
      } else if (d.titlePlace !== undefined) nextPlace();
      else if (d.titleWay)
        hooks.go(d.titleWay as TitleWay, d.titleBoss as RaidBossId | undefined);
      else return false;
      return true;
    },
    /** Up and down move along the kinds or the list. */
    key(event: KeyboardEvent) {
      const at = event.target as HTMLElement,
        step = { ArrowDown: 1, ArrowUp: -1 }[event.key],
        group = at.closest("[data-titles-list], [data-titles-rail]");
      if (!step || !group || !at.matches("button")) return;
      const all = Array.from(
          group.querySelectorAll<HTMLButtonElement>("button"),
        ),
        next = all[all.indexOf(at as HTMLButtonElement) + step];
      if (!next) return;
      event.preventDefault();
      next.focus();
    },
  };
}
