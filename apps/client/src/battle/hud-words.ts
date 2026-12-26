import { t, translated } from "../i18n";
import { EX, type Ability } from "../../../../packages/shared/src/index";
import { shownComboName, shownSkillName, skillTitle } from "../skill-words";

/*
 * The battle HUD's words (docs/code-health-plan.md, step D4), worded once:
 * main.ts is loaded after the language (boot.ts), so they read the same
 * here. Moved out of main.ts as they were.
 */

/**
 * The battle HUD's words, read once: the HUD is written with every
 * snapshot, and a language change loads the game again.
 */
export const HUD = {
  ready: t("match.hud.ready"),
  exArmed: t("match.hud.exArmed"),
  practice: t("match.hud.practice"),
  overtime: t("match.hud.overtime"),
  ring: t("match.hud.ring"),
  raid: t("match.hud.raid"),
  spire: t("spire.name"),
  practiceKind: t("match.hud.practiceKind"),
  boss: t("match.hud.boss"),
  online: t("match.hud.online"),
  dash: t("match.keys.dash"),
  jump: t("match.keys.jump"),
  blue: t("match.hud.blue"),
  red: t("match.hud.red"),
  rush: t("match.hud.rush"),
  crown: t("match.hud.crown"),
  exTitle: t("match.hud.exTitle", {
    cost: EX.cost,
    damage: Math.round((EX.damage - 1) * 100),
    radius: Math.round((EX.radius - 1) * 100),
  }),
};
/**
 * A skill button's "Name: what it does", written with every snapshot:
 * worded once per ability (kitOf keeps the same objects), not per frame.
 */
const hudTitles = new WeakMap<Ability, string>();
export function hudTitle(a: Ability) {
  let title = hudTitles.get(a);
  if (title === undefined) hudTitles.set(a, (title = skillTitle(a)));
  return title;
}
/**
 * The words over a combo payoff, from what the server sends: a combo mark's
 * English name ("Soaked"), "REAPED" (Wraith Hunt), or "EX <skill>" for an
 * EX cast. Worded once per pop (comboText), never per frame.
 */
export function comboWords(abilityId: string | undefined, combo: string) {
  if (abilityId === "ex-cast")
    return t("battle.float.ex", {
      name: shownSkillName(combo.replace(/^EX /, "")).toUpperCase(),
    });
  if (combo === "REAPED") return t("battle.float.reaped");
  return t("battle.float.combo", {
    name: shownComboName(combo).toUpperCase(),
  });
}
/** The badge's phase word ("COUNTDOWN"...), by phase. */
export const hudPhase = (phase: string) =>
  translated(`match.phase.${phase}`, phase.toUpperCase());
