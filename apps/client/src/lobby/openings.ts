/**
 * What has opened to the player since they last looked, and the one
 * "Unlocked" sheet that says it (lobby/hub.ts shows it, when the Lobby is
 * free). Each kind of thing that opens is a source of its own, with its own
 * memory; however many open at once, and from however many sources, one sheet
 * names them together (docs/onboarding.md).
 *
 * To add a kind: write its source, and add it to `sources`.
 */
import { nextUnlock, unlockName } from "../feature-unlocks";
import { t } from "../i18n";
import { menuIcon, type IconName } from "../menu-icons";
import { esc, type ConfirmOptions } from "../ui/components";
import { bossOpenings } from "../raid-doors/boss-openings";
import { levelOpenings } from "./level-openings";

export interface Opening {
  /** Its own among all the sources' ("plaza", "boss:grumblecrag"). */
  id: string;
  icon: IconName;
  /** A picture of it, on the sheet's block in the icon's place. */
  picture?: string;
  /** Its name and its one line, in the player's language. */
  name: string;
  text: string;
  /** The short word on its row when there are several ("Lv 4"). */
  badge: string;
  /** What kind of thing it is, where no level opened it: a sheet of such
   *  things alone wears this over its title, and speaks of no level. */
  kicker?: string;
  /** Where the sheet's main button leads, when it stands first. */
  go(): void;
}
export interface OpeningsDue {
  openings: readonly Opening[];
  /** They are told now (or there was nothing to tell): remember it. */
  told(): void;
}
export interface OpeningSource {
  /**
   * What `account` hasn't been told of, in the order to name it. Asked often:
   * it reads, and changes nothing. An account this browser meets for the first
   * time has nothing due: what it has, it had before.
   */
  due(account: string): OpeningsDue;
}

// (A function: the sources and the Lobby import each other.)
const sources = (): readonly OpeningSource[] => [levelOpenings, bossOpenings];

/** Everything due to `account`, from every source. */
export function openingsDue(account: string): OpeningsDue {
  const due = sources().map((source) => source.due(account));
  return {
    openings: due.flatMap(({ openings }) => openings),
    told: () => due.forEach((source) => source.told()),
  };
}

/**
 * The "Unlocked" sheet (ui/components.ts confirmModal, shown by askConfirm):
 * the player's level, what opened and what comes next (what a later level
 * brings belongs to a sheet about a level). Its main button goes
 * to the first of them; Later closes it.
 */
export function openingsSheet(
  level: number,
  openings: readonly Opening[],
): ConfirmOptions {
  const first = openings[0];
  const byLevel = openings.some(({ kicker }) => !kicker);
  const next = nextUnlock(level);
  const one = openings.length === 1;
  const coming = `<span class="unlock-next">${esc(next ? t("lobby.unlock.nextLine", { name: unlockName(next), level: next.level }) : t("lobby.unlock.allOpen"))}</span>`;
  const ahead: [string, string][] = byLevel
    ? [[t("lobby.unlock.next"), coming]]
    : [];
  return {
    kicker: (!byLevel && first.kicker) || t("lobby.unlock.kicker", { level }),
    title: one
      ? t("lobby.unlock.titleOne", { name: first.name })
      : t("lobby.unlock.title"),
    sub: one ? `<span class="unlock-sub">${esc(first.text)}</span>` : undefined,
    art: first.picture
      ? `<span class="unlock-art is-picture"><img src="${esc(first.picture)}" alt="" decoding="async" /></span>`
      : `<span class="unlock-art">${menuIcon(first.icon)}</span>`,
    // One thing: its name is the title, and the ledger says what's next.
    lines: one
      ? ahead
      : openings.map(({ name, badge }): [string, string] => [
          name,
          `<span class="unlock-next">${esc(badge)}</span>`,
        ]),
    total: one ? undefined : ahead[0],
    cancel: t("lobby.unlock.later"),
    confirm: one
      ? t("lobby.unlock.open")
      : t("lobby.unlock.openName", { name: first.name }),
    confirmIcon: "enter",
  };
}
