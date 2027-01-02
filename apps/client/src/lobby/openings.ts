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
  /** A picture of it, on the sheet's block or its row, in the icon's place. */
  picture?: string;
  /** Its name and its one line, in the player's language. */
  name: string;
  text: string;
  /** The short word on its row when there are several ("Lv 4"). */
  badge: string;
  /** What kind of thing it is, where no level opened it: a sheet of such
   *  things alone wears this over its title, and speaks of no level. */
  kicker?: string;
  /** Where the sheet's main button leads, when it is the only one. */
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

const iconArt = (icon: IconName) =>
  `<span class="unlock-art">${menuIcon(icon)}</span>`;
const pictureArt = (src: string) =>
  `<span class="unlock-art is-picture"><img src="${esc(src)}" alt="" decoding="async" /></span>`;
const nextWords = (level: number) => {
  const next = nextUnlock(level);
  return (
    next &&
    t("lobby.unlock.nextLine", { name: unlockName(next), level: next.level })
  );
};
/** A row each, and under a rule what comes next. */
const list = (openings: readonly Opening[], next: string | undefined) =>
  `<ul class="unlock-list">${openings
    .map(
      ({ icon, picture, name, badge }) =>
        `<li>${picture ? `<img src="${esc(picture)}" alt="" decoding="async" />` : menuIcon(icon)}<span>${esc(name)}</span><b>${esc(badge)}</b></li>`,
    )
    .join(
      "",
    )}${next ? `<li class="is-next"><span>${esc(t("lobby.unlock.next"))}</span><b>${esc(next)}</b></li>` : ""}</ul>`;

/**
 * The "Unlocked" sheet (ui/components.ts confirmModal, shown by askConfirm):
 * the player's level, what opened, and what comes next while something does
 * (a sheet about no level, a raid boss's, says neither).
 * One thing: its main button goes there, and Later closes the sheet. Several:
 * there is nothing to choose, so one button closes it (`leadsTo`).
 */
export function openingsSheet(
  level: number,
  openings: readonly Opening[],
): ConfirmOptions {
  const [first] = openings;
  const byLevel = openings.some((opening) => !opening.kicker);
  const next = byLevel ? nextWords(level) : undefined;
  const kicker =
    (!byLevel && first.kicker) || t("lobby.unlock.kicker", { level });
  if (openings.length > 1)
    return {
      kicker,
      title: t("lobby.unlock.title"),
      art: iconArt("unlock"),
      lines: [],
      extra: list(openings, next),
      onlyRead: true,
      confirm: t("lobby.unlock.ok"),
      confirmIcon: "check",
    };
  return {
    kicker,
    title: t("lobby.unlock.titleOne", { name: first.name }),
    sub: `<span class="unlock-sub">${esc(first.text)}</span>`,
    art: first.picture ? pictureArt(first.picture) : iconArt(first.icon),
    lines: next
      ? [
          [
            t("lobby.unlock.next"),
            `<span class="unlock-next">${esc(next)}</span>`,
          ],
        ]
      : [],
    cancel: t("lobby.unlock.later"),
    confirm: t("lobby.unlock.open"),
    confirmIcon: "enter",
  };
}
/** Where the sheet's main button leads, if anywhere. */
export const leadsTo = (openings: readonly Opening[]) =>
  openings.length === 1 ? openings[0].go : undefined;
