/**
 * The climb's second try on the screen (packages/shared/src/
 * spire-second-try.ts is the rule): its mark in the HUD while it waits and
 * once it is spent, and the countdown that says the floor starts over.
 */
import type { Snapshot } from "@arena/shared";
import {
  startingAgain,
  type SpireSecondTry,
} from "../../../../packages/shared/src/spire-second-try";
import { SPIRE_FLOORS } from "../../../../packages/shared/src/spire";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { LIVE_COUNTDOWN } from "../overlay";
import { floorName } from "../spire-climb";
import { secondTryTicket, ticketMark } from "./ticket-art";

type Climb = NonNullable<NonNullable<Snapshot["raid"]>["spire"]>;

/** TEMPORARY, for the two looks: "words" (A) or "ticket" (B). */
const look = () =>
  localStorage.getItem("try-look") === "ticket" ? "ticket" : "words";

/** The HUD's mark: waiting, spent, or none (a room without one). */
export const tryState = (tries: SpireSecondTry | undefined) =>
  tries && (tries.used ? "used" : "ready");
export type TryState = NonNullable<ReturnType<typeof tryState>>;

export const tryMark = () =>
  `<i class="spire-try" role="img" data-hud="try">${look() === "ticket" ? ticketMark() : menuIcon("again")}</i>`;
export const tryMarkLabel = (state: TryState) =>
  t(state === "used" ? "spire.again.markUsed" : "spire.again.markReady");

/** The briefing's line on it, beside the same mark. */
export const secondTryRule = (climb: Climb) =>
  climb.secondTry
    ? `<li class="spire-try-rule" data-try="${tryState(climb.secondTry)}">${look() === "ticket" ? ticketMark() : menuIcon("sparkle")}<span>${t(climb.secondTry.used ? "spire.brief.secondTryUsed" : "spire.brief.secondTry")}</span></li>`
    : "";

/** The countdown before a floor that starts over; undefined before any other. */
export function secondTryCountdown(climb: Climb, phase: string) {
  const used = climb.secondTry?.used;
  if (!used || !startingAgain(climb, phase)) return undefined;
  const name = t("spire.again.title"),
    why = t(used.loss === "time" ? "spire.again.time" : "spire.again.down", {
      floor: used.floor,
    });
  const head =
    look() === "ticket"
      ? secondTryTicket(
          name,
          floorName(SPIRE_FLOORS[used.floor]),
          t("spire.again.stamp"),
        )
      : `<span class="spire-again-title">${name}</span>`;
  return {
    // The HUD's title says the floor, and the ticket its name.
    kicker: "",
    title: `${head}${LIVE_COUNTDOWN}`,
    body: `<p class="spire-again">${why}<br>${t("spire.again.only")}</p>`,
  };
}
