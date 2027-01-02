/**
 * When Auto turns a fight's graphics down by itself, the game says so in one
 * line (owner's rules, 22 Dec 2026: players took a lower level for a broken
 * game): at the fight's next break, never over live play, and after its last
 * round on the next free Lobby (app/lobby-note.ts). The choosing is
 * battle-quality.ts's; this only tells. The Plaza's: plaza/auto-low.ts.
 */
import { BATTLE_LEVELS, type BattleQuality } from "../battle-quality";
import { t } from "../i18n";

export class BattleLoweredNotice {
  /** The level before Auto's first change not told yet. */
  private from: BattleQuality | undefined;
  /** Auto went from one level to another. */
  changed(from: BattleQuality) {
    this.from ??= from;
  }
  /** Play has stopped, at level `now`: said if that is lower than before
   *  (it may have gone back up meanwhile). */
  atBreak(now: BattleQuality, say: (message: string) => void) {
    const from = this.from;
    this.from = undefined;
    if (from && BATTLE_LEVELS.indexOf(now) > BATTLE_LEVELS.indexOf(from))
      say(t("settings.graphics.lowered.battle"));
  }
}
