import {
  SEASON_THEMES,
  type SeasonTheme,
} from "../../../../../packages/shared/src/journey";
import { mixColour } from "../../animation/colour-cycle";

/**
 * A season's colours for the scenes that wear them, from the season's own
 * data, so its frame, aura, entrance and finale stay one set.
 */
export function seasonLook(theme: SeasonTheme) {
  const s = SEASON_THEMES[theme],
    hex = (c: string) => parseInt(c.slice(1), 16),
    hot = hex(s.entrance),
    core = hex(s.entranceCore),
    dark = hex(s.dark);
  return {
    color: hex(s.color),
    accent: hex(s.accent),
    dark,
    hot,
    core,
    /** The season's falling star, cut in light and shade. */
    star: {
      ink: dark,
      lit: mixColour(core, 0xffffff, 0.55),
      shade: mixColour(hot, core, 0.35),
    },
  };
}
