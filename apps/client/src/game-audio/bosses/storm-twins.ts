import { TWINS_SHEET } from "../../sounds/game/twins";
import type { BossSounds } from "../boss-kit";
import { GAME_LEVEL } from "../levels";

/** The Storm Twins, all static: Fizz is high, Crackle is low. */
export const STORM_TWINS_SOUNDS: BossSounds = {
  sheet: TWINS_SHEET,
  attacks: {
    // Lane: a wire buzzing in quicker strokes; then the beam burns.
    "link-beam": {
      warning: { clips: ["beam-warn"], db: GAME_LEVEL.warning },
      run: { clips: ["beam"], db: -22 },
    },
    // Lane, twice: both rev up.
    "twin-rush": {
      warning: { clips: ["rush-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["rush-hit"], db: GAME_LEVEL.moment },
    },
    // Circle, from above.
    "chain-lightning": {
      warning: { clips: ["chain-warn"], db: GAME_LEVEL.warning - 1 },
      hit: { clips: ["chain-hit-1", "chain-hit-2"], db: GAME_LEVEL.moment },
    },
    // Circle, from below; the field itself is quiet.
    "static-field": {
      warning: { clips: ["field-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["field-hit"], db: GAME_LEVEL.moment - 2 },
    },
    // Jump: the air charges up and snaps.
    thunderclap: {
      warning: { clips: ["clap-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["clap-hit"], db: GAME_LEVEL.moment + 1 },
    },
    // Its Ascendant form's own (the Spire's boss floors).
    // Your own sign says it starts (props); this counts its last seconds.
    "mirror-charge": {
      warning: { clips: ["mirror-warn"], db: GAME_LEVEL.warning - 1 },
    },
    // Circle, from below: the twin nobody discharged bursts.
    overload: {
      warning: { clips: ["overload-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["clap-hit"], db: GAME_LEVEL.moment + 1 },
    },
    // Together, on the beam: a warm toll, closer to its chord each time.
    "short-circuit": {
      warning: { clips: ["short-warn"], db: GAME_LEVEL.warning - 1 },
      hit: { clips: ["short-hit"], db: GAME_LEVEL.moment + 0.5 },
    },
  },
  moments: {
    chapter: { clips: ["chapter"], db: GAME_LEVEL.moment + 0.5 },
    beaten: { clips: ["beaten"], db: GAME_LEVEL.moment + 4 },
  },
  props: {
    // Your own mark: a warning as much as any.
    plus: { clips: ["plus"], db: GAME_LEVEL.warning },
    minus: { clips: ["minus"], db: GAME_LEVEL.warning },
    settled: { clips: ["settled"], db: GAME_LEVEL.moment - 1 },
    // Fizz first, as the raid lists them.
    "twin-falls": {
      clips: ["fizz-falls", "crackle-falls"],
      db: GAME_LEVEL.moment + 1,
      pick: "nth",
    },
    "twin-clock": {
      clips: ["clock-1", "clock-2", "clock-3"],
      db: GAME_LEVEL.moment - 1,
      pick: "nth",
    },
    "twin-up": {
      clips: ["fizz-up", "crackle-up"],
      db: GAME_LEVEL.moment + 1,
      pick: "nth",
    },
    discharged: { clips: ["settled"], db: GAME_LEVEL.moment },
  },
};
