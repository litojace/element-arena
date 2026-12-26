import type { Fighter } from "../../../../packages/shared/src/index";
import { t } from "../i18n";

/**
 * A fighter's name as players see it: a player's own, except Solo test's
 * target, which the server adds as `target-<room>` with an English name.
 */
export const fighterName = (p: Pick<Fighter, "id" | "name">) =>
  p.id.startsWith("target-") ? t("battle.target") : p.name;
