/** What a raid's and a climb's end share: who is here, and going again. */
import type { Fighter, Snapshot } from "@arena/shared";
import { isRaider } from "../../../../../packages/shared/src/raid";
import { t } from "../../i18n";
import type { EndButton, EndView, Status } from "./view";

/** You, in the room's own words; an error names the room and what ended. */
export function meIn(s: Snapshot, myId: string, what: string): Fighter {
  const me = s.players.find((p) => p.id === myId);
  if (!me) throw new Error(`${what}: you are not in room ${s.code}`);
  return me;
}

export interface PartyWords {
  again: string;
  waitingLabel: string;
  menu: string;
  setup: string;
  setupLabel: string;
}
/** Going again (once everyone says so), leaving, and another setup. */
export function partyFoot(s: Snapshot, me: Fighter, words: PartyWords) {
  const here = s.players.filter((p) => isRaider(p) && !p.out),
    connected = here.every((p) => p.connected);
  const foot: Pick<EndView, "ready" | "main" | "leave"> = {
    ready:
      here.length > 1
        ? t("results.end.ready", {
            n: here.filter((p) => p.ready).length,
            total: here.length,
          })
        : undefined,
    main: {
      id: "raid-retry",
      icon: me.ready ? undefined : "again",
      label: me.ready ? t("results.end.waiting") : words.again,
      aria: me.ready ? words.waitingLabel : undefined,
      disabled: me.ready || !connected,
    },
    leave: {
      id: "raid-exit",
      icon: "leave",
      label: t("results.end.menu"),
      aria: words.menu,
    },
  };
  const setup: EndButton = {
    id: "raid-lobby",
    icon: "swap",
    label: words.setup,
    aria: words.setupLabel,
  };
  // Nobody can go again while a teammate is away.
  const away: Status | undefined = connected
    ? undefined
    : { tone: "error", text: t("raid.result.disconnected") };
  return { foot, setup, away, size: here.length };
}
