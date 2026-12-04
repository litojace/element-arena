/**
 * The number that floats up from a battle event, or null for none.
 *
 * Only damage ("−42"), healing ("+30"), an energy orb's ultimate charge
 * ("+25% ULT") and gems banked in Orb Rush are numbers. Other events may
 * carry a `value` for something else: older servers sent a blast's radius
 * (Shell Up 140, Tunnel 110, Leaf Storm 300), Pangrove's plate count, a
 * seedling's stage or a raid's ultimate charge, and each showed as a fake
 * damage number ("−140").
 */
import type { GameEvent } from "@arena/shared";
import { t } from "./i18n";

export interface BattleNumber {
  kind: "damage" | "heal" | "ult" | "bank";
  text: string;
}

export function battleNumber(
  event: Pick<GameEvent, "kind" | "value" | "abilityId">,
): BattleNumber | null {
  const amount = event.value;
  if (!amount) return null;
  const value = amount.toLocaleString(undefined, { maximumFractionDigits: 1 });
  if (event.kind === "hit") return { kind: "damage", text: `−${value}` };
  if (event.kind === "heal")
    return event.abilityId === "energy-orb"
      ? { kind: "ult", text: t("battle.float.ult", { n: value }) }
      : { kind: "heal", text: `+${value}` };
  if (event.kind === "burst" && event.abilityId === "gem-bank")
    return {
      kind: "bank",
      text: t(
        amount === 1 ? "battle.float.gems.one" : "battle.float.gems.other",
        { n: value },
      ),
    };
  return null;
}
